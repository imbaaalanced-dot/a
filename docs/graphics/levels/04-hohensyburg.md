# Kapitel IV · Hohensyburg / Kaiser-Wilhelm-Denkmal

- **Level-ID:** 5
- **Reise:** Kapitel IV
- **Ort:** Dortmund-Syburg, Hohensyburg
- **Renderer:** `dist/hohensyburg-art.js`
- **Regelwerk:** [`docs/GRAFIK-REGELWERK.md`](../../GRAFIK-REGELWERK.md)

## Denkmal

Heutige Anlage nach dem Umbau 1935/36: ein Pylon, Reiterstandbild Wilhelm I., Bismarck und Moltke in den Seitennischen. Inschrift „18 JANUAR 1871“ mit Kronenrelief über dem Bogen. Die Dreiturmanlage von 1902 nicht mit dem heutigen Zustand mischen.

Runtime-Default: `assets/hohensyburg/kaiser-wilhelm-links.webp` (512 × 608 RGBA). Umgebung `umgebung-v1.webp`. Ältere QA-Sprites `kaiser-wilhelm-style2-qa-v1-2x.webp` / `v2-2x.webp` bleiben Bestand, der Loader entscheidet den aktiven Pfad.

## Umgebung

Zwei Höhenstufen: Denkmalpodest und unterer Vorplatz, zwei Treppen, Brüstung, Sandstein, Fels, Waldhang. Boden-Cache 1536 × 1536. Materialien `syburg_sandstone.webp`, `syburg_bedrock.webp`.

## Geometrie

Drei Bodenzugänge: Waldweg West, Parkzugang Ost, Terrassenweg. Luftzugang über dem Hang. Terrasse `syburgTerrace` in `dist/levels.js`. Bauplätze meiden Plattform, Treppen, Wege und Südhang.

## Referenzen

- [`docs/LEVEL5_HOHENSYBURG.md`](../../LEVEL5_HOHENSYBURG.md)
- [`docs/graphics/hohensyburg-sprite248-qa.md`](../hohensyburg-sprite248-qa.md)
- Galerie: `level-05-hohensyburg.webp`

## Offene Belege

Vergleich vor/nach 1935 aus derselben Richtung, Terrassenplan, Treppen- und Fugenfotos.
