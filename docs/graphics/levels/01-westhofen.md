# Kapitel I · Kriegerdenkmal Westhofen

- **Level-ID:** 7
- **Reise:** Kapitel I, Start der aktuellen Kampagne
- **Ort:** Schwerte-Westhofen, Reichshofstraße, gegenüber Nr. 141, nahe Bushaltestelle „Westhofen Denkmal“
- **Renderer:** `dist/westhofen-art.js`
- **Regelwerk:** [`docs/GRAFIK-REGELWERK.md`](../../GRAFIK-REGELWERK.md)

## Denkmal

Kriegerdenkmal von 1928. Erkennungszeichen: gestufter Steinsockel, geflügelter Bronzehelm, querliegendes Schwert, runder Schild, Steinrahmen mit Pfeilern und Querbalken, Efeu, seitliches Relief, mehrstufige Treppen.

Spielzustand November 2026: zentrale Bronzetafel und beide Feuerschalen fehlen nach dem Diebstahl vom 20.07.2026. Der Helm bleibt. Undatierte Nutzerfotos mit vorhandener Tafel sind ein anderer Zustand und nicht stillschweigend der Spielstand.

Heutiger Runtime-Sprite: `assets/westhofen/westhofen-memorial-style2-v5.webp`, 900 × 600 RGBA, höchstens 122880 Byte. Der Renderer zeichnet 300 × 200. `?westhofen=classic` behält `westhofen-memorial-style2-v4.webp`. Fallback bleibt die Canvas-Darstellung. Die ältere Angabe, das Denkmal sei rein prozedural, ist überholt.

## Umgebung

Asphalt der Reichshofstraße, Gehweg, Kiesvorplatz, Grünzug, Hecken, Straßenbäume, Bushaltestelle. Zwei Straßenarme vereinigen sich vor dem Denkmal; der nördliche Grünzug bleibt ein eigener Zugang. Kühlere Abendstimmung mit Laternenakzenten, Lichtrichtung weiter links oben.

## Geometrie

Drei Bodenzugänge: Reichshofstraße West, Reichshofstraße Ost, Grünzug Nord. Luftzugang laut `dist/levels.js`. Wege, Bauplätze und Saves nicht für die Grafik ändern.

## Referenzen

- [`docs/WESTHOFEN_LEVEL.md`](../../WESTHOFEN_LEVEL.md)
- [`docs/graphics/westhofen-user-photo-references-20261112.md`](../westhofen-user-photo-references-20261112.md)
- [`docs/graphics/westhofen-video-reference-pass-20261112.md`](../westhofen-video-reference-pass-20261112.md)
- Galerie: `assets/menu/level-gallery/level-07-westhofen-v2.webp`
- Quellenprotokoll der Überholung: [`docs/graphics/westhofen-runtime-assets-20261228.md`](../westhofen-runtime-assets-20261228.md)
- Konzept-SVG unter `docs/graphics/westhofen-v2/` und `westhofen-v3/` bleiben Quellen; Tests lesen diese Pfade.

## Offene Belege

Datierte Aufnahme um 1928, Seiten- und Rückansicht, bestätigtes Foto nach Juli 2026, Rechte und Aufnahmedatum der Nutzerfotos.
