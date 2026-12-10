# Release v0.94 — Gegner und Bosskämpfe

Freigegeben am 10.12.2026 (formale Freigabe durch den Projektinhaber, delegiert an den autonomen Arbeitszyklus gemäß AGENTS.md Abschnitt 4a). Voraussetzung v0.93: erfüllt ([docs/RELEASE_v0.93.md](RELEASE_v0.93.md)).

## Umfang

- Konsolidierte Gegner-/Boss-Regression `tests/enemy-boss-regression-v094.test.cjs` über alle acht Kapitel: 14 Gegnertypen mit gültigen Werten und verdrahtetem Animations-/Artset, Bossphasen I→III (inkl. Buffs und `uprooted`-Startphase), Boss-FX-Modul nach Vertrag, Trefferfeedback für alle Typen, deterministische Drops ohne Duplikate außerhalb definierter Tabellen und gültige Laufwege aller 160 Kampagnenwellen. Keine Spiel-, Asset- oder Savegame-Änderungen; die Regression lief auf Anhieb grün.
- Boss-FX-Bestand des Vergessenen Hauptmanns als v0.94-Vorarbeit: Modul `dist/boss-fx-v5.js` mit Lazy-Load und Rückfallkette, Runtime-Strips, Atlas-Vertrag, Wiring für Westhofen Level 7.
- Versionskennung des Builds auf `v0.94` angehoben und im Hauptmenü sichtbar (PR #574).

## Technischer Rahmen

- Vollständig in `main` integriert: Regression (PR #576, `545ca5c`), Versionskennung (PR #574), Abnahme-Dokumentation (PR #577).
- Abnahmestand und Messungen: [docs/qa/v094-gegner-bosse-regression-20261209.md](qa/v094-gegner-bosse-regression-20261209.md).

## Prüfung

Stand 10.12.2026:

- **Stufe 1:** `node tests/enemy-boss-regression-v094.test.cjs` bestanden; bestehende Suiten (`boss-loot`, `enemy-animations`, `flight-enemies`, `loot-level7-westhofen`, `boss-fx-v5`, `combat-fx`, `campaign-20-wave-plan`, `loot`, Python-Asset-Gates) und Pflicht-Tests (`game`, `TEST_MOBILE=1 game`, `assets`) grün.
- **Stufe 2:** Chromium-Smoke in der PR-CI von #576 bestanden (`Browser startup`), 9/9 Checks grün.
- **Stufe 3:** Mobile lokal (`TEST_MOBILE=1`) und in der PR-CI (`Mobile baseline`) bestanden.
- **Stufe 4:** Physisches Android 4 GB und erweiterte Spielabnahme (inkl. visueller Boss-FX-Prüfung im echten Renderpfad) vom Projektinhaber am 09.12.2026 als erfolgreich gemeldet; keine Messwerte übermittelt, daher keine FPS-/RAM-Zahlen behauptet.
- **Veröffentlichter Build verifiziert:** `gh-pages` trägt `application-version = v0.94` und `game.js?v=v094-boss-fx-20261208`; verifiziert am 10.12.2026 am aktuellen Pages-Stand (`69fc0bd`, ursprünglicher Publish `0df453a` für `main` = `545ca5c`); die Live-Seite liefert beim Abruf am 10.12.2026 den Spiel-Content.

## Ergebnis

**GO (10.12.2026).** Alle v0.94-Abnahmekriterien sind erfüllt; keine offenen P0/P1-Releaseblocker. Versionskennung des Builds: `v0.94` (`meta[name="application-version"]`).
