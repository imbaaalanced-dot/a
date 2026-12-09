# v0.95 Regression „Hauptmenü und Benutzeroberfläche" – Abnahmestand

Stand: 2026-12-09. Umfang: konsolidierte UI-Regression über Hauptmenü, Ladebildschirm,
HUD, Inventar und Touch/Hochformat gemäß ROADMAP v0.95, plus README-Artwork. Vorarbeit
aus PR #578 (v0.95-Menügrafiken mit Fallback) ist in `main`.

## Ergebnis (Teststufe 1, Node)
- Neu: `node tests/ui-menu-regression-v095.test.cjs` – bestanden (auch mit
  `TEST_MOBILE=1`). Prüft: Versionskonsistenz (meta `application-version` = v0.94,
  Badges in Menü und Ladebildschirm), Hauptmenü-Struktur und Wiring (startScreen,
  campaignMenu, endlessMenu, optionsMenu, inventoryScreen, characterScreen, Buttons,
  kein Ansturm-Link), Ladebildschirm (Preloader + vorhandene Loading-Art auf Disk),
  HUD-Elemente (wave/HP/Denkmal/Essenz/Türme/Boss-HUD/Toast/Wave-Banner, compact-HUD),
  Inventar (inventoryScreen/Grid, Loot-UI-Modul, I-Taste), Touch/Hochformat
  (Viewport-Meta mit `viewport-fit=cover`, `touch-action`, Portrait-Stylesheets,
  Touch-Controls), v0.95-Art-Patch mit sauberem Fallback (CSS-Variablen + Cache-Keys)
  und README (Live-Link, echte Bild-Payloads `dist/assets/loading/…webp` und
  `docs/screenshot.png` existieren und sind keine Platzhalter).
- Bestehende UI-Suiten bestanden: main-menu, menu-navigation (auch TEST_MOBILE=1),
  portrait-hud, preloader, startup-loading, loot-ui, version-menu, menu-v3b-preload,
  cache-busting, portrait-home-v1.
- Pflicht-Tests: `node tests/game.test.cjs`, `TEST_MOBILE=1 node tests/game.test.cjs`,
  `python3 tests/assets.test.py`, `python3 tests/static-404-gate.test.py` (209 Referenzen,
  0 fehlend) – bestanden.

## Gefundene Regression
- `tests/touch-build.test.cjs` schlug auf `main` (`73c5842`) fehl: veraltete Assertion
  `loot.css?v=setboni-20261126` nach dem Cache-Key-Wechsel durch PR #578
  (`loot.css?v=v095-genart-20261209`). Fix: eine Zeile in der Assertion an den
  aktuellen Cache-Key angepasst; Test danach desktop und mobil grün. Kein Spielcode
  betroffen. Der Test lag bisher nicht in der PR-CI und ist jetzt zusammen mit der
  neuen v0.95-Regression in `test.yml` aufgenommen.

## Offene Punkte
- Stufe 2 (Chromium-Smoke) und Stufe 3 (Mobile/Touch) in der PR-CI dieses PRs.
- Stufe 4 (physisches Android 4 GB) nach Auslieferung der echten v095-WebP-Dateien
  (siehe docs/v095-menu-genart-20261209.md) – offen bis gemessen.
- Echte Gameplay-Screenshots für das README sind vorhanden (`docs/screenshot.png`);
  eine Neuaufnahme nach Auslieferung der v0.95-Art steht optional an.
