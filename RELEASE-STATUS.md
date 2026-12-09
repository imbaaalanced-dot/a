# Denkmal TD2 – Release-Status

- **Stand:** 09.12.2026
- **Aktuelle Version im Fahrplan:** **v0.94 – Gegner und Bosskämpfe** (begonnen 09.12.2026; Versionskennung im Build auf v0.94 angehoben und im Hauptmenü sichtbar)
- **Status:** **v0.90 GO (08.12.2026)** – alle v0.90-Abnahmekriterien erfüllt: GitLab-Inhaltsabgleich abgeschlossen ([docs/v0.90-gitlab-parity-final-20261208.md](docs/v0.90-gitlab-parity-final-20261208.md)), Kapiteltransfer in PR-CI, Vollregression 06.12. bestanden, Veröffentlichung verifiziert, erweiterte Spielabnahme und physisches 4-GB-Android 07.12. abgenommen. **v0.92 und v0.93 freigegeben (08.12.2026)** – Release Notes: [docs/RELEASE_v0.92.md](docs/RELEASE_v0.92.md), [docs/RELEASE_v0.93.md](docs/RELEASE_v0.93.md); Versionskennung `v0.93` im Build, Live-Verifikation der Kennung nach dem Publish dieses Stands nachzuweisen

## Aktueller Integrationsstand

- Aktueller `main` = `c51ea87b4178811a9aa61779ca7e30df5bd0ed39` (07.12.2026, PR #547: 4-GB-Android-Abnahme der Sprint-Linien #540–#545). Seit dem 04.12.-Stand `4aa807b2ce07a860dba0bdf56fe04795a4068911` (PR #538: Versionskennung `v0.90-alpha`, Desktop-Steuerungshilfe 1–5, Taste-6-Kaserne-Alias entfernt) wurden u. a. Heven Level 8 (Gedenkplatz, PR #544), Heldenaufstiege/Vermächtnisse (PR #540) und die Abnahme-Protokolle #545/#547 integriert.
- Der Integrationsbranch `release/v0.90` existiert nicht mehr; der Kapiteltransfer wurde über normale PRs auf `main` integriert.
- Der dokumentierte GitLab-Fehlbestand aus !24 ist als separater Kapiteltransfer umgesetzt: Format `denkmal-td2/chapter-flags/v1`, ausschließlich `level2`, `level4`, `level5`, `level6`, `level7` und `level8`.
- Der Import ist nur über die editierbare Hauptmenü-Rüstkammer vorgesehen, bestätigungspflichtig und additiv. Vorhandene Kapitel-Freischaltungen bleiben per logischem ODER erhalten.
- Beute, Loot-Sicherungsformate, laufende Ausrüstung und DEV-Einstellungen werden weder exportiert noch importiert oder ersetzt.
- Ungültige/inkompatible Dateien, beschädigte oder neuere Speicherstände, Quota-/Schreibfehler und veraltete Tabs werden abgelehnt. Ein Schreibfehler verändert auch den sichtbaren Sitzungsfortschritt nicht.
- Cache-Schlüssel für `levels.js` und `loot-ui.js` wurden angehoben. Die Kapiteltransfer-Schritte sind seit `2f3317b` (PR #529, 04.12.2026) remote in `.github/workflows/test.yml` integriert: `node --test tests/chapter-transfer.test.cjs tests/persisted-state.test.cjs` und `node tools/verify-chapter-transfer-browser.cjs` laufen in der normalen PR-CI. Der frühere 403-Blocker (fehlende `workflow`-Berechtigung) ist damit behoben.

Der Branch-/PR-Bestand und jede Integrationsentscheidung stehen in [BRANCH-AUDIT.md](BRANCH-AUDIT.md). Der frühere Draft-PR #483 (v0.95-QA-Vorarbeit) wurde als `c6f100b` gemergt. Veröffentlichter Build: `gh-pages` = `b31233e` trägt `v0.90-alpha` und den Cache-Schlüssel `tower-keys-1to5-20261204`; die Live-Seite (https://imbaaalanced-dot.github.io/a/) lädt und rendert (Prüfung 04.12.2026). Die Geräte-Abnahme vom 07.12.2026 lief auf dieser Live-Site zum `main`-Stand `26b5ade` (Protokoll: docs/qa/android-4gb-abnahme-2026-12-07.md). Der Publish-Workflow aktualisiert `gh-pages` bei jedem main-Push. Für den 08.12.-Tip ist die Live-Verifikation erbracht: `main` = `d1f2ee7` (PR #563) wurde vom Publish-Lauf `48140280223` erfolgreich auf `gh-pages` = `de46042` veröffentlicht; `gh-pages` liefert `game.js?v=v093-mage-tiers-20261208`, und die Live-Seite (https://imbaaalanced-dot.github.io/a/) lädt und rendert (Prüfung 08.12.2026). Offen bleibt allein die formale Live-Verifikation des 07.12.-Tips (`c51ea87`), der kein eigener Publish-Lauf mehr zugeordnet ist.

## Nachweise des Kapiteltransfer-Integrationsstands (01.12.2026, historisch)

| Prüfung | Ergebnis | Aussagegrenze |
| --- | --- | --- |
| `node tests/chapter-transfer.test.cjs` | Bestanden | Export, Legacy-Flags, additiver und wiederholter Import, ungültige Daten, Quota, veraltete Tabs, beschädigte/neuere Speicher, echte UI-Handler. |
| `node tests/persisted-state.test.cjs` | Bestanden | Versionierung, Migration, ungültige Daten und veraltete Tabs. |
| `node tests/loot-ui.test.cjs` | Bestanden | Bestehende Inventar-, Helden-, Bestätigungs- und Schreibschutzabläufe. |
| `node tests/cache-busting.test.cjs` | Bestanden | 75 geprüfte statische JS-/CSS-Cache-Referenzen. |
| `node tests/touch-build.test.cjs` | Bestanden | Touch-Build-Guards, stabile Bedienelemente, Rüstkammer-Kontrast und aktuelle Cache-Schlüssel. |
| `node tests/game.test.cjs` | Bestanden, 104 Gameplay-Checks | Spielmechanik und lokale Assets; kein vollständiger Browser-Durchlauf aller Level. |
| `TEST_MOBILE=1 node tests/game.test.cjs` | Bestanden, 104 Gameplay-Checks | Mobile Logik-/Renderbedingungen; kein physisches Gerät. |
| `node tests/level5.test.cjs` | Bestanden | Hohensyburg-Karte, Laufwege, Turmsicherheit, Wellen, Spielstände und aktualisierter Cache-Schlüssel. |
| `node tests/westhofen.test.cjs` | Bestanden | Westhofen-Geometrie, Bauplätze, Tore, Wellen, Legacy-Spielstand und aktualisierter Cache-Schlüssel. |
| `python3 tests/static-404-gate.test.py` | Bestanden | 186 lokale Referenzen in 7 HTML- und 81 JS-/CSS-Dateien, 0 fehlende Ziele. |
| `python3 tests/assets.test.py` | Bestanden | Dekodierung, Transparenz, Atlanten, Budgets und Spriteverträge; keine Live-CDN-Messung. |
| `node tools/verify-game-cold-start-browser.cjs` | Bestanden, 4 Szenarien | Chromium Desktop/Touch × verzögerte/fehlgeschlagene Ground-Materialien; Spielstart, Tutorial und Bewegung. |
| `node tools/verify-chapter-transfer-browser.cjs` | Bestanden, 2 Szenarien | Chromium Desktop und Touch: echter Download, Datei-Import, Bestätigung, Persistenz, Menüaktualisierung, Screenshots, keine JS-Fehler oder lokalen Ladeausfälle. |
| Sichtprüfung der neuen UI | Bestanden im emulierten Desktop/Touch | Getrennte Bedienelemente lesbar und erreichbar; kein horizontaler Seitenüberlauf. Keine physische Geräteabnahme. |

## PR-CI und bestätigte Korrektur

- Im ersten Lauf auf `05a2463a` schlugen `Five-tower build shop and desktop/touch HUD` und der `browser`-Job aus `TD2 HUD 2.0 Chromium QA` bereits in ihren statischen Schritten fehl. Die exakten Workflow-Kommandos reproduzierten lokal die veralteten Assertions in `tests/touch-build.test.cjs`: Der Test verlangte noch die alten Cache-Schlüssel für `levels.js` und `loot-ui.js`.
- Commit `8ff1e8fbd076be4a5c52475356895cabaf4ae2e7` gleicht ausschließlich diese beiden Assertions an `chapter-transfer-v090-20261201` an. Alle sechs betroffenen statischen Prüfungen bestanden danach lokal.
- Auf diesem reparierten Codekopf sind alle 20 gemeldeten PR-Checks abgeschlossen: **19 erfolgreich, 0 fehlgeschlagen, 1 übersprungen**. Die beiden zuvor fehlgeschlagenen Jobs sind nun einschließlich ihrer Chromium-/Touch-Schritte erfolgreich (Runs `46532247215` und `46532247264`). Der übersprungene Job ist ausschließlich die manuelle `Full regression suite` und kein bestandener Test.
- Nachtrag 04.12.2026: Die Kapiteltransfer-Schritte laufen seit `2f3317b` (PR #529) in der normalen PR-CI. Dieser Abschnitt beschreibt den historischen Stand vom 01.12.2026.

## Bereits verifizierter Hauptbranch vor diesem Integrationsbranch

Auf `main` = `3a7b3ffc` waren `publish`, `Browser startup`, `Mobile baseline`, `Static asset references`, `test` sowie CodeQL für JavaScript/TypeScript, Python und Actions erfolgreich. Relevante Run-IDs: `46504670662` (Publish), `46504670663` (CodeQL) und `46505282545` (Pages-Build auf `gh-pages`). Diese Ergebnisse belegen nicht die neuen Branch-Änderungen; deren PR-CI wird separat ausgewiesen.

PR #478 wurde historisch trotz damals fehlgeschlagener PR-Checks und einer übersprungenen manuellen Vollsuite gemergt. Der aktuelle `main` wurde danach separat grün geprüft. Der Vorgang bleibt ein Prozessbefund; detaillierte Pflichtcheck- und Auto-Merge-Konfiguration konnte ohne ausreichende Verwaltungsberechtigung nicht ausgelesen werden.

## Release-Blocker

1. **GitLab-Parität – abgeschlossen am 08.12.2026.** Der vollständige Inhaltsabgleich ist in [docs/v0.90-gitlab-parity-final-20261208.md](docs/v0.90-gitlab-parity-final-20261208.md) dokumentiert: 851 identische Paare, 43 GitLab-exklusive Dateien klassifiziert, 59 abweichende Pfade entschieden (GitHub authoritative), alle 25 MRs geprüft, Kapiteltransfer (!24) über PR #484 integriert. [Konsolidierungs-Issue #474](https://github.com/imbaaalanced-dot/a/issues/474) geschlossen. Kein offener Blocker mehr.
2. **Erweiterte Kapiteltransfer-CI – behoben am 04.12.2026.** Seit `2f3317b` (PR #529) führen die normalen PR- und Main-Workflows die Kapiteltransfer-Schritte aus (`tests/chapter-transfer.test.cjs`, `tests/persisted-state.test.cjs`, `tools/verify-chapter-transfer-browser.cjs`). Kein offener Blocker mehr.
3. **Vollregression – bestanden am 06.12.2026.** Der manuell gestartete Workflow auf `main` bei `4e43374` bestand in allen fünf Jobs, einschließlich `Full regression suite` und `Browser startup`. [GitHub Actions](https://github.com/imbaaalanced-dot/a/actions/runs/47706942667)
4. **Veröffentlichung – erfüllt am 04.12.2026.** Für `main` = `4aa807b` wurde der Pages-Stand `gh-pages` = `b31233e` mit der Kennung `v0.90-alpha` verifiziert; die Live-Seite lädt und rendert. Kein offener Blocker mehr für diesen Stand.
5. **Erweiterte Spielabnahme – vom Eigentümer abgenommen am 07.12.2026.** Marcel Schneider hat die erweiterte Spielabnahme mit der Geräte-Abnahme vom 07.12.2026 abgeschlossen und bestätigt (Protokoll: docs/qa/android-4gb-abnahme-2026-12-07.md; geprüfter Umfang: alle Sprint-Linien seit der letzten Abnahme, PR #540–#545, inkl. Reload- und Sitzungsstabilität auf dem physischen Gerät über die Live-Site). Je-Level-Overlay-Messwerte wurden in dieser Runde nicht tabellarisch erfasst und werden nicht behauptet. Kein offener Blocker mehr.
6. **Physisches Android mit 4 GB RAM – getestet am 07.12.2026.** Abnahme auf dem physischen 4-GB-Android-Gerät über die Live-Site zum `main`-Stand `26b5ade`: BESTANDEN, vom Eigentümer am 07.12.2026 bestätigt (Protokoll: docs/qa/android-4gb-abnahme-2026-12-07.md, Katalog: docs/android-4gb-abnahme-2026-11-20.md). Physische RAM-, FPS- und Langzeitbeobachtung sind damit für den geprüften Umfang abgedeckt; eine je-Szenario-Overlay-Aufzeichnung der Runde liegt nicht vor und wird nicht behauptet. Kein offener Blocker mehr.

## Weitere Release-Bedingungen

- PR #562 (Magie-Stufen IV/V, Reichweitenpfad-Klarstellung) wurde am 08.12.2026 nach Rebasing auf `main` = `6c82ab5` als `fff0ef7` gemergt. Die PR-CI lief auf dem reparierten Kopf mit 19/19 bestandenen Checks (nur die manuelle Vollsuite übersprungen). Der veröffentlichte Build wurde danach verifiziert: `gh-pages` = `dd9a2cd` (Publish von `fff0ef7`) trägt den Cache-Schlüssel `v093-mage-tiers-20261208`, `lateDamage.mage = [1.70, 1.92]` und den Toast „REICHWEITE · NUR ZIELFLÄCHE · Stufe n“; die Live-Seite lädt und rendert (Prüfung 08.12.2026). Code-seitig sind damit alle v0.93-Prüffelder (25 Ausbaustufen, Statpfade, Frost-Kombo, Audistufen, Kosten-/DPS-Ökonomie) über [Audit](docs/qa/tower-progression-v093-20261208.md), Kampagnen- und Heven-Simulation sowie Browser-QA abgedeckt. Die formale Versionsfreigabe v0.93 erfolgte am 08.12.2026 ([docs/RELEASE_v0.93.md](docs/RELEASE_v0.93.md)), nachdem v0.92 freigegeben wurde ([docs/RELEASE_v0.92.md](docs/RELEASE_v0.92.md)). Die Live-Verifikation der Versionskennung ist erbracht: `main` = `98f6eba` (PR #565) wurde vom Publish-Lauf auf `gh-pages` = `e8bade6` veröffentlicht; der Pages-Stand trägt `meta[name="application-version"] = v0.93` und `game.js?v=v093-mage-tiers-20261208`, die Live-Seite (https://imbaaalanced-dot.github.io/a/) lädt und rendert (Prüfung 08.12.2026).
- Alle Blocker beseitigt (08.12.2026); v0.90 ist GO. Ein v0.90-Tag/Release kann nach formaler Freigabe erzeugt werden.
- **v0.92 (Helden und Animationen), Stand 08.12.2026 (`main` = `00085f4`):** Code-Abnahme vorbereitet, Stufe-1-Tests und PR-CI grün (inkl. Chromium-Jobs `hero-chroma-audit`/`hero-duo-browser`); P0-Magenta-Gate #330 via PR #560 behoben. Das optionale physische Android (Stufe 4) ist durch die Geräteabnahme vom 07.12.2026 abgedeckt; die formale Versionsfreigabe erfolgte am 08.12.2026 ([docs/RELEASE_v0.92.md](docs/RELEASE_v0.92.md)). Details: [docs/v092-helden-animationen-abnahmestand-20261207.md](docs/v092-helden-animationen-abnahmestand-20261207.md).
- Boss-FX aus `feature/td2-v5-boss-fx-20261125` bleibt für v0.94 reserviert und wird nicht vorzeitig integriert.
- Historische Pages-Snapshots, Tags, Original-Assets und Branches bleiben erhalten.
- GitLab erst archivieren, nachdem die vollständige aktuelle Übertragung nachgewiesen und v0.90 freigegeben ist. Derzeit wurde GitLab weder verändert noch archiviert.
