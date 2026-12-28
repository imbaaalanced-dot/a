# Denkmal TD2 – Release-Status

## v1.08 · Grafik, UI und Release-Stand

**Status:** Patch für Veröffentlichung vorbereitet; keine Beta- oder Finalfreigabe.
**Datum:** 28.12.2026

### Umfang
- Versionskennung `v1.08` in Metadaten und Menübadge.
- UI-Überholung aus #710: Cinzel/Inter, Schiefer- und Ledertexturen, dickere bronzegerahmte Balken.
- Grafik seit v1.06: Westhofen v5 und Straßenraum (#708), dunklere Böden der übrigen Reise (#709). Harkort-Finale bereits auf `main`.
- Gut Schede #698 als Vorproduktion übernommen: Entwürfe und Kandidaten, kein spielbares Level.

### Abnahme-Grenzen
- Pflicht-CI am Release-PR; veröffentlichter HTTPS-Build erst nach Merge verifizierbar.
- Physisches Android (Redmi 15C / 4 GB) bleibt offen. Keine Geräte-FPS behauptet.

## v1.05 · UI, Portrait, Performance

**Status:** Patch implementiert; keine Beta- oder Finalfreigabe.
**Datum:** 24.12.2026

### Umfang
- Spielmenü (☰) pausiert die Simulation in Kampagne, Endlos und Portal; HUD-Werte bleiben hinter dem halbtransparenten Panel lesbar, Schließen setzt exakt fort. Escape schließt zuerst das Menü, die eigene Pause bleibt unverändert.
- Toast-Queue: ein Hinweis zur Zeit, Ablauf max. 4 s, danach ausgeblendet; „HELD LÄUFT ZUM BAUPLATZ/TURM“ endet bei Ankunft, Bauauswahl, Turmbau und Abbruch. Toasts erscheinen nicht über Modals (Pause/Niederlage/Menüs).
- Safe Areas (Notch/Home-Indikator) für HUD, Turmleiste, Bottom-Navigation, Optionen inkl. DE|EN und FPS-Box; Turm-Tooltip nur 6 s nach Auswahl und oberhalb der Aktionsleiste; Bauen-Button groß und hervorgehoben, wenn ein Bauplatz in Reichweite ist; ERNEUT VERTEIDIGEN kontraststark.
- Mindest-Renderskala auf Touchgeräten: STANDARD mindestens 360 px Renderbreite im Portrait (640 px Querformat), SPARMODUS 300 px, HOCH unverändert; adaptive Skala nicht unter 0,85. Dafür Partikelbudgets gesenkt (Sparks 3/5, Caps 60/120). Keine Gameplay- oder Balancewerte geändert, Spielstände und Freischaltungen unverändert.

### Abnahme-Grenzen
- Pflicht-CI am PR; veröffentlichter HTTPS-Build erst nach Merge verifizierbar.
- Physisches Android (Redmi), Portrait-Abnahme und echte Geräte-FPS bleiben separate Prüfungen durch den Projektinhaber; keine Geräte-FPS behauptet.

## v1.04 · Die ersten 10 Minuten

**Status:** Patch implementiert; keine Beta- oder Finalfreigabe.
**Datum:** 24.12.2026

### Umfang
- Kapitel 1 (Westhofen), Wellen 1–3: Die Bauphase startet die Welle nicht mehr automatisch. „WELLE STARTEN“ ist eine manuelle Entscheidung; Anzeige „BAUPHASE · WELLE X/20 BEREIT“. Spätere Kapitel/Wellen behalten die endliche Baupause.
- Auto-Walk-Hybrid: Klick/Tipp auf einen Bauplatz oder Turm lässt den Helden dorthin laufen; bei Ankunft öffnet sich Bauauswahl bzw. Turmverwaltung (Aufbau, Spezialisierung, Ziel, Verkauf). WASD, Steuerstick, Ausweichen oder ein neuer Klick brechen den Weg ab. Maus und Touch verhalten sich gleich.
- Turm-Tooltip mit Rolle, Zieltyp (Boden/Luft), Kosten, Schaden, Tempo und Reichweite, deutsch und englisch; Reichweitenring in der Bau-Vorschau auch während des Auto-Walks.
- Lernbogen Kapitel 1, Wellen 1–3: 12/13/14 statt 16/17/18 Gegner, langsamere Spawn-Kadenz (+0,18 s) und 20 % weniger Gegnerdruck. Welle 4+ und andere Kapitel unverändert.
- Mini-Tutorial auf drei Schritte verdichtet (Bauplatz antippen, Turm bauen, Welle starten), überspringbar, nur frisches Profil/Kapitel 1; bestehendes Tutorial-Flag und Spielstände bleiben unverändert.
- Anleitung „SO SPIELST DU“ startet offen, letzte Zeile mit Abstand zur Bottom-Navigation. Niederlagen-Grund und Wellen-Grammatik („1 Welle“) korrigiert.

### Abnahme-Grenzen
- Pflicht-CI am PR; veröffentlichter HTTPS-Build erst nach Merge verifizierbar.
- Physisches Android mit 4 GB RAM, Portrait-Abnahme und RAM-Spitzen bleiben separate Prüfungen durch den Projektinhaber.

## v1.03 · SDK-Speicher und Host-Trennung

**Status:** Patch implementiert; keine Beta- oder Finalfreigabe.
**Datum:** 23.12.2026

### Umfang
- CrazyGames ersetzt `localStorage` und lädt das SDK nur noch auf CrazyGames oder mit ausdrücklichem `?crazygames=1`-Testaufruf. Auf anderen Hosts bleibt die bestehende Speicher- und Ladeumgebung unverändert.
- Vorhandene Werte des CrazyGames Data Module haben Vorrang vor lokalen Werten, auch wenn der Schlüssel vor der SDK-Initialisierung nicht gelesen wurde. Bei verfügbarer `key`/`length`-API werden auch ausschließlich remote vorhandene Schlüssel wiederhergestellt.
- Playgama übernimmt vorhandene Remote-Werte ebenfalls für bisher ungelesene lokale Schlüssel und spiegelt sie zurück in den lokalen Speicher.
- Die Regressionen für CrazyGames, GameMonetize und Playgama sind in `.github/workflows/test.yml` aufgenommen. Versionskennung und Cache-Schlüssel der beiden geänderten SDK-Dateien stehen auf v1.03 beziehungsweise `20261223`.

### Abnahme-Grenzen
- Die Ergebnisse der Pflicht-CI und die Verifikation des veröffentlichten HTTPS-Builds werden am PR beziehungsweise nach dem Merge gesondert ausgewiesen.
- Physisches Android mit 4 GB RAM, RAM-Spitzen und Langzeitverhalten sind nicht Bestandteil dieses Patches.

## v1.02 · Stabilitäts-Releasekandidat

**Status:** In Vorbereitung; keine Beta- oder Finalfreigabe.
**Datum:** 22.12.2026

### Umfang
- Eigene Versionskennung für den stabilisierten Stand nach #671.
- Zuverlässiger Kaltstart und unveränderte Spielstände, Freischaltungen und Kampagnenwerte.
- Keine neuen Spielsysteme und keine SDK-/Werbeintegration.

### Offene Abnahme
- Android-Praxistest laut Nutzer bestanden; RAM-Spitzen und Langzeitverhalten bleiben separat zu prüfen.


## v1.01 · Grafik- & Stabilitäts-Overhaul

**Interner Prüfstand.** [Grafikvergleich und offene Abnahme](docs/qa/v101/README.md). Keine Beta- oder Finalfreigabe.
**Datum:** 22.12.2026

### Behobene Bugs
- **Harkortturm (Level 9):** Zeigt jetzt lokale Wellenzahl (1-4) statt globaler Wellenzahl (33-36)
- **Bossanzeige:** Zeigt korrekte `X/Y` statt fester `36/20` – jetzt z.B. `4/4` für Level 9
- **Wellenbanner:** Wird nicht mehr abgeschnitten (`white-space: normal` statt `nowrap`)
- **Sprachdialog:** Blockiert keine Browsertests mehr – überspringbar via `?skipLanguageChoice`

### Grafik-Verbesserungen (mit Feature-Detection)
- **Helden (Marcel & Kim):** Robuste Canvas-Feature-Detection für Test-Kompatibilität
- **Gegner:** Feature-Detection für save/restore/translate/scale
- **Türme:** Ground-Contact-Shadow mit radialem Gradient (3-Layer)
- **Elementartürme:** Frost mit pulsierendem Eisring, Gift mit Blasen-Effekt
- **Game Shadow:** 3-Layer radialer Gradient für natürlichere Schatten
- **Hero-Bodenschatten:** Kontaktellipse mit Reliktmarkierung

### Performance
- **Objekt-Pooling für Partikel:** Reduziert GC-Druck durch wiederverwendbare Objekte
- **Visible-Funktion:** Die Prüfung nutzt den linken oberen Kameraursprung sowie Zoom und Tiefenfaktor pro Aufruf

### UI/Accessibility
- **Focus-Styles:** `:focus-visible` Outline für Tastaturnavigation
- **Touch-Hover:** Deaktiviert für Touch-Geräte

### Asset-Inventar
- **250+ Dateien** kategorisiert (aktiv / veraltet / Referenz / ungenutzt)
- **Große ungenutzte Assets dokumentiert:** `asset-atlas.webp` (2.0MB), `guardian-atlas-v27.webp` (1.2MB)
- **Archivierungsplan:** Konkret mit Prioritäten

### Pull Requests
- #664: Bugfixes + Asset-Inventar + Feature-Detection
- #665: Grafik + Performance + UI + Assets
- #666: UI-Verbesserung + Asset-Inventar Updates
- #667: Grafik + Performance + Asset-Bereinigung

## Alpha v1.00

Der Projektinhaber bestätigt die physische Android-Abnahme der Ruhrgebietskarte, der Stadtauswahl, des Tutorials und der ersten Wellen in Westhofen. [Prüfbericht](docs/qa/ruhrreise/README.md).

Die [Kampagne](https://imbaaalanced-dot.github.io/a/) bietet jetzt acht Türme. Tippe auf einen Bauplatz, um die Auswahl zu öffnen. Ein zweiter Tipp auf den gewünschten Turm baut ihn. Am Desktop wählst du die neuen Türme mit den Tasten 6 bis 8 und baust mit E.

| Turm | Taste | Essenz | Grundschaden | Einsatz |
| --- | --- | ---: | ---: | --- |
| Frost | 6 | 40 | 14 | Hält einen Bodengegner kurz an. Bei Bossen wirkt das Eis ein Viertel so lange. |
| Blitz | 7 | 60 | 24 | Springt auf weitere Ziele über und trifft auch Fluggegner. |
| Gift | 8 | 45 | 10 | Vergiftet Gruppen am Boden. Weitere Treffer erneuern die Wirkung, ohne sie zu stapeln. |

Alle drei Türme haben fünf Ausbaustufen. Die [bisherige Kampagnenadresse](https://imbaaalanced-dot.github.io/a/?elemente=kampagne) und der normale Einstieg nutzen denselben Spielstand. Die älteren Testlinks mit `elemente=1` oder `elemente=2` speichern weiterhin weder Beute noch Fortschritt. Endlosmodus und Ansturm bleiben unverändert.

### Prüfstand

Der Projektinhaber bestätigte auf Android den Balancetest und anschließend den Erhalt von Beute und Fortschritt nach dem Neuladen über den Kampagnenlink. [PR #651](https://github.com/imbaaalanced-dot/a/pull/651) machte diese Konfiguration zum Standard. Den Standardstart haben wir in Chromium mit Maus, Tastatur und Touch-Emulation geprüft. Der [Vergleich der Frostdauer](docs/qa/elementtuerme-spaetwellen.md#wie-viel-bringt-das-einfrieren) erläutert, weshalb die Dauer unverändert blieb.

Bei Fehlermeldungen helfen die Build-Kennung aus dem Hauptmenü, das Kapitel, die Welle und das verwendete Gerät. Die öffentliche Beta und die finale Veröffentlichung stehen noch aus.

## Alpha v0.99 vom 16.12.2026

Alle neun Kapitel sind gemeinsam geprüft. Kirchende Welle 4 und Westhofen Welle 2 haben laut Projektinhaber die Android-Nachprüfung bestanden. Es liegen keine neuen FPS-Einzelwerte vor. [Abnahme, Bildvergleich und Rückfallprüfung](docs/qa/v099/README.md). Die öffentliche Beta bleibt gesondert freizugeben.

## Android-Praxistest vom 15.12.2026

Der Projektinhaber bestätigt den Praxistest von Level 9 auf dem veröffentlichten Stand `573b1f6` aus [PR #629](https://github.com/imbaaalanced-dot/a/pull/629). Einzelmesswerte liegen nicht vor. Der [Leistungstest in Kirchende und Westhofen](docs/qa/v099/README.md) war zu diesem Zeitpunkt noch offen.

## Alpha v0.98 vom 14.12.2026

Die acht Kapitel sind für v0.98 abgenommen. Die [gemeinsame Prüfung für v0.99](docs/qa/v099/README.md) läuft. Die Beta bleibt gesondert freizugeben.

## Android-Abnahme vom 13.12.2026

Der Projektinhaber bestätigt die bestandene Abnahme auf einem physischen Android-Gerät für [Einleitung und Labyrinth](docs/qa/v097-wege/README.md) im veröffentlichten Build `fd93b65` aus [PR #614](https://github.com/imbaaalanced-dot/a/pull/614).

## Gegnergrafik vom 13.12.2026

Der Projektinhaber bestätigt die Tests von `f7f0a6b` aus [PR #611](https://github.com/imbaaalanced-dot/a/pull/611). Die anschließende [Absicherung des Laufatlas](docs/qa/v096-walk/README.md) wurde separat in Chromium geprüft.

## Geräteabnahme vom 13.12.2026

Der Projektinhaber meldet alle physischen Prüfungen für den veröffentlichten Build `9d6cff7` aus [PR #609](https://github.com/imbaaalanced-dot/a/pull/609) bestanden. Einzelmesswerte liegen nicht vor. Die nachfolgende [Kirchhofkorrektur](docs/qa/v096-kirchhof-20261213.md) ist davon ausgenommen.

## Geräteabnahme vom 12.12.2026

Der Projektinhaber bestätigt alle durchgeführten physischen Prüfungen des veröffentlichten Builds `3a8a789` mit den Turmeffekten aus [PR #606](https://github.com/imbaaalanced-dot/a/pull/606). Für diesen Stand liegen keine einzelnen Gerätemesswerte vor.

## Geräteabnahme vom 11.12.2026

Der Projektinhaber meldet alle physischen Tests für den veröffentlichten Stand nach #603 und #604 (`cee051d`) als bestanden. Für diese Rückmeldung wurden keine Einzelmesswerte oder Gerätedaten übermittelt. Spätere Änderungen sind separat zu prüfen.

## Vorheriger Stand

- **Stand:** 10.12.2026 (v0.94 und v0.95 formal freigegeben; v0.95 via PR #583 gemergt, `main` = `5e0d50e`; aktuell `main` = `71513af` mit v0.96-Arbeit: Asset-/CDN-Regression PR #586, Gegner-Art V5 PR #587, Publish verifiziert `gh-pages` = `00f354d` nach PR #587, Kennung v0.95)
- **Aktuelle Version im Fahrplan:** **v0.95 – Hauptmenü und Benutzeroberfläche** (freigegeben 10.12.2026; Versionskennung im Build auf v0.95 angehoben und im Hauptmenü sichtbar; konsolidierte UI-Regression in `main` = `55a3ec6`, PR #580). **v0.94 – Gegner und Bosskämpfe** wurde am **10.12.2026 formal freigegeben** – Release Notes: [docs/RELEASE_v0.94.md](docs/RELEASE_v0.94.md); Versionskennung `v0.94` im Build und auf `gh-pages` verifiziert.
- **Status:** **v0.90 GO (08.12.2026)** – alle v0.90-Abnahmekriterien erfüllt: GitLab-Inhaltsabgleich abgeschlossen ([docs/v0.90-gitlab-parity-final-20261208.md](docs/v0.90-gitlab-parity-final-20261208.md)), Kapiteltransfer in PR-CI, Vollregression 06.12. bestanden, Veröffentlichung verifiziert, erweiterte Spielabnahme und physisches 4-GB-Android 07.12. abgenommen. **v0.92 und v0.93 freigegeben (08.12.2026)** – Release Notes: [docs/RELEASE_v0.92.md](docs/RELEASE_v0.92.md), [docs/RELEASE_v0.93.md](docs/RELEASE_v0.93.md); Versionskennung `v0.93` im Build, Live-Verifikation der Kennung nach dem Publish dieses Stands nachzuweisen. **v0.94 freigegeben (10.12.2026)** – Release Notes: [docs/RELEASE_v0.94.md](docs/RELEASE_v0.94.md); PR-CI von #576 9/9 grün, Veröffentlichung verifiziert (`gh-pages` = `0df453a`, danach `69fc0bd`, Kennung `v0.94`), Spielabnahme und physisches Android 4 GB vom Projektinhaber am 09.12.2026 als erfolgreich gemeldet

## Früherer Integrationsstand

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

- **v0.95 freigegeben (10.12.2026):** Release Notes [docs/RELEASE_v0.95.md](docs/RELEASE_v0.95.md); PR #580 (`55a3ec6`) mit konsolidierter UI-Regression grün gemergt (PR-CI 8/9, nur manuelle Vollsuite übersprungen); Versionskennung im Build auf v0.95 angehoben (`meta[name="application-version"]`, Assertionen in version-menu/cache-busting/v4-alpha4 angepasst); README nennt v0.95 mit echten Gameplay-Screenshots. Offen (kein P0/P1-Blocker): Stufe 4, physisches Android 4 GB nach Auslieferung der finalen v095-WebP in `dist/assets/menu/v095-gen/` (Master: docs/v095-menu-genart-20261209.md); bis dahin Fallback aktiv. Live-Verifikation erbracht (10.12.2026): Publish von `main` = `5e0d50e` auf `gh-pages` = `e347c4f` (00:38 UTC); der Pages-Stand trägt `application-version = v0.95`, die Live-Seite (https://imbaaalanced-dot.github.io/a/) lädt und rendert (geprüft 10.12.2026).

- **v0.94 (Gegner und Bosskämpfe), Stand 09.12.2026 (`main` = `545ca5c`, PR #576):** Konsolidierte Regression `tests/enemy-boss-regression-v094.test.cjs` über alle 8 Kapitel in der Pflicht-CI grün (14 Gegnertypen, Bossphasen, Boss-FX-Vertrag Level 7, Trefferfeedback, deterministische Drops, gültige Laufwege; keine Regressionen, keine Code-Änderungen am Spiel). PR-CI von #576: 9/9 Checks bestanden inkl. `Browser startup` (Stufe 2) und `Mobile baseline` (Stufe 3). Veröffentlichung verifiziert: Publish-Lauf `48305297917` auf `gh-pages` = `0df453a`, Pages-Stand mit `application-version = v0.94` und `game.js?v=v094-boss-fx-20261208`; Live-Seite lädt und rendert (geprüft 09.12.2026). Erweiterte Spielabnahme und physisches Android 4 GB: vom Projektinhaber am 09.12.2026 als erfolgreich gemeldet (Stufe 4); keine Messwerte übermittelt, keine Zahlen behauptet. Abnahmestand: [docs/qa/v094-gegner-bosse-regression-20261209.md](docs/qa/v094-gegner-bosse-regression-20261209.md). Formale Versionsfreigabe v0.94 (Release Notes, Kennung) steht als nächster Schritt an.
- PR #562 (Magie-Stufen IV/V, Reichweitenpfad-Klarstellung) wurde am 08.12.2026 nach Rebasing auf `main` = `6c82ab5` als `fff0ef7` gemergt. Die PR-CI lief auf dem reparierten Kopf mit 19/19 bestandenen Checks (nur die manuelle Vollsuite übersprungen). Der veröffentlichte Build wurde danach verifiziert: `gh-pages` = `dd9a2cd` (Publish von `fff0ef7`) trägt den Cache-Schlüssel `v093-mage-tiers-20261208`, `lateDamage.mage = [1.70, 1.92]` und den Toast „REICHWEITE · NUR ZIELFLÄCHE · Stufe n“; die Live-Seite lädt und rendert (Prüfung 08.12.2026). Code-seitig sind damit alle v0.93-Prüffelder (25 Ausbaustufen, Statpfade, Frost-Kombo, Audistufen, Kosten-/DPS-Ökonomie) über [Audit](docs/qa/tower-progression-v093-20261208.md), Kampagnen- und Heven-Simulation sowie Browser-QA abgedeckt. Die formale Versionsfreigabe v0.93 erfolgte am 08.12.2026 ([docs/RELEASE_v0.93.md](docs/RELEASE_v0.93.md)), nachdem v0.92 freigegeben wurde ([docs/RELEASE_v0.92.md](docs/RELEASE_v0.92.md)). Die Live-Verifikation der Versionskennung ist erbracht: `main` = `98f6eba` (PR #565) wurde vom Publish-Lauf auf `gh-pages` = `e8bade6` veröffentlicht; der Pages-Stand trägt `meta[name="application-version"] = v0.93` und `game.js?v=v093-mage-tiers-20261208`, die Live-Seite (https://imbaaalanced-dot.github.io/a/) lädt und rendert (Prüfung 08.12.2026).
- Alle Blocker beseitigt (08.12.2026); v0.90 ist GO. Ein v0.90-Tag/Release kann nach formaler Freigabe erzeugt werden.
- **v0.92 (Helden und Animationen), Stand 08.12.2026 (`main` = `00085f4`):** Code-Abnahme vorbereitet, Stufe-1-Tests und PR-CI grün (inkl. Chromium-Jobs `hero-chroma-audit`/`hero-duo-browser`); P0-Magenta-Gate #330 via PR #560 behoben. Das optionale physische Android (Stufe 4) ist durch die Geräteabnahme vom 07.12.2026 abgedeckt; die formale Versionsfreigabe erfolgte am 08.12.2026 ([docs/RELEASE_v0.92.md](docs/RELEASE_v0.92.md)). Details: [docs/v092-helden-animationen-abnahmestand-20261207.md](docs/v092-helden-animationen-abnahmestand-20261207.md).
- Boss-FX aus `feature/td2-v5-boss-fx-20261125` bleibt für v0.94 reserviert und wird nicht vorzeitig integriert.
- Historische Pages-Snapshots, Tags, Original-Assets und Branches bleiben erhalten.
- GitLab erst archivieren, nachdem die vollständige aktuelle Übertragung nachgewiesen und v0.90 freigegeben ist. Derzeit wurde GitLab weder verändert noch archiviert.
