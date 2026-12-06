# Denkmal TD2 – Release-Status

- **Stand:** 06.12.2026
- **Aktuelle Version im Fahrplan:** **v0.90 – konsolidierte stabile Ausgangsversion**
- **Status:** **NO-GO / Restblocker: GitLab-Parität, erweiterte Spielabnahme, physisches Android** (Vollregression am 06.12.2026 bestanden)

## Aktueller Integrationsstand

- Aktueller `main` = `4aa807b2ce07a860dba0bdf56fe04795a4068911` (04.12.2026, PR #538: Versionskennung `v0.90-alpha`, Desktop-Steuerungshilfe 1–5, Taste-6-Kaserne-Alias entfernt).
- Der Integrationsbranch `release/v0.90` existiert nicht mehr; der Kapiteltransfer wurde über normale PRs auf `main` integriert.
- Der dokumentierte GitLab-Fehlbestand aus !24 ist als separater Kapiteltransfer umgesetzt: Format `denkmal-td2/chapter-flags/v1`, ausschließlich `level2`, `level4`, `level5`, `level6`, `level7` und `level8`.
- Der Import ist nur über die editierbare Hauptmenü-Rüstkammer vorgesehen, bestätigungspflichtig und additiv. Vorhandene Kapitel-Freischaltungen bleiben per logischem ODER erhalten.
- Beute, Loot-Sicherungsformate, laufende Ausrüstung und DEV-Einstellungen werden weder exportiert noch importiert oder ersetzt.
- Ungültige/inkompatible Dateien, beschädigte oder neuere Speicherstände, Quota-/Schreibfehler und veraltete Tabs werden abgelehnt. Ein Schreibfehler verändert auch den sichtbaren Sitzungsfortschritt nicht.
- Cache-Schlüssel für `levels.js` und `loot-ui.js` wurden angehoben. Die Kapiteltransfer-Schritte sind seit `2f3317b` (PR #529, 04.12.2026) remote in `.github/workflows/test.yml` integriert: `node --test tests/chapter-transfer.test.cjs tests/persisted-state.test.cjs` und `node tools/verify-chapter-transfer-browser.cjs` laufen in der normalen PR-CI. Der frühere 403-Blocker (fehlende `workflow`-Berechtigung) ist damit behoben.

Der Branch-/PR-Bestand und jede Integrationsentscheidung stehen in [BRANCH-AUDIT.md](BRANCH-AUDIT.md). Der frühere Draft-PR #483 (v0.95-QA-Vorarbeit) wurde als `c6f100b` gemergt. Veröffentlichter Build: `gh-pages` = `b31233e` trägt `v0.90-alpha` und den Cache-Schlüssel `tower-keys-1to5-20261204`; die Live-Seite (https://imbaaalanced-dot.github.io/a/) lädt und rendert (Prüfung 04.12.2026).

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

1. **Aktuelle GitLab-Parität fehlt.** Der historische Bericht vom 30.11.2026 ist kein aktueller Vollständigkeitsnachweis. Git-Zugriff verlangt Authentifizierung; die Projekt-API antwortet ohne Berechtigung mit 404. Ein vollständiger lesbarer Stand oder Export einschließlich Branches und MR-Refs ist erforderlich. Keine Tokens im Chat oder Repository.
2. **Erweiterte Kapiteltransfer-CI – behoben am 04.12.2026.** Seit `2f3317b` (PR #529) führen die normalen PR- und Main-Workflows die Kapiteltransfer-Schritte aus (`tests/chapter-transfer.test.cjs`, `tests/persisted-state.test.cjs`, `tools/verify-chapter-transfer-browser.cjs`). Kein offener Blocker mehr.
3. **Vollregression – bestanden am 06.12.2026.** Der manuell gestartete Workflow auf `main` bei `4e43374` bestand in allen fünf Jobs, einschließlich `Full regression suite` und `Browser startup`. [GitHub Actions](https://github.com/imbaaalanced-dot/a/actions/runs/47706942667)
4. **Veröffentlichung – erfüllt am 04.12.2026.** Für `main` = `4aa807b` wurde der Pages-Stand `gh-pages` = `b31233e` mit der Kennung `v0.90-alpha` verifiziert; die Live-Seite lädt und rendert. Kein offener Blocker mehr für diesen Stand.
5. **Erweiterte Spielabnahme offen.** Alle acht Level im Browser, Kampagnennavigation über den vollständigen Verlauf, Turmbau/Upgrades und Heldensteuerung in jedem relevanten Level, Live-Cloudinary/CDN und lokale Fallbacks sowie Langzeitläufe sind noch nicht vollständig für diesen Stand abgenommen.
6. **Physisches Android mit 4 GB RAM nicht getestet.** Desktop-/Touch-Emulation und Mobile-Node-Tests werden ausdrücklich nicht als physische RAM-, FPS- oder Langzeitmessung ausgegeben.

## Weitere Release-Bedingungen

- Kein v0.90-Tag oder Release vor Beseitigung der Blocker.
- Boss-FX aus `feature/td2-v5-boss-fx-20261125` bleibt für v0.94 reserviert und wird nicht vorzeitig integriert.
- Historische Pages-Snapshots, Tags, Original-Assets und Branches bleiben erhalten.
- GitLab erst archivieren, nachdem die vollständige aktuelle Übertragung nachgewiesen und v0.90 freigegeben ist. Derzeit wurde GitLab weder verändert noch archiviert.
