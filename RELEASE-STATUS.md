# Denkmal TD2 – Release-Status

- **Stand:** 01.12.2026
- **Aktuelle Version im Fahrplan:** **v0.90 – konsolidierte stabile Ausgangsversion**
- **Status:** **NO-GO / Integrationsbranch in Prüfung**

## Aktueller Integrationsstand

- Geschützter Ausgangspunkt: `main` = `3a7b3ffc17353b255363233fd45f759de2679cfe`.
- `release/v0.90` wurde von genau diesem Stand ohne Force-Push angelegt.
- Der dokumentierte GitLab-Fehlbestand aus !24 wird als separater Kapiteltransfer nachgezogen: Format `denkmal-td2/chapter-flags/v1`, ausschließlich `level2`, `level4`, `level5`, `level6`, `level7` und `level8`.
- Der Import ist nur über die editierbare Hauptmenü-Rüstkammer vorgesehen, bestätigungspflichtig und additiv. Vorhandene Kapitel-Freischaltungen bleiben per logischem ODER erhalten.
- Beute, Loot-Sicherungsformate, laufende Ausrüstung und DEV-Einstellungen werden weder exportiert noch importiert oder ersetzt.
- Ungültige/inkompatible Dateien, beschädigte oder neuere Speicherstände, Quota-/Schreibfehler und veraltete Tabs werden abgelehnt. Ein Schreibfehler verändert auch den sichtbaren Sitzungsfortschritt nicht.
- Cache-Schlüssel für `levels.js` und `loot-ui.js` wurden angehoben. Die neuen Regressionen sind als Testdateien auf diesem Branch enthalten und lokal bestanden. Die geplanten zusätzlichen Schritte in `.github/workflows/test.yml` sind dagegen nicht remote integriert: Die Repository-Verbindung darf Workflow-Dateien ohne die erforderliche `workflow`-Berechtigung nicht verändern (HTTP 403). Die unveränderte PR-CI prüft diese neuen Kapiteltransfer-Schritte daher nicht automatisch.

Der Branch-/PR-Bestand und jede Integrationsentscheidung stehen in [BRANCH-AUDIT.md](BRANCH-AUDIT.md). Der parallel geöffnete Draft-PR #483 bleibt eine getrennte v0.95-QA-Vorarbeit und ist nicht Bestandteil dieses Integrationsstands.

## Nachweise auf dem aktuellen Integrationsstand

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
- Diese vorhandene PR-CI enthält weiterhin nicht die neuen Kapiteltransfer-Schritte aus der nur lokal vorbereiteten Workflow-Erweiterung. Deren Node- und Chromium-Ergebnisse bleiben daher als lokale Nachweise gekennzeichnet.

## Bereits verifizierter Hauptbranch vor diesem Integrationsbranch

Auf `main` = `3a7b3ffc` waren `publish`, `Browser startup`, `Mobile baseline`, `Static asset references`, `test` sowie CodeQL für JavaScript/TypeScript, Python und Actions erfolgreich. Relevante Run-IDs: `46504670662` (Publish), `46504670663` (CodeQL) und `46505282545` (Pages-Build auf `gh-pages`). Diese Ergebnisse belegen nicht die neuen Branch-Änderungen; deren PR-CI wird separat ausgewiesen.

PR #478 wurde historisch trotz damals fehlgeschlagener PR-Checks und einer übersprungenen manuellen Vollsuite gemergt. Der aktuelle `main` wurde danach separat grün geprüft. Der Vorgang bleibt ein Prozessbefund; detaillierte Pflichtcheck- und Auto-Merge-Konfiguration konnte ohne ausreichende Verwaltungsberechtigung nicht ausgelesen werden.

## Release-Blocker

1. **Aktuelle GitLab-Parität fehlt.** Der historische Bericht vom 30.11.2026 ist kein aktueller Vollständigkeitsnachweis. Git-Zugriff verlangt Authentifizierung; die Projekt-API antwortet ohne Berechtigung mit 404. Ein vollständiger lesbarer Stand oder Export einschließlich Branches und MR-Refs ist erforderlich. Keine Tokens im Chat oder Repository.
2. **Erweiterte Kapiteltransfer-CI blockiert.** Die vorhandene PR-CI für den reparierten Codekopf ist erfolgreich, führt aber die geplanten neuen Kapiteltransfer-Schritte nicht aus, solange `.github/workflows/test.yml` unverändert bleibt. Für deren Remote-Übertragung fehlt der Verbindung die `workflow`-Berechtigung (HTTP 403). Lokale Tests ersetzen die entfernte Pflicht-CI nicht.
3. **Manuelle Vollregression ausstehend.** Der Workflow `Full regression suite` läuft nur über `workflow_dispatch`; der dokumentierte `skipped`-Zustand ist kein bestandener Test.
4. **Veröffentlichung des neuen Stands ausstehend.** Nach einem etwaigen Merge müssen Pages-Lauf und die tatsächlich veröffentlichte HTTPS-Version geprüft werden.
5. **Erweiterte Spielabnahme offen.** Alle acht Level im Browser, Kampagnennavigation über den vollständigen Verlauf, Turmbau/Upgrades und Heldensteuerung in jedem relevanten Level, Live-Cloudinary/CDN und lokale Fallbacks sowie Langzeitläufe sind noch nicht vollständig für diesen Stand abgenommen.
6. **Physisches Android mit 4 GB RAM nicht getestet.** Desktop-/Touch-Emulation und Mobile-Node-Tests werden ausdrücklich nicht als physische RAM-, FPS- oder Langzeitmessung ausgegeben.

## Weitere Release-Bedingungen

- Kein v0.90-Tag oder Release vor Beseitigung der Blocker.
- Boss-FX aus `feature/td2-v5-boss-fx-20261125` bleibt für v0.94 reserviert und wird nicht vorzeitig integriert.
- Historische Pages-Snapshots, Tags, Original-Assets und Branches bleiben erhalten.
- GitLab erst archivieren, nachdem die vollständige aktuelle Übertragung nachgewiesen und v0.90 freigegeben ist. Derzeit wurde GitLab weder verändert noch archiviert.
