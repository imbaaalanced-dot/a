#!/usr/bin/env python3
"""Derive a reviewable, non-runtime layout from supplied OSM routes and NRW DGM1.

Usage: python3 tools/gutschede_prepare_layout.py <DGM1 GeoTIFF> <output JSON>
Requires gdaltransform, Pillow and numpy. Projection compresses long distances;
no inference about water, land ownership, camera direction or actual access.
"""
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'docs/concepts/gut-schede/routen-quellen.geojson'
CENTER = (7.39240662799806, 51.4001526560066)
WORLD_CENTER = (1536, 1536)
SCALE_Y = 8.0
SCALE_X = 900.0
FALLOFF_M = 100.0


def project(points):
    p = subprocess.run(['gdaltransform', '-s_srs', 'EPSG:4326', '-t_srs', 'EPSG:25832'],
        input=''.join(f'{x} {y}\n' for x, y in points), text=True, capture_output=True, check=True)
    results = [tuple(map(float, s.split()[:2])) for s in p.stdout.splitlines()]
    if len(results) != len(points):
        raise ValueError('Unvollständige Koordinatentransformation')
    return results


def to_world(easting, northing, origin):
    x, y = easting - origin[0], northing - origin[1]
    return (WORLD_CENTER[0] + math.copysign(SCALE_X * -math.expm1(-abs(x)/FALLOFF_M), x),
            WORLD_CENTER[1] - SCALE_Y * y)


def world_to_utm(p, origin):
    x = p[0] - WORLD_CENTER[0]
    if abs(x) >= SCALE_X:
        return None
    east = math.copysign(-FALLOFF_M * math.log1p(-abs(x)/SCALE_X), x)
    north = -(p[1] - WORLD_CENTER[1])/SCALE_Y
    return (origin[0] + east, origin[1] + north)


def path_distance(p, path):
    result = math.inf
    for a, b in zip(path, path[1:]):
        dx, dy = b[0]-a[0], b[1]-a[1]
        d = dx*dx + dy*dy
        t = max(0, min(1, ((p[0]-a[0])*dx + (p[1]-a[1])*dy)/d)) if d else 0
        result = min(result, math.hypot(p[0]-a[0]-t*dx, p[1]-a[1]-t*dy))
    return result


def load_dgm(path):
    im = Image.open(path)
    # Trust only the known metre-grid metadata. Do not silently interpret a different CRS.
    if tuple(im.tag_v2.get(33550, ())) != (1.0, 1.0, 0.0):
        raise ValueError('DGM muss ein 1-m-Raster sein')
    if 25832 not in tuple(im.tag_v2.get(34735, ())):
        raise ValueError('DGM muss EPSG:25832 verwenden')
    tie = im.tag_v2.get(33922)
    if not tie or tuple(tie[:3]) != (0.0, 0.0, 0.0):
        raise ValueError('Unbekannter DGM-Rasterursprung')
    return np.asarray(im, dtype='float32'), tie[3], tie[4]


def terrain(p, grid):
    values, left, top = grid
    col, row = int(math.floor(p[0]-left)), int(math.floor(top-p[1]))
    if row < 2 or col < 2 or row+2 >= values.shape[0] or col+2 >= values.shape[1]:
        return None
    patch = values[row-2:row+3, col-2:col+3]
    if np.any(~np.isfinite(patch)) or np.any(patch < -100):
        return None
    # Height range is a screening heuristic only, not a foundation assessment.
    return float(values[row,col]), float(np.max(patch)-np.min(patch))


def main():
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    source = json.loads(SOURCE.read_text())
    lines = {f['properties']['route']: f['geometry']['coordinates'] for f in source['features']
             if f['geometry']['type'] == 'LineString'}
    if set(lines) != {'A','B','C'}:
        raise ValueError('A, B und C müssen vorhanden sein')
    coords = [CENTER] + [tuple(p) for route in 'ABC' for p in lines[route]]
    transformed = iter(project(coords))
    origin = next(transformed)
    paths = []
    for key in 'ABC':
        projected = [to_world(*next(transformed), origin) for _ in lines[key]]
        # Drop duplicate survey nodes, preserving order and shared segments.
        filtered = []
        for p in projected:
            if not filtered or math.dist(filtered[-1], p) > 0.5:
                filtered.append(p)
        # The source follows the real footpath and ends ~4 m from the mapped
        # center. This final link is a gameplay connection, not an OSM path.
        if math.dist(filtered[-1], WORLD_CENTER) > 0.5:
            filtered.append(WORLD_CENTER)
        paths.append(filtered)
    grid = load_dgm(sys.argv[1])
    candidates = []
    for x in range(650, 2141, 35):
        for y in range(900, 2691, 35):
            p = (x,y)
            if math.dist(p,WORLD_CENTER) < 200:
                continue
            distances = [path_distance(p, path) for path in paths]
            if min(distances) < 90 or min(distances) > 210:
                continue
            utm = world_to_utm(p, origin)
            elev = terrain(utm, grid) if utm else None
            if elev is None or elev[1] > 1.2:
                continue
            candidates.append((p, distances, elev, utm))
    chosen = []
    for route in (0,1,2,0,1,2,0,1,2,0,1,2):
        eligible = [v for v in candidates if v[1][route] <= 210 and
                    all(math.dist(v[0], c[0]) >= 130 for c in chosen)]
        if not eligible:
            raise ValueError('Nicht genug geometrisch und anhand DGM geprüfte Kandidaten')
        # Spread candidates along each route; do not claim these locations are
        # accessible or out of a waterway. Those require separate inspection.
        def score(v):
            spacing = min((math.dist(v[0],c[0]) for c in chosen), default=500)
            return min(spacing, 500) - abs(v[1][route]-130)*0.4 - v[2][1]*20
        selected = max(eligible, key=score)
        chosen.append(selected)
        candidates.remove(selected)
    output = {
        'status':'Entwurf, nicht im Spiel integriert; Bauplätze nur Kandidaten',
        'source':'OpenStreetMap-Mitwirkende, ODbL; Geobasis NRW DGM1, Datenlizenz Deutschland – Zero 2.0 laut gelieferten Metadaten',
        'center_wgs84':CENTER, 'center_utm25832_m':[round(v,3) for v in origin],
        'transform':{'world_center':WORLD_CENTER,'east_compression_px':SCALE_X,
                     'east_compression_m':FALLOFF_M,'north_scale_px_per_m':SCALE_Y,
                     'note':'Nicht maßstabsgetreu: Ost-West progressiv komprimiert; Nord oben. Letztes Stück zum Spielziel ergänzt.'},
        'paths':[[[round(v,2) for v in p] for p in path] for path in paths],
        'pad_candidates':[{'world':[v[0][0],v[0][1]],'utm25832_m':[round(x,2) for x in v[3]],
                           'height_m_nhn':round(v[2][0],2),'height_range_5x5_m':round(v[2][1],2),
                           'distance_to_nearest_path_px':round(min(v[1]),2)} for v in chosen],
        'limitations':['Kein Nachweis gegen Gewässer, Vegetation oder Bauwerk.',
                       'DGM-Messung nur 5x5 m, keine Baufreigabe oder Geländeaufnahme.',
                       'Lesbarkeit, Kamera, Kollision, Spielbalance und Randüberdeckung im Spiel offen.',
                       'Finale Verbindung zwischen OSM-Pfadende und Grottenmitte ist spielerische Ergänzung.']
    }
    Path(sys.argv[2]).write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n')
    print(f'{len(paths)} Routen, {len(chosen)} Bauplatzkandidaten; noch nicht integriert')


if __name__ == '__main__':
    main()
