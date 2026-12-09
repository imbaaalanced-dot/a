# Changelog – Denkmal TD2

Alle wesentlichen Änderungen an Denkmal TD2 werden hier dokumentiert. Die Versionsreihenfolge und Freigabekriterien stehen in [ROADMAP.md](ROADMAP.md); der tatsächliche Prüfstand steht in [RELEASE-STATUS.md](RELEASE-STATUS.md).

## Unveröffentlicht
- README-Refresh: Status auf v0.93 (08.12.2026, freigegeben) aktualisiert; CI-Kern-Set (test.yml, codeql.yml, pages.yml, td2-release.yml) verlinkt; Verweise auf Agent-Rollenprofil (AGENTS.md 4.0) und Agent-Handbuch ergänzt. Keine Code- oder Asset-Änderungen.
- Metafile-Refresh: `.github/CODEOWNERS` (Zuständigkeit: imbaaalanced-dot), `.editorconfig` und `.gitattributes` (LF/UTF-8, Binär-Marker für Assets) ergänzt; PR-Template an AGENTS.md 4.0 angeglichen (Fließtext-Zusammenfassung, Teststufen-Verweis, Schutzzonen-Checkliste); Issue-Templates modernisiert (veralteter v3-Alpha-Tester-Report durch deutschen „TD2 Tester-Report“ ersetzt); CONTRIBUTING.md neu gefasst als Anleitung für externes Feedback und interne Arbeit mit Verweis auf Agent-Rollenprofil und Agent-Handbuch. Keine Code- oder Asset-Änderungen.
- v0.94 begonnen (09.12.2026): Versionskennung des Builds von v0.93 auf v0.94 angehoben (`meta[name="application-version"]`, Assertionen in `tests/version-menu.test.cjs`, `tests/cache-busting.test.cjs`, `tests/v4-alpha4.test.cjs`). Das Badge in Hauptmenü, Ladebildschirm und Footer zeigt die Roadmap-Version jetzt sichtbar als Text („v0.94 · ALPHA · …“), gespeist aus den Metadaten; der v0.95-Vorschau-Kanal bleibt unverändert. ROADMAP (v0.94 „In Arbeit“) und RELEASE-STATUS aktualisiert.
- CI-Aufräumung: 70 veraltete Workflows aus `.github/workflows/` entfernt (One-Off-Previews an gemergten Branches, spezialisierte PR-QA-Gates, fal.ai-Pipelines, Dispatch-Tools). Kern-Set bleibt: `test.yml` (Pflicht-PR-CI), `pages.yml` (Live-Publish nach gh-pages), `codeql.yml` (Security), `td2-release.yml` (Release aus Notes, Pfadfilter `docs/releases/*.md`). Gelöschte Workflows bleiben über die Git-Historie wiederherstellbar. Keine Code- oder Asset-Änderungen.
- AGENTS.md 4.0: Agentenleitfaden 3.0 durch kompaktes Agent-Rollenprofil ersetzt (Rollenmodell „Agent als Voll-Entwickler“, unter 100 Zeilen); Fachdetails (Repo-Landkarte, Versionsplanung, Teststufen, Grafik-/Performance-Regeln, Schutzzonen) nach `docs/AGENT-HANDBUCH.md` ausgelagert; Bericht auf natürlichen Fließtext umgestellt. Autonomie-Regeln (Abschnitte 4/4a) unverändert übernommen. Keine Code- oder Asset-Änderungen.
- Repo-Aufräumung: 25 veraltete Root-Dokumente (Release Notes v3.x–v4.0.0-Alpha, `RELEASE_alpha-final.md`, `BALANCE_v3.6.0-alpha.5.md`, `V3_IMPROVEMENTS.md`, `V3_SPEC.md`) per `git mv` nach `docs/releases/archive/` verschoben (Unterordner, damit `td2-release.yml` mit Pfadfilter `docs/releases/*.md` nicht feuert); `Td2.sh` nach `tools/td2-videoanalyse.sh` verschoben; kaputter VS-Code-Task „TD2: Ansturm Tests“ (fehlendes `ansturm-alpha1-5`) entfernt; AGENTS.md-Repo-Landkarte um das Archiv `docs/releases/archive/` ergänzt. Keine Code- oder Asset-Änderungen.
- Veröffentlichung verifiziert (08.12.2026): `main` = `d1f2ee7` (PR #563) wurde über den Publish-Lauf `48140280223` auf `gh-pages` = `de46042` veröffentlicht; der Pages-Build liefert `game.js?v=v093-mage-tiers-20261208`, die Live-Seite lädt und rendert.
- **v0.92 & v0.93 freigegeben (08.12.2026):** Release Notes erstellt ([docs/RELEASE_v0.92.md](docs/RELEASE_v0.92.md), [docs/RELEASE_v0.93.md](docs/RELEASE_v0.93.md)), ROADMAP auf Freigegeben gesetzt. Versionskennung des Builds von `v0.90-alpha` auf `v0.93` angehoben (`meta[name="application-version"]`, Assertionen in `tests/version-menu.test.cjs`, `tests/cache-busting.test.cjs`, `tests/v4-alpha4.test.cjs` angepasst). Live-Verifikation der Kennung nach Publish in RELEASE-STATUS.md nachweisen.
- v0.93-Integration dokumentiert (08.12.2026): PR #562 als `fff0ef7` gemergt (PR-CI 19/19 grün), veröffentlichter Build verifiziert (`gh-pages` = `dd9a2cd`, Cache-Schlüssel `v093-mage-tiers-20261208`, Live-Seite lädt und rendert). RELEASE-STATUS und ROADMAP aktualisiert; formale Versionsfreigabe v0.93 bleibt offen (nach v0.92).
- v0.93-Messung (08.12.2026): Die Kaserne wird im Turm-Audit nicht mehr mit 0 DPS geführt. `tools/audit-tower-progression.cjs` misst Trefferschaden, Angriffsintervall, Truppgröße und Trefferdistanz jetzt über den echten Miliz-Kampfpfad (`DenkmalBarracks.update`); `tests/tower-progression.test.cjs` prüft dieselben Verträge für alle fünf Stufen und alle drei Statpfade in der PR-CI. Befund: Schadenspfad 8 → 11,84 je Treffer (Trupp-DPS 6,67 → 9,87), Tempopfad 1,2 s → 0,94 s (6,67 → 8,54), Reichweitenpfad 47 px → 55,4 px ohne DPS-Gewinn; Stufe V (72 px + 12 px Zielradius) endet am 82-px-Wachkorridor der Miliz. Keine Spielwerte geändert, [Messung](docs/qa/tower-progression-v093-20261208.md).
- v0.94-Vorarbeit: Boss-FX-Bestand des Vergessenen Hauptmanns aus `feature/td2-v5-boss-fx-20261125` übernommen – zehn 6-Frame-Strips (160×160, Boden-Pivot [80,152], Effekt-Strips Telegraph/Bodenwarnung mit Mittelpivot [80,80]) unter `dist/assets/bosse/`, Atlas-Vertrag `bosse-atlas-v5.json`, Manifest mit Integrationsvermerk. Neues Modul `dist/boss-fx-v5.js` zeichnet den Level-7-Boss (Kriegerdenkmal Westhofen) mit Lazy-Loading und Rückfall auf die bestehende Gegner-Rendererkette; Wiring in `dist/game.js`, Skript-Tag in `dist/index.html`, Cache-Schlüssel `v094-boss-fx-20261208` für `boss-fx-v5.js` und `game.js`, neuer Vertragstest `tests/boss-fx-v5.test.cjs` in der PR-CI. Historischer Decode-Workflow nicht übernommen; visuelle Prüfung im Spiel und Android-4-GB-Test bleiben v0.94-Aufgaben.
- v0.93-Balance: Magieturm Stufen IV/V angehoben (`lateDamage.mage` 1,58/1,72 → 1,70/1,92). Stufe IV liefert jetzt +20,2 % DPS für 55 Essenz (vorher +11,7 %), Stufe V +18,9 % für 80 (vorher +14,6 %); der Magieturm bleibt unterhalb des Bogens und behält die stärkste Verlangsamung. Verifiziert mit `tools/audit-tower-progression.cjs`, `tests/tower-progression.test.cjs`, `tools/verify-campaign-balance.cjs` (identisch zu vorher: 48 Szenarien, 40 Abschlüsse, alle Kapitel erreichen Welle 20) und `tests/heven-active-balance.test.cjs` (16/16 `levelcomplete`), [Messung](docs/qa/tower-progression-v093-20261208.md).
- v0.93-Klarstellung: Der Toast beim Kauf des Reichweitenpfads benennt jetzt „REICHWEITE · NUR ZIELFLÄCHE · STUFE n“ – der Pfad vergrößert nur die Zielfläche und erhöht keinen Schaden. Menü-Buttons bleiben unverändert kurz; Cache-Schlüssel von game.js auf `v093-mage-tiers-20261208` angehoben.
- v0.92-Doku aktualisiert (08.12.2026): Abnahmestand, ROADMAP und RELEASE-STATUS auf main `00085f4` — Stufe-1 + PR-CI (inkl. Chromium) grün, P0-Magenta-Gate via PR #560 behoben, künstlerische Freigabe entfällt gemäß AGENTS.md 4a; physisches Android und formale Freigabe offen.
- v0.92 P0-Fix: 7 Hot-Pink-Chroma-Key-Pixel in `dist/assets/hero/marcel-walk-v5b.webp` entfernt (Einschleppung durch PR #549, Gate `tests/hero-art-magenta-gate.test.py` (#330) schlägt lokal auf `main` an). Pixel per Median der sauberen Nachbarpixel ersetzt, verlustfrei neu encodiert; Cache-Buster auf `v5b-walk-20261208-r1` angehoben (canonical registry + hero-saga, Assertion in `tests/active-hero-atlas-alpha.test.py` folgt). Magenta-Gate und alle Hero-/Spiel-Tests bestanden.
- **v0.90 GO (08.12.2026):** Alle Abnahmekriterien erfüllt. GitLab-Inhaltsabgleich abgeschlossen ([Abschlussbericht](docs/v0.90-gitlab-parity-final-20261208.md), PR #555, Issue #474 geschlossen): 851 identische Paare, 43 GitLab-exklusive Dateien klassifiziert, 59 abweichende Pfade entschieden, alle 25 MRs geprüft, Kapiteltransfer (!24) über PR #484 integriert. Vollregression 06.12. bestanden, Veröffentlichter Build (v0.90-alpha) 04.12. verifiziert, erweiterte Spielabnahme und physisches 4-GB-Android 07.12. vom Eigentümer abgenommen. ROADMAP.md und RELEASE-STATUS.md auf GO gesetzt.
- v0.93-Messung: `tools/audit-tower-progression.cjs` erhebt alle 25 Turmstufen über den echten Bau- und Aufwertungspfad (Schaden, Reichweite, Intervall, DPS, Stufenkosten, Statpfade, Milizstufen, Frost-Kombo, Audistufen). `tests/tower-progression.test.cjs` prüft die Verträge in der PR-CI. Befund: Magie Stufe IV liefert +11,7 % DPS für 55 Essenz (Bogen +25,2 %, Kaserne +18,5 %), Riftlanze ist der stärkste Schadenspfad; Zahlen bewusst unverändert, [Messung](docs/qa/tower-progression-v093-20261208.md).
- v0.91 dokumentiert (docs/RELEASE_v0.91.md): Heven-Waldlichtung (Level 8) und Entwickler-Panel (Wellensprung, Boss, Essenz, Heilung, Seelenruf, isolierte Testbeute) sind vollständig in `main` integriert und per Node-/Mobile-Tests abgesichert; formale Versionsfreigabe folgt nach v0.90 laut ROADMAP.
- Balance-Diagnose: `tools/verify-campaign-balance.cjs` hält den Helden jetzt innerhalb von 320 px am Denkmal (vorher 620) und verteidigt damit, statt die Lane hinaufzukiten. Kapitel 7, Lastout `garrison`: 8/8 Seeds abgeschlossen (vorher 3/8, fünf Abbrüche in Welle 6); 72 Kapitel-Läufe: 60 statt 57 abgeschlossen, alle Kapitel erreichen Welle 20. Welle 6 auf Westhofen ist damit als Ursache ausgeschlossen, [Befund](docs/qa/westhofen-welle6-balance-20261207.md).
- Dokumente: `CHANGELOG.md` und `RELEASE-STATUS.md` begannen mit einer versehentlich eingecheckten git-lfs-Meldung; diese Zeile ist entfernt, der Inhalt bleibt unverändert.
- Der Audio-Manager versucht einen hängenden ersten mobilen AudioContext-Resume beim nächsten Nutzerkontakt erneut. Dadurch bleiben Effekte und Musik nach einer zu frühen Aktivierung nicht dauerhaft stumm.
- Heven: zusammenhängende beleuchtete Böschung, kurze rechts versetzte Stufen und Einfassung auf Höhe der Pfeilersockel; schmalere Erdpfade und seitliche Laubbäume.
- Heldenaufstiege: Die Erfahrungskurve verlangt wieder rund einen Aufstieg pro Welle (8 + 2 × (Stufe − 1) besiegte Gegner statt 18 + 16 × (Stufe − 1)). In einem Heven-Kapitel stehen damit 20 statt 5–10 Vermächtnisse zur Wahl, wie vor der Umstellung auf Erfahrungspunkte (PR #540). Jedes Angebot enthält zusätzlich mindestens ein Kernvermächtnis (Eiserner Eid, Runenmeister, Kraft des Stabes, Mauerkrone).
- Balance: Die Heven-Baseline (`tests/heven-active-balance.test.cjs`) ist für gemischte und Kasernen-Strategie bei beiden Seeds in 1× und 2× wieder `levelcomplete`; in 72 Kapitel-Läufen von `tools/verify-campaign-balance.cjs` schließen 57 statt 49 Szenarien ab; neun Läufe verbessern sich, ein Westhofen-Lauf (Seed 451, Kasernen-Lastout) endet früher als zuvor; Ursache und Grenzlast sind in [docs/qa/westhofen-welle6-balance-20261207.md](docs/qa/westhofen-welle6-balance-20261207.md) belegt. Der Test läuft jetzt in der normalen PR-CI.
- CI: Der Hohensyburg-Textfrei-Browsercheck wartet großzügiger (25 s statt 12 s) auf ausblendende Wellenbanner/Toasts; der knappe Timeout ließ den Job unter Last sporadisch scheitern.
- CI: Der Inventar-Check `TD2 inventory exit and Back QA` erhält 600 s statt 360 s Laufzeit. Gemessene Läufe dauerten 2:50 bis 6:41 min, der knappe Deckel brach den Job unter Last mit Exit 124 ab.
- Heven (Level 8): Gedenkplatz nach den Originalfotos überarbeitet – rundes Pflasterpodest und zweite Mauerlage entfernt, dafür ein kleiner schlichter Steinabsatz unter dem Denkmal, eine niedrige geschwungene Bruchstein-Einfassung auf der Grundlinie der Gedenkwand, sieben breite Stufen in die Südböschung integriert mit Gras an den Stufenkanten, schmalere ausgetretene Erdpfade und dichter Laubwald näher am Gedenkplatz. Laufwege, Bauplätze, Spawns und Balancing bleiben unverändert (levels.js unangetastet).
- Heven: Neuer QA-Workflow „heven-visual-before-after“ startet Level 8 im emulierten Android-Hochformat gegen main und den Branch und legt Vorher/Nachher-Screenshots als Artifact ab; Cache-Schlüssel von witten-heven-art.js auf heven-hang-ledge-20261207 angehoben.
- „Boss erzeugen“ im Entwicklermodus fügt einen zusätzlichen Boss hinzu. Alle geplanten Gegner der Welle erscheinen, und das Spiel läuft nach dem letzten Spawn weiter.
- Der HTML-Audio-Ersatzmodus hebt die Absenkung von Musik und Atmosphäre auf, sobald eine laufende Stimme über den Stimmenregler stummgeschaltet wird.
- Heldenfortschritt pro Lauf: Besiegte Gegner geben Erfahrung. Heldenaufstiege bieten in der Baupause drei von zwölf Vermächtnissen zur Wahl. Stufe und Erfahrung sind im Kampf sichtbar.
- RELEASE-STATUS und BRANCH-AUDIT auf Stand 04.12.2026: Kapiteltransfer-Schritte laufen in der normalen PR-CI (früherer 403-Blocker behoben, PR #529), release/v0.90-Integration abgeschlossen, veröffentlichter Build mit v0.90-alpha verifiziert; Restblocker (GitLab-Parität, manuelle Vollregression, erweiterte Spielabnahme, physisches Android) dokumentiert.
- Versionskennung: Metadaten und Ladebildschirm zeigen v0.90-alpha statt der überholten v6-alpha-Kennung; die vier betroffenen Testdateien folgen dem Fahrplan-Schema (ROADMAP v0.90 bis v1.00).
- Desktop-Steuerungshilfe: Turmwahl korrekt mit 1–5 beschrieben (zuvor „1–4 oder 6“); Taste 6 wählt nicht mehr zusätzlich die Kaserne. Cache-Schlüssel von game.js auf tower-keys-1to5-20261204 angehoben.
- Planung: Level-Intro-Videos sind laut Entscheidung des Projektinhabers vom 04.12.2026 nicht mehr geplant; das inerte Level-3-Intro-Scaffold (`CLIP_SHIPPED=false`) bleibt unangetastet.
- AGENTS.md: Regeln gelockert (Erweiterung der Freigabe vom 04.12.2026) – keine Freigaben, Bestätigungen oder Rückfragen mehr; eigenständiges Aufräumen gemergter Branches und PRs sowie begründete Schwerpunktumstellungen erlaubt; technische Grenzen (CI-Pflichtchecks, Branch-Schutz, Datenintegrität, P0/P1-Blocker) bleiben bestehen.
- Nach dem Anheben des gespeicherten Masterpegels von 0 starten Musik und Level-Atmosphäre sofort wieder.
- Heven: Die seitlichen Mauern zeigen dunkleres, unregelmäßiges Steinmauerwerk nach der Fotoansicht.
- Der Audiopuffer gibt bei Speicherknappheit fertige Effekte und ausgeblendete Musikspuren zur Bereinigung frei.
- Acht Musik- und Atmosphärenschleifen führen gehaltene Töne und Hall über das Dateiende fort.
- Heven: Die seitlichen Mauerabschnitte liegen näher am Denkmal und halten Abstand zu Laufwegen und Bauplätzen.
- Heven: Zwei seitliche Mauerabschnitte rahmen das Denkmal, angelehnt an die Fotoansicht.
- Schwerte-Westhofen (Level 7): Das freigestellte Denkmal lässt die Karte auch zwischen den Pfeilern durchscheinen.
- Heven: Die Treppe und der südliche Zugang liegen etwas rechts vom Denkmal, angelehnt an die Fotoansicht.
- Heven: Die Waldwege bleiben sichtbar, weil die zusätzliche generische Straßenzeichnung entfällt.
- Heven: Die Hochformatkamera zeigt das Denkmal während der ersten Bauphase zentraler und folgt danach wieder dem Helden.
- Heven: Eine kleinere Steinfläche am Denkmal lässt mehr Rasen um den Gedenkort sichtbar.
- Heven-Balancesimulation: Turmaufwertungen verwenden die aktuellen Kosten des Spiels.
- Musik und Atmosphäre laden nach vorübergehenden Verbindungsfehlern automatisch erneut. Beim Szenenwechsel kann die bisherige Spur weiterlaufen, bis die neue bereit ist.
- Heven: Die Luftangriffsmarkierung endet vor der Denkmalsilhouette und überlagert das Kreuz nicht mehr.
- Ender Dorfkirche: Die Eröffnung zeigt die Kirche in der ersten Bauphase. In späteren Baupausen folgt die Kamera weiter dem Helden.
- Grafikpass: illustrierte Ruhrtal-Kampagnenkarte, sechs Vermächtnis-Piktogramme, ruhige Wegränder für Kapitel 1, bessere Turmfüße, bereinigter Marcel-Porträtrand und kompakteres Hochformat-HUD.

- Riftlanze I–V: lila Kristallspitzen und lokale Grafiken für Abschuss, Geschoss, Spur, Einschlag und Kettenblitz. Schaden, Radius, Reichweite, Tempo und Audio bleiben unverändert.

- v0.92-Abnahmestand dokumentiert (docs/v092-helden-animationen-abnahmestand-20261207.md): Helden-Animationen (Lauf, Angriff, Treffer, Tod) sind in main code-seitig vorbereitet und CI-gesichert; künstlerische Freigabe, visuelle QA und Versionsfreigabe folgen der Fahrplan-Reihenfolge.

- Geräte-Abnahme 07.12.2026 auf dem physischen 4-GB-Android-Gerät bestanden für die Sprint-Linien #540–#545 (docs/qa/android-4gb-abnahme-2026-12-07.md).
- v0.90-Blockerbewertung aktualisiert: Erweiterte Spielabnahme und physisches Android vom Eigentümer am 07.12.2026 abgenommen (RELEASE-STATUS.md, Protokollverweis docs/qa/android-4gb-abnahme-2026-12-07.md); verbleibender v0.90-Restblocker ist die GitLab-Parität.

## Audio 2.0 und Turmsystem · Testerbuild vom 02.12.2026

- 25 lokale Turmgebäude mit Stufen I bis V, separaten Rangsternen, drei Spezialisierungen, eigenen Kasernenwerten und begrenztem Mehrzielschaden. Die Laufzeit nutzt den kanonischen Grafikbestand aus #490.
- Eigene Kampfklänge für Marcel und Kim, fünf Turmtypen, sechs Gegnergruppen und zwei Bossfamilien.
- 18 neu vertonte Spielereignisse, sechs Musikstücke für Menü, Bauphase, Kampf, Boss, Sieg und Niederlage sowie vier Klanglandschaften für acht Karten.
- Gespeicherter Audio-Mixer, Gestenfreigabe, priorisierte Warnungen, lokaler Sample-Cache und prozeduraler Rückfallpfad.
- [Audio-Arbeitsplan und Nachweise](docs/AUDIO-ROADMAP.md) · [Inventar](docs/AUDIO-ASSETS.csv)

## [v0.90] – noch nicht veröffentlicht

### Hinzugefügt

- Separate Kapitelsicherung im Format `denkmal-td2/chapter-flags/v1` für die sechs vorhandenen Kapitel-Flags.
- Bestätigungspflichtiger Kapitelimport über die editierbare Hauptmenü-Rüstkammer. Importierte und vorhandene Freischaltungen werden additiv zusammengeführt.
- Ablehnung beschädigter, unvollständiger, inkompatibler oder übergroßer Kapiteldateien sowie Schutz vor Quota-Fehlern und veralteten Tabs.
- Eigene Node-Regression für Kapiteltransfer und Spielstandintegrität sowie echte Chromium-Prüfung des Export-/Import-Ablaufs auf Desktop und Touch.
- `BRANCH-AUDIT.md` mit Entscheidungen für alle realen Remote-Branches und den vollständigen Bestand formal ungemergter GitHub-PRs.
- `RELEASE-STATUS.md` mit nachgewiesenen Tests, deren Grenzen und den verbleibenden v0.90-Blockern.

### Geändert

- Die Rüstkammer unterscheidet sichtbar zwischen vollständiger Loot-Sicherung und reinem Kapiteltransfer. Beute und DEV-Einstellungen bleiben vom Kapiteltransfer unberührt.
- Die neuen Persistenz-, Kapiteltransfer- und Chromium-Prüfungen sind als Testdateien enthalten und lokal bestanden. Ihre Aufnahme in `.github/workflows/test.yml` ist nur lokal vorbereitet; der Remote-Commit ist wegen fehlender `workflow`-Berechtigung (HTTP 403) blockiert. Die unveränderte PR-CI führt diese neuen Schritte nicht aus.
- Cache-Schlüssel für `levels.js` und `loot-ui.js` aktualisiert.
- Fahrplan um den abschließenden offiziellen Release v1.00 und den aktuellen v0.90-Prüfstatus präzisiert.

### Korrigiert

- Zwei veraltete Cache-Assertions in `tests/touch-build.test.cjs` an die aktuellen Schlüssel für `levels.js` und `loot-ui.js` angeglichen. Die beiden dadurch zunächst fehlgeschlagenen PR-Jobs sind auf dem reparierten Codekopf `8ff1e8f` einschließlich ihrer Chromium-/Touch-Schritte erfolgreich.

### Noch nicht abgeschlossen

- Kein Release-GO: aktuelle GitLab-Vollständigkeitsprüfung, manuelle Vollregression und Veröffentlichung des neuen Stands stehen noch aus. Die Integration der neuen Kapiteltransfer-Schritte in die entfernte CI bleibt wegen fehlender `workflow`-Berechtigung blockiert.
- Kein physischer Android-4-GB-Test, keine vollständige Alle-Level-Browserabnahme und keine Live-CDN-/Langzeitabnahme für diesen Integrationsstand.
- GitLab wurde nicht archiviert.
