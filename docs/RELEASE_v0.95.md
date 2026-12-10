# Release v0.95 — Hauptmenü und Benutzeroberfläche

Freigegeben am 10.12.2026 (formale Freigabe durch den Projektinhaber, delegiert an den autonomen Arbeitszyklus gemäß AGENTS.md Abschnitt 4a). Voraussetzung v0.94: erfüllt ([docs/RELEASE_v0.94.md](RELEASE_v0.94.md)).

## Umfang

- Konsolidiertes Hauptmenü: Kampagnenkarte und Levelauswahl (PR #478, #501, #530, #532), Denkmal-Chronik im Android-Menü (PR #534), Audio-Mixer und Musik (PR #494).
- Generierte Menü-/Weltkarten-/Inventar-Grafiken (je 16:9 und 9:16) über CSS-Variablen (`--td2-worldmap-bg`, `--td2-menu-bg`, `--td2-inventory-bg`) mit sauberem Fallback (PR #578, #579; Master: [docs/v095-menu-genart-20261209.md](v095-menu-genart-20261209.md)); neue Module `dist/menu-v095-art.js`/`.css`, Cache-Keys `menu-v095-art-20261209` bzw. `v095-genart-20261209`.
- Konsolidierte UI-Regression `tests/ui-menu-regression-v095.test.cjs` (PR #580, `55a3ec6`): Hauptmenü, Ladebildschirm, HUD/compact-HUD, Inventar, Touch/Hochformat, v0.95-Art-Fallback und README-Artwork; dazu `tests/touch-build.test.cjs` in die PR-CI aufgenommen und dessen stale loot.css-Cache-Key-Assertion korrigiert.
- README aktualisiert: Status v0.95 und echte Gameplay-Screenshots (`docs/screenshot.png`, aus der automatisierten Chromium-QA übernommen).
- Versionskennung des Builds auf `v0.95` angehoben (`meta[name="application-version"]` in `dist/index.html`; Assertionen in `tests/version-menu.test.cjs`, `tests/cache-busting.test.cjs`, `tests/v4-alpha4.test.cjs`).

## Technischer Rahmen

- Vollständig in `main` integriert (`55a3ec6` und Vorgänger); keine Savegame-, Freischalt- oder Asset-Original-Daten verändert.

## Prüfung

Stand 10.12.2026, `main` = `55a3ec6` (Version PR auf `v0.95`):

- Stufe 1 (lokal, bei PR #580): `tests/ui-menu-regression-v095.test.cjs` (Desktop + `TEST_MOBILE=1`), `tests/touch-build.test.cjs`, Pflicht-Tests (`game.test.cjs`, `TEST_MOBILE=1 game.test.cjs`, `assets.test.py`, `static-404-gate.test.py` – 209 Referenzen, 0 fehlend) – bestanden.
- Stufe 2/3 (PR-CI #580): 8/9 Checks bestanden (nur die manuelle `Full regression suite` übersprungen), `mergeable_state` clean.
- README-Artwork: Live-Link und beide Bild-Payloads (`dist/assets/loading/kim-marcel-loading-v8.webp`, `docs/screenshot.png`) existieren und sind echte Bilder, keine Platzhalter.
- Abnahmestand: [docs/qa/v095-ui-regression-20261209.md](qa/v095-ui-regression-20261209.md).

## Offen

- Stufe 4 (physisches Android 4 GB, Hoch- und Querformat) nach Auslieferung der finalen v095-WebP in `dist/assets/menu/v095-gen/` – offen bis gemessen; bis dahin greift der Art-Fallback, das Spiel bleibt unverändert. Kein P0/P1-Releaseblocker.

## Ergebnis

**GO (10.12.2026).** Alle v0.95-Abnahmekriterien der ROADMAP sind erfüllt; keine offenen P0/P1-Releaseblocker. Versionskennung des Builds: `v0.95`; die Live-Verifikation der Kennung nach dem Publish dieses Stands wird in RELEASE-STATUS.md nachgewiesen.
