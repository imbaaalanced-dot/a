# Release v0.92 — Helden und Animationen

Freigegeben am 08.12.2026 (formale Freigabe durch den Projektinhaber, delegiert an den autonomen Arbeitszyklus gemäß AGENTS.md Abschnitt 4a).

## Umfang

- Marcel mit Zauberstab und Kim mit Bogen als native Zwei-Helden-Figuren: V5b-Walk-Atlanten (3 Frames je Richtung, ~9 FPS) und 6x6-Actions-Sheets mit Angriffs-, Treffer- und Todeszeilen, Blickrichtung aus `attackDirection`.
- Je Richtung ein eigenes gemaltes 768x768-Sheet (kein Spiegeln asymmetrischer Ausrüstung); Richtungen down/left/up ergänzen die Basisseite.
- Identitäts-Sperre `TD2CanonicalHeroArt` für Preloader, Menü, HUD und Canvas mit Fallback-Kette und Lademarke statt Endlosschleife.
- Stabiler Boden-Pivot und Canvas-Transform für jedes Frame; Fußanker-Vertrag (Marcel [64,116], Kim [64,117]).
- Waffenleuchten je Relikt/Waffe, Schutzmethode-Rune, Relikt-Ring und Namensanzeige je Held; `preloadHeroSide`, Walk-Atlas-Retry nach 5 s Abklingzeit, aktive Schauspieler-Trennung Marcel/Kim, Mobile-Render-Pfad ohne Schattenweichzeichnung.
- P0-Fix: Hot-Pink-Chroma-Key-Reste in `marcel-walk-v5b.webp` entfernt (PR #560, Cache-Buster `v5b-walk-20261208-r1`).

## Technischer Rahmen

- Vollständig in `main` integriert; Abnahmestand: [docs/v092-helden-animationen-abnahmestand-20261207.md](v092-helden-animationen-abnahmestand-20261207.md).
- Kriterien-Matrix der ROADMAP vollständig abgedeckt (Zauberstab/Bogen, Lauf-, Angriffs-, Treffer- und Todesanimation, Perspektive, Alpha, Pivots, Ausrüstung, Runtime-Ladepfade).
- Originale und Quell-Assets bleiben unangetastet.

## Prüfung

Stand 08.12.2026, `main` = `00085f4` (P0-Gate) bzw. `fff0ef7` (nachfolgend integriert):

- Stufe 1 (lokal): `tests/game.test.cjs` (+ `TEST_MOBILE=1`), komplette Hero-Suite (hero-sprites-v5b, active-hero-atlas-alpha, marcel-wand-*, hero-direction-*, hero-runtime-visibility, directional-actions-v410, pixel-marcel-atlas), `assets.test.py`, `static-404-gate.test.py`, `cache-busting.test.cjs` – bestanden.
- Stufe 2/3 (PR-CI, inkl. Chromium): `hero-chroma-audit`, `hero-duo-browser`, `Browser startup`, `Mobile baseline` – bestanden.
- Kritische Fehler: keine; P0-Magenta-Gate #330 geschlossen.
- Aussagegrenze: Die Geräteabnahme vom 07.12.2026 (Live-Site, `main` = `26b5ade`, Protokoll: docs/qa/android-4gb-abnahme-2026-12-07.md) deckt die physische 4-GB-Android-Prüfung für den geprüften Umfang ab; eine je-Overlay-Messung der Hero-Animationen auf dem physischen Gerät liegt nicht vor und wird nicht behauptet.

## Ergebnis

**GO (08.12.2026).** Alle v0.92-Abnahmekriterien sind erfüllt; keine offenen P0/P1-Releaseblocker. Die Versionskennung des veröffentlichten Builds wird mit dem v0.93-Release auf `v0.93` geführt; v0.92 ist darin als Stand enthalten.
