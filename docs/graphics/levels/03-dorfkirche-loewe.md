# Kapitel III · Ender Dorfkirche und schlafender Löwe

- **Level-ID:** 4
- **Reise:** Kapitel III
- **Ort:** Herdecke-Kirchende, Kirchhof der Ender Dorfkirche
- **Renderer:** `dist/church-art.js`, `dist/style2-level4-reference.js`
- **Regelwerk:** [`docs/GRAFIK-REGELWERK.md`](../../GRAFIK-REGELWERK.md)

## Denkmal und Kirche

Verteidigungsziel ist der **schlafende Löwe von 1879** auf hohem Steinsockel mit Bronzetafel. Die Kirche ist ein eigenes Objekt: Bruchstein, Westturm, dunkles Schieferdach, Rundbogenfenster. Relative Lage: Kirche nördlich, Löwe im Hof, Innenhof zwischen Kirchenwand und Sockel.

Runtime: Kirche `assets/church-ende-reference-20261114.webp` (960 × 640), Löwe `assets/level4/lion-1879-south-v1.webp` (512 × 608 RGBA, südgerichtet). `?dorfkirche=classic` behält `lion-1879-style2-2x.webp`. Gräber `assets/level4/graves-style2-20261114.png`. `lion-ende-style2.webp` bleibt ungenutzter Platzhalter.

Das Kriegerdenkmal von 1927 gehört zu Level 3, nicht hierher.

## Umgebung

Kopfsteinpflaster, Steinplatten, Rasen und Moos, alte Eichen. Grabsteine als Gruppe auf der östlichen Rasenfläche. Wege und Bauplätze frei. Keine Rekonstruktion ursprünglicher Grabstellen, kein neues Becken, keine erfundenen Inschriften.

Boden: `assets/level4/dorfkirche-churchyard-grass-v1.webp` und Wege `dorfkirche-cobble-v1.webp`. Classic behält `meadow_patchy` und `churchyard_cobble`. Optionale Pflastervorschau `?td2Level4Seamfix=1` nutzt weiter `level4-cobblestone-512-seamfix.webp` und `level4-flagstone-512-seamfix.webp`.

## Geometrie

Vier Zugänge: In den Eichen, Dorfweg Ost, Dorfweg West, Kirchhof West. Kirchenfußabdruck und Löwenanker stehen in `dist/levels.js`.

## Referenzen

- [`docs/LEVEL4_ENDER_DORFKIRCHE.md`](../../LEVEL4_ENDER_DORFKIRCHE.md)
- [`docs/KIRCHENDE_CHURCHYARD_PHOTO_REFERENCE_20261112.md`](../../KIRCHENDE_CHURCHYARD_PHOTO_REFERENCE_20261112.md)
- [`docs/STYLE2_KIRCHENDE_LION_PHOTOS_20261112.md`](../../STYLE2_KIRCHENDE_LION_PHOTOS_20261112.md)
- [`docs/STYLE2_LEVEL4_REFERENCE.md`](../../STYLE2_LEVEL4_REFERENCE.md)
- [`docs/graphics/kirchende-site-layout-20261114.md`](../kirchende-site-layout-20261114.md)

## Offene Belege

Frühes Kirchenfoto, Kirchhofplan, Löwe von mehreren Seiten.
