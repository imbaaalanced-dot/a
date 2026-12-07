# Marcel walk refresh 2026-12-07 (v5b-walk-20261207)

Vollstaendige Neuproduktion der 12 Marcel-Walk-Frames (3 Frames x 4 Richtungen,
256-px-Zellen, Rows down/up/left/right = 0/1/2/3). Kim, Actions-Kampfbblaetter und
alle Monstertexturen bleiben unberuehrt.

## Produktion

- Frames: pose-exaktes Repaint gegen die Zauberstab-Referenz vom 2026-11-15,
  Dark-Fantasy, Identitaet markenneutral gehalten (Kappe, Hoodie, Ruestung,
  Runenstab). Freigabe des Testframes durch Marcel am 2026-12-07.
- Nachbearbeitung: Magenta-Chroma-Key mit weichen Kanten, 4x Box-Downscale auf
  256 px, Transparent-Black-Matte, Fussanker-Snap auf die Original-BBoxes.
- Alle 12 Frames verifiziert: RGBA 256x256, BBox-Drift 0 px, magentafrei,
  Zellrand >= 5 px.

## Auslieferung ( Regel 7 des Reference Locks: ueber Branch, kein Silent Overwrite )

- Branch: assets/marcel-walk-refresh-20261207
- Transport: 12 base64-staged PNGs unter tools/marcel-walk-refresh-20261207/staged/
- CI: td2-marcel-walk-refresh-20261207.yml dekodiert, verifiziert BBoxes,
  materialisiert source-art, packt mit tools/export-marcel-wand-hero-v5.py
  nach dist/assets/hero/marcel-walk-v5b.webp und laeuft die Pixel-Gates
  (hero-sprites-v5b, marcel-wand-sheets-pixels, active-hero-atlas-alpha).
- Cache-Bump: marcel walk -> ?v=v5b-walk-20261207 (canonical registry +
  hero-saga.js Fallback). Actions bleiben auf ?v=v5b-wand-20261119.
- tests/active-hero-atlas-alpha.test.py: versions-Pinning auf per-kind umgestellt.

## Offen

- Manuelle Sichtabnahme der 12 Frames durch Marcel (Pflicht laut Reference Lock).
- Android-4GB-Pruefung der neuen Walk-Animation im Spiel.