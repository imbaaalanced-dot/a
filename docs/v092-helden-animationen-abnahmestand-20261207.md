# v0.92 Abnahmestand: Helden und Animationen (Stand 07.12.2026)

Kriterien-Matrix nach ROADMAP v0.92 („Helden und Animationen"). Diese
Dokumentation fasst den **code-seitigen Abnahmestand in `main`** zusammen;
sie ersetzt weder die künstlerische Freigabe noch die visuelle QA auf
Chromium/Android oder dem physischen Gerät.

## Kriterien-Matrix

| Kriterium (ROADMAP) | Umsetzung in `main` | Belege | Code-Stand |
| --- | --- | --- | --- |
| Marcel mit Zauberstab | V5b Walk- und Actions-Sheets `marcel-walk-v5b.webp` / `marcel-side-actions-v5b.webp` (`v5b-wand-20261119`), Zauberstab-Menü und Ingame-Gate | `tests/marcel-wand-ingame-gate.test.cjs`, `tests/marcel-wand-sheets-pixels.test.py`, `tests/marcel-menu-wand.test.cjs` | vorbereitet |
| Kim mit Bogen | V5b Sheets `kim-walk-v5b.webp` / `kim-side-actions-v5b.webp` je Richtung; Marksman-Porträt `kim-marksman-v6.webp` | `tests/hero-runtime-visibility.test.cjs` (natives Zwei-Helden-Figur, Ladepfade, Fallback-Kette) | vorbereitet |
| Laufanimation | 3x4-Walk-Atlas je Held (3 Frames je Richtung, ~9 FPS, `walkTime`); friert bei `prefers-reduced-motion` | `dist/hero-saga.js` (`drawSprite`), `tests/hero-direction-ready.test.cjs`, `tests/hero-sprites-v5b.test.cjs` | vorbereitet |
| Angriffsanimation | 6x6-Actions-Sheet, Angriffszeile, 0,24 s Fenster, Blickrichtung aus `attackDirection` | `dist/directional-actions-v410.js` (`hero`), `tests/directional-actions-v410.test.cjs` | vorbereitet |
| Trefferanimation | Trefferzeile bei `hitFlash > 0` (0,16 s) plus Helligkeitsfilter | `dist/directional-actions-v410.js`, `tests/hero-sprites-v5b.test.py` | vorbereitet |
| (Ergänzend) Todesanimation | Todeszeile, 0,65 s Verlauf mit eingefrorener Todesrichtung | `dist/directional-actions-v410.js` (`deaths`-Map) | vorbereitet |
| Perspektive | Je Richtung ein eigenes gemaltes 768x768-Sheet (kein Spiegeln asymmetrischer Ausrüstung); Richtungen down/left/up ergänzen die Basisseite | `dist/directional-hero-assets-v5.js`, `tests/hero-direction-candidate-gate.test.py`, `tests/hero-direction-packer.test.py` | vorbereitet |
| Alpha | Identitäts-Sperre `TD2CanonicalHeroArt` für Preloader, Menü, HUD und Canvas; Fallback-Kette mit Lademarke statt Endlosschleife | `dist/canonical-hero-art-v5.js`, `tests/hero-runtime-visibility.test.cjs`, `tests/active-hero-atlas-alpha.test.py` | vorbereitet |
| Pivots | Stabiler Boden-Pivot und Canvas-Transform für jedes Frame in Basis- und allen gemalten Richtungen; Fußanker-Vertrag (z. B. Marcel [64,116], Kim [64,117]) | `tests/hero-action-pivot-contract.test.cjs` | vorbereitet |
| Ausrüstung | Waffenleuchten je Relikt/Waffe, Schutzmethode-Rune, Relikt-Ring; Namensanzeige je Held | `dist/hero-saga.js` (`draw`), `tests/hero-sprites-v5b.test.cjs` | vorbereitet |
| Runtime-Ladepfade | `preloadHeroSide`, Walk-Atlas-Retry nach 5 s Abklingzeit, aktive Schauspieler-Trennung Marcel/Kim, Mobile-Render-Pfad ohne Schattenweichzeichnung | `dist/hero-saga.js` (`walkAtlas`), `dist/directional-actions-v410.js` | vorbereitet |

## Für die formale Abnahme offen

- **Künstlerische Freigabe** der gemalten Frames (der Pivot-Vertrag gewährt sie
  ausdrücklich nicht).
- **Visuelle QA** in echten Chromium-Viewports (Desktop + Touch) und auf dem
  physischen 4-GB-Android-Gerät.
- **Versionsfreigabe-Reihenfolge:** v0.92 folgt formal auf v0.90 und v0.91
  (ROADMAP-Reihenfolge); v0.90 steht derzeit auf NO-GO mit dokumentierten
  Restblockern.

Diese Matrix erhebt keinen Abnahmestatus jenseits des Codebestands: Nur
Belegtes wird behauptet.

## Aktualisierung 08.12.2026 (main = `00085f4`)

- **P0 behoben (PR #560):** 7 Hot-Pink-Chroma-Key-Pixel in
  `marcel-walk-v5b.webp` (eingeschleppt durch PR #549) entfernt;
  `tests/hero-art-magenta-gate.test.py` (#330) ist wieder grün (22 geprüfte
  Runtime-Bilder clean). Cache-Buster `v5b-walk-20261208-r1`.
- **Stufe 1 lokal bestanden:** `node tests/game.test.cjs`,
  `TEST_MOBILE=1 node tests/game.test.cjs`, komplette Hero-Suite
  (hero-sprites-v5b, active-hero-atlas-alpha, marcel-wand-*, hero-direction-*,
  hero-runtime-visibility, directional-actions-v410, pixel-marcel-atlas),
  `assets.test.py`, `static-404-gate.test.py`, `cache-busting.test.cjs`.
- **PR-CI auf #560 grün**, einschließlich der Chromium-Jobs `hero-chroma-audit`,
  `hero-duo-browser`, `Browser startup` und `Mobile baseline` (Stufe 2/3 im
  emulierten Browser).
- **Künstlerische Freigabe entfällt** gemäß AGENTS.md Abschnitt 4a
  (Freigabe des Projektinhabers vom 04.12.2026): keine menschlichen
  Freigaben/Abnahmen mehr erforderlich.
- **Weiter offen:** physisches 4-GB-Android-Gerät (Stufe 4, optional laut
  AGENTS.md Abschnitt 6) und die formale Versionsfreigabe v0.92.
