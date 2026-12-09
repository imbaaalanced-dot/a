# v0.94 Regression „Gegner und Bosskämpfe" – Abnahmestand

Stand: 2026-12-09. Umfang: konsolidierte Regression über alle acht Kapitel gemäß
ROADMAP v0.94 (Gegnerarten, Animationen, Laufwege, Angriffe, Bossphasen,
Trefferfeedback, reguläre Drop-Logik). Keine Spiel-, Asset- oder Savegame-Daten
geändert; die Regression ist ein neuer Test (`tests/enemy-boss-regression-v094.test.cjs`)
plus Dokumentation.

## Bestand
- 14 Gegnertypen in `dist/game.js` (`enemySpecs`, inkl. `FlightEnemies.specs`):
  11 Bodentypen (wraith, runner, brute, archer, guardian, sapper, rootrunner,
  stoneguard, mistcaller, boss, uprooted) und 3 Flugtppen (shadowwing, gargoyle,
  stormwing). Boss-Arten: `boss` (Kapitel 1,2,4–8) und `uprooted` (Kapitel 3).
- Wellenpläne: `dist/campaign-20-wave-plan.js` (8 Kapitel × 20 Wellen, 16 Bosswellen),
  Legacy-Pools pro Level in `dist/game.js`.
- Animation/Art: `dist/enemy-animations.js` (21-Zeilen-Atlas, VISUAL_SCALE 1.2),
  `dist/enemy-art-v5.js` (CDN-Strips + Master-Art), `dist/flight-enemies.js`,
  `dist/boss-fx-v5.js` (Level-7-Boss, Lazy-Load + Rückfallkette).

## Ergebnisse (Teststufe 1, Node/Python)
- Neu: `node tests/enemy-boss-regression-v094.test.cjs` – bestanden. Prüft über alle
  Level: gültige Werte aller 14 Typen (HP/Tempo/Schaden/Bounty/Radius), verdrahtetes
  Animations-/Artset (Atlas-Zeilen, V5-Abdeckung, Flug-Sprites als WebP auf Disk,
  Fallback-Atlas), Bossphasen I→II→III bei ≤66 %/≤33 % inkl. Buffs und
  `uprooted`-Startphase, Boss-FX-Modul nach Vertrag (10 Strips, Kaltstart-Rückfall,
  Level-7-Wiring vor der Level-8-Kette), Trefferfeedback für alle 14 Typen
  (Hit-Flash, Rückstoß, Schadenszahl, Partikel, Todeseffekt, Bounty; Boss-Kill
  droppt 9 Beute), deterministische Drops (claimBoss granted/duplicate/rejected je
  mapId 1–8, claimEnemy granted/duplicate für alle 12 regulären Typen, Ablehnung
  außerhalb definierter Tabellen), Laufwege (jede Level-Definition: Pfade starten
  am Tor, enden am Denkmal, alle Koordinaten endlich; jede Kampagnenwelle nutzt
  gültige Gate-Indizes; jeder geplante Spawn-Typ ist definiert; Flugtypen nur auf
  Leveln mit Air-Gate; Bosswellen erreichbar).
- Bestehende Suiten bestanden: `boss-loot`, `enemy-animations`, `flight-enemies`,
  `loot-level7-westhofen`, `boss-fx-v5`, `combat-fx`, `campaign-20-wave-plan`,
  `loot`, `loot-v2-game`, `style2-enemy-atlas-manifest` (Node) sowie
  `enemy-animation-assets`, `style2-enemy-boss-audit`, `assets`,
  `static-404-gate` (Python).
- Pflicht-Tests: `node tests/game.test.cjs`, `TEST_MOBILE=1 node tests/game.test.cjs`,
  `python3 tests/assets.test.py` – bestanden.

## Gefundene Regressionen
Keine. Die konsolidierte Regression lief auf Anhieb grün; es waren keine Code-Fixes
nötig.

## Offene Punkte — Stand 09.12.2026 (nachträglich)
- Teststufe 2 (Chromium-Smoke) in der PR-CI von #576 bestanden (`Browser startup`),
  Stufe 3 lokal via `TEST_MOBILE=1` und in der PR-CI (`Mobile baseline`) bestanden.
- Stufe 4 (physisches Android 4 GB) und erweiterte Spielabnahme (inkl. visueller
  Boss-FX-Prüfung im echten Renderpfad): vom Projektinhaber am 09.12.2026 als
  erfolgreich gemeldet („Abnahme erfolgreich und Messung auch“). Keine Messwerte
  übermittelt — es werden keine FPS-/RAM-Zahlen behauptet.
- Veröffentlicht und verifiziert: `main` = `545ca5c` (PR #576) wurde vom Publish-Lauf
  `48305297917` auf `gh-pages` = `0df453a` veröffentlicht; der Pages-Stand trägt
  `application-version = v0.94`, `game.js?v=v094-boss-fx-20261208`,
  `boss-fx-v5.js?v=v094-boss-fx-20261208`; die Live-Seite lädt und rendert
  (geprüft 09.12.2026).
