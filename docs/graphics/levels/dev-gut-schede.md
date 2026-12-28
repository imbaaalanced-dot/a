# Entwicklertest · Gut Schede

- **Level-ID:** 12
- **Reise:** nicht Teil von `DenkmalLevels.route`
- **Status:** isolierter 20-Wellen-Entwicklertest, `prototype: true`
- **Renderer:** `dist/gutschede-art.js`
- **Regelwerk:** [`docs/GRAFIK-REGELWERK.md`](../../GRAFIK-REGELWERK.md)

## Ort und Grafik

Waldlage mit Grotte, Relief, Wasserläufen und wiederverwendeter Burg-/Style-2-Vegetation. Geladene Dateien stehen in `DenkmalAssets.levelAssets[12]`, darunter `assets/gutschede/grotte.webp` und eigene Gegnerstreifen. Kein freigegebener Kampagnenlook.

OSM- und DGM-Quellen sind Referenz, keine veröffentlichte Luftbildkarte. Unterirdische Durchlässe nicht als sichtbare Bäche malen. Keine erfundene Brücke.

## Geometrie

Zugänge West, Süd, oberer Waldweg. Dritter Weg ab Welle 9. Bauplätze und Wasserabstand laut Entwicklerstand. Reguläre Saves, Beute und Endlosmodus bleiben aus.

## Referenzen

- [`docs/concepts/gut-schede/RUNTIME-PREVIEW.md`](../../concepts/gut-schede/RUNTIME-PREVIEW.md)
- Offene PRs zu Gut Schede ändern diesen Brief erst nach Merge.

## Ausnahme

Gut Schede folgt Stil, Alpha, Pivot und Performance dieses Regelwerks. Es ist kein Kapitel der Reise und kein Startpunkt der Levelüberarbeitung.
