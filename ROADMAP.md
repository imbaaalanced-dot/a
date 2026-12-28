# Denkmal TD2 – Patch-Roadmap bis v1.0

## Releaseziel

Die Kampagnenreise gemeinsam prüfen. Maßgeblich für die Reihenfolge ist `DenkmalLevels.route` in [dist/levels.js](dist/levels.js): `[7, 3, 4, 5, 6, 8, 9, 11]`. Level-IDs bleiben an Kampf, Saves und Assets gebunden. Für die realen Schauplätze haben wiedererkennbare Denkmäler, belegte Umgebung und glaubwürdige räumliche Beziehungen Vorrang. Einleitung und Labyrinth bleiben spielbare Prologe außerhalb der Reise und erhalten stimmige fiktive Umgebungen. Gut Schede bleibt ein isolierter Entwicklertest. Ansturm bleibt eigenständig. Verbindliche Grafikregeln: [Grafik-Regelwerk](docs/GRAFIK-REGELWERK.md). Briefs: [Level-Briefs](docs/graphics/levels/README.md).

| Reise | Level-ID | Aktiver Schauplatz | Visuelle Abnahme |
| --- | --- | --- | --- |
| I | 7 | Kriegerdenkmal Westhofen | Denkmalfigur, Sockel, Relief und Straßenfront; dokumentierter Zustand nach Juli 2026 |
| II | 3 | Kriegerdenkmal Kirchende | Denkmal, Stufen und Straßenbezug auf der gegenüberliegenden Seite des Kirchhofs |
| III | 4 | Ender Dorfkirche und Schlafender Löwe | Kirche, Löwensockel und relative Anordnung im Kirchhof |
| IV | 5 | Hohensyburg | Heutige Denkmalsilhouette, Reiterstandbild und Terrassen |
| V | 6 | Goethestraße Herdecke | Sitzender Soldat, Pfeiler, Mauer und Parkzugänge |
| VI | 8 | Kriegerdenkmal Heven · Witten | Vier Pfeiler, Kreuz, Fronttafel, Gedenkwand, Hang und Stufen anhand der Projektreferenzen |
| VII | 9 | Harkortturm · Wetter (Ruhr) | Turmkrone, beide Seitentreppen, Wiese, Baumgürtel und Harkortsee. Praxistest für `573b1f6` bestätigt. |
| VIII | 11 | Burg Blankenstein · Hattingen | Erhaltener Torturm, Hof und Ruhrtalbezug; keine erfundene Vollburg |

Für Level 3 und 4 gilt die [dokumentierte räumliche Trennung](docs/graphics/kirchende-site-layout-20261114.md). Bei Heven bezeichnen die [Projektfotos](docs/WITTEN_HEVEN_PHOTO_REFERENCE_20261126.md) das Ehrenmal mit vier Pfeilern. Die ähnlich benannte Adlersäule an der evangelischen Kirche ist ein anderer Standort. Die Aussage im historischen Fotoprotokoll, dass Level 8 noch fehle, beschreibt seinen damaligen Stand.

## Patchfolge

### v1.08 · Grafik, UI und Release-Stand

**Patchstand 28.12.2026.** Kennung v1.08. Westhofen-Grafiküberholung, dunklere Levelböden der übrigen Reise, UI-Überholung (Cinzel/Inter, Texturen, dickere Balken) und Gut-Schede-Vorproduktion ohne spielbares Kapitel. Harkort-Finale war bereits auf `main`. Wege, Bauplätze, Kamera und Saves unverändert. Physisches Android bleibt separate Abnahme. Keine Beta- oder Finalfreigabe.

### v1.05 · UI, Portrait, Performance

**Patchstand 24.12.2026.** Spielmenü pausiert die Simulation (Kampagne, Endlos und Portal) bei lesbarem HUD; Toast-Queue mit Ablaufzeit statt Dauer-Überlagerung, Auto-Walk-Hinweis endet bei Ankunft/Bau/Abbruch; Safe Areas für Portrait und Querformat, Turm-Tooltip nur noch 6 s und oberhalb der Aktionsleiste, größere Touch-Ziele und kontraststarker ERNEUT-Button. Mindest-Renderbreite auf Touchgeräten: STANDARD 360 px Portrait / 640 px Querformat, SPARMODUS 300 px, HOCH unverändert; dafür kleinere Partikelbudgets. Keine Balance-, Level- oder Save-Änderung. Physisches Android/Portrait und echte Geräte-FPS bleiben separate Abnahme. Keine Beta- oder Finalfreigabe.

### v1.04 · Die ersten 10 Minuten

**Patchstand 24.12.2026.** Kapitel 1 (Westhofen) Wellen 1–3 ohne Auto-Wellenstart, Auto-Walk-Hybrid per Bauplatz-/Turm-Klick (Maus und Touch), Turm-Tooltip mit Rolle/Zieltyp/Werten, Lernbogen Wellen 1–3 (12/13/14 Gegner, langsamere Kadenz, weniger Druck), 3-Schritt-Tutorial für frische Profile, Anleitung offen. Spielstände, Freischaltungen und Kampagnenumfang bleiben unverändert. Physisches Android mit 4 GB RAM und Portrait-Abnahme bleiben separate Abnahmegrenzen. Keine Beta- oder Finalfreigabe.

### v1.03 · SDK-Speicher und Host-Trennung

**Patchstand 23.12.2026.** Ohne ausdrücklichen `?crazygames=1`-Testaufruf bleibt CrazyGames auf GitHub Pages, itch.io, localhost und anderen Nicht-CrazyGames-Hosts vollständig inert: Dort werden weder `localStorage` noch Skript-Ladevorgänge verändert. Beim CrazyGames Data Module haben vorhandene Remote-Werte Vorrang, auch für bisher ungelesene Schlüssel; bei verfügbarer `key`/`length`-API werden zusätzlich ausschließlich remote vorhandene Schlüssel wiederhergestellt. Playgama übernimmt Remote-Werte ebenfalls für ungelesene lokale Schlüssel. CrazyGames-, GameMonetize- und Playgama-Tests laufen in der Pflicht-CI. Gameplay, Balancing, Kampagnenumfang und gespeicherte Schlüssel bleiben unverändert. Physisches Android mit 4 GB RAM sowie RAM-Spitzen und Langzeitverhalten bleiben separate Abnahmegrenzen. Keine Beta- oder Finalfreigabe.

### v1.02 · Stabilität und verlässliche Releases

**Releasekandidat in Vorbereitung.** Baut auf v1.01 und #671 auf. Umfang: eigene Versionskennung, zuverlässiger Kaltstart und Erhalt von Spielständen, Freischaltungen und Kampagnenwerten. Keine neuen Spielsysteme, SDKs oder Werbung. Pflicht-CI sowie Desktop-/Touch-Prüfung sind Voraussetzung; physisches Android mit 4 GB RAM, RAM-Spitzen und Langzeitverhalten bleiben separate Abnahmegrenzen. Keine Beta- oder Finalfreigabe.


### v1.00 · Elementtürme in der Kampagne

**[Kampagne mit acht Türmen spielen](https://imbaaalanced-dot.github.io/a/)**. Frost, Blitz und Gift sind standardmäßig verfügbar. Die Tasten 6, 7 und 8 wählen sie am Desktop aus. Auf dem Touchscreen öffnet ein Tipp auf den Bauplatz die Auswahl. Der bisherige [Kampagnenlink](https://imbaaalanced-dot.github.io/a/?elemente=kampagne) bleibt gültig. Beide verwenden denselben Spielstand. Der [Rückfalllink mit fünf Türmen](https://imbaaalanced-dot.github.io/a/?elemente=0) behält den regulären Fortschritt. Endlosmodus und Ansturm bleiben unverändert.

**Android-Abnahme bestanden.** Der Projektinhaber bestätigte zuerst die Grafikserie 2 und den Balancetest mit 14 Grundschaden für Frost, 24 für Blitz und 10 für Gift. Beim anschließenden Gerätetest über den Kampagnenlink blieben Fortschritt und Beute nach dem Neuladen erhalten. Danach gab er die acht Türme für den Standardstart frei. Die [Frostdauer](docs/qa/elementtuerme-spaetwellen.md#wie-viel-bringt-das-einfrieren) bleibt unverändert.

[Vergleich von Kosten und Wirkung](docs/qa/elementtuerme-wirkung.md) mit allen 20 Bauplätzen der Einleitung und separaten Tests für Gruppen, Bosse und Flugziele. [Spätere Wellen und Turmkombinationen](docs/qa/elementtuerme-spaetwellen.md) mit 864 Einzelläufen und [144 zusätzlichen Läufen mit Frost, Riftlanze und Magie](docs/qa/elementtuerme-spaetwellen.md#frost-mit-riftlanze-und-magie). [Balancetest spielen](https://imbaaalanced-dot.github.io/a/?elemente=2&balance=1) oder [mit bisherigen Werten vergleichen](https://imbaaalanced-dot.github.io/a/?elemente=2). Beide Links verwenden dieselben Grafiken. Im Balancetest steigt der Grundschaden von Frost von 10 auf 14 und von Gift von 7 auf 10. Blitz bleibt bei 24. Die stärkere Giftdosis erhöht auch den Folgeschaden. Der Test speichert weder Kampagnenfortschritt noch Beute.

[Spieltest öffnen](https://imbaaalanced-dot.github.io/a/?elemente=1) und die Kampagne starten. Dieser Testlauf speichert weder Fortschritt noch Beute. Level bearbeitet der Projektinhaber separat. Die beiden weiteren Turmideen bleiben zurückgestellt.

| Turm | Taste | Essenz | Wirkung von Stufe I bis V |
| --- | --- | --- | --- |
| Frostturm | 6 | 40 | Hält ein Bodenziel 0,35 bis 0,75 s an. Bosse erhalten ein Viertel der Dauer. Pro Ziel frühestens nach 2,5 s erneut. |
| Blitzturm | 7 | 60 | Springt 2 bis 6 Mal zum nächsten ungetroffenen Ziel in Reichweite, auch in der Luft. Pro Sprung bleiben 70 % des vorigen Grundschadens. |
| Giftturm | 8 | 45 | Vergiftet Bodenziele im Umkreis für 3 bis 5 Schadensimpulse im Abstand von 0,5 s. Erneute Treffer stapeln das Gift nicht. |

Beide Grafikserien zeigen den Eisdrachen ab Stufe I. Die Auswahl der Grafikserie betrifft Blitz und Gift. Die folgenden Bilder dokumentieren die ursprüngliche erste Serie mit Eiskristallen.

Die drei Turmklassen verwenden 15 eigene WebPs mit dem V5-Fußpunkt. [Grafikvergleich bei 64 px](docs/qa/v100-turmgrafiken/64.png) · [128 px](docs/qa/v100-turmgrafiken/128.png) · [256 px](docs/qa/v100-turmgrafiken/256.png) · [Touch Stufe I](docs/qa/v100-turmgrafiken/mobile1.png) · [Stufe V](docs/qa/v100-turmgrafiken/mobile5.png) · [Welle 1](docs/qa/v100-turmgrafiken/mobile-welle.png) · [Desktop](docs/qa/v100-turmgrafiken/desktop-welle.png) · [Prüfbericht](docs/qa/v100-turmgrafiken/README.md)

[Zweite Grafikserie ausprobieren](https://imbaaalanced-dot.github.io/a/?elemente=2) · [Vergleich und Ingame-Aufnahmen](docs/qa/v100-turmgrafiken-v2/README.md). Eisdrache, Blitzring und Giftbrunnen verwenden dieselben Spielwerte wie Serie 1.

Für die Aufnahmen in der Einleitung wurden Testessenz und Bauzeit erhöht. Der Projektinhaber bestätigt die physische Android-Prüfung für die erste Grafikserie von Frost-, Blitz- und Giftturm sowie die Bauplatzauswahl als bestanden.

### Bisherige Freigaben und Releaseziele

**v0.99 abgeschlossen · 16.12.2026.** Der Projektinhaber bestätigt die Android-Nachprüfung für Kirchende Welle 4 und Westhofen Welle 2 nach der AUTO-Korrektur. [Prüfbericht für alle neun Level und Rückfallstand](docs/qa/v099/README.md). Die Planung des größeren v1.00-Patches und die öffentliche Beta folgen gesondert.

Stand 14.12.2026 · Die Geräteprüfungen für `9d6cff7` und `81fd1bc` sind bestätigt. Der [Dateiabgleich und die Bauplatzprüfung für Level 4](docs/qa/v096-kirchhof-20261213.md) wurden durch einen [Fotovergleich aller sechs Orte](docs/qa/v096-orte/README.md) auf `7f76199` ergänzt. Nach der positiven Rückmeldung zu den Denkmälern folgt der [Vergleich der Böden und Umgebungen für Level 3–8](docs/qa/v098-boeden/README.md). Die Gerätebestätigung für `81fd1bc` bezieht sich auf den Stand vor diesem Folgepatch.

| Version | Umfang und Abnahme |
| --- | --- |
| v0.96 | Grafik-Auslieferung stabilisieren und die Referenzprüfung der sechs realen Orte beginnen. Den neuesten Pages-Stand mit dem vorgesehenen Build vergleichen. Die bereits integrierte [Chromium-Bildmessung](https://github.com/imbaaalanced-dot/a/pull/593) als Ausgangspunkt nutzen. |
| v0.97 | Einleitung und Labyrinth visuell abschließen. Kirchende und Dorfkirche/Löwe mit separaten Referenzsätzen überarbeiten. Hochformat, Touch und große Wellen auf einem physischen Android-Gerät mit 4 GB RAM prüfen. |
| v0.98 | Hohensyburg, Goethestraße, Westhofen und Heven visuell abschließen. Alle acht Kapitel einschließlich Bosswellen, Wiederaufnahme und Freischaltungen prüfen. Reguläre Kampagne maximal 2×. |
| v0.99 | Alle neun integrierten Level als Release-Kandidat gemeinsam prüfen. Die 160 Wellen der ersten acht Kapitel sowie Übergang, vier Wellen und Endlosfortsetzung von Kapitel IX separat berücksichtigen. Bildvergleich, Kampagnenregression und Rückfall auf einen funktionierenden Build belegen. Offene Releaseblocker beheben. |
| v1.0 Beta | Öffentliche Beta nach Freigabe durch Malle. Eindeutige Versionskennung und ausgelieferten HTTPS-Build prüfen. Rückmeldungen am betroffenen Level dokumentieren. |
| v1.0 | Finale Freigabe durch Malle nach erfolgreicher Beta, grüner Pflicht-CI, behobenen Releaseblockern und Prüfung des final ausgelieferten HTTPS-Builds. |

Pro realem Level zuerst vorhandene Fotos und den aktuellen Spielstand vergleichen. Belegte Geometrie, Materialien und Lagebeziehungen festhalten. Fehlende Schlüsselfotos gezielt mit Motiv und Blickrichtung anfragen. Neue Grafiken gegen Referenz und Hochformat-Spielansicht prüfen. Laufwege, Kollisionen und Bauplätze bei räumlichen Änderungen zusätzlich testen. Abweichungen für das Gameplay im jeweiligen PR festhalten.

## Bisheriger Release-Fahrplan und Nachweise

Der folgende Abschnitt dokumentiert die frühere Planung und ihre Abnahmen. Für kommende Patches gilt die Patchfolge oben.

### Denkmal TD2 – Verbindlicher Release-Fahrplan v0.90 bis v1.00

Festgelegt durch den Projektinhaber am 30.11.2026, Statuspräzisierung am 01.12.2026. Diese Roadmap ist die verbindliche Planung bis zur offiziellen Veröffentlichung. Versionsziele sind verbindlich, Termine werden nicht vorgetäuscht. Sie ersetzt die unverbindliche Arbeitsfelder-Roadmap; deren Inhalt bleibt im [Archiv](docs/ROADMAP_PRE_V090.md) erhalten.

#### Entwicklungsplattform

- GitHub `imbaaalanced-dot/a` ist die einzige aktive Entwicklungsplattform. Der einmalige Abgleich mit GitLab gehört zu v0.90; GitLab danach nur als historisches Archiv, ohne parallele Entwicklung oder Löschung von Altbeständen.
- Ansturm bleibt ein eigenständiges Projekt außerhalb dieses Fahrplans. Separat beauftragte Wartungsarbeiten bleiben zulässig.
- Issues, Pull Requests und CI sind die Belege für Umsetzungs- und Freigabestatus. Ein Eintrag oder Merge beweist keine Veröffentlichung.

#### Versionen und Abnahmekriterien

| Version | Verbindlicher Schwerpunkt | Abnahmekriterien | Planungsstatus |
| --- | --- | --- | --- |
| v0.90 | Konsolidierung GitHub/GitLab | Quellstände, offene Patches und Assets vergleichen; verlustfrei integrieren oder Abweichungen dokumentieren; GitHub als einzige aktive Quelle festlegen; CI und veröffentlichten Build verifizieren. | **GO (08.12.2026):** GitLab-Inhaltsabgleich abgeschlossen ([Abschlussbericht](docs/v0.90-gitlab-parity-final-20261208.md)), Kapiteltransfer integriert, Vollregression 06.12. bestanden, Veröffentlichung 04.12. verifiziert, Spielabnahme und physisches Android 07.12. abgenommen |
| v0.91 | Leveldesign und Entwicklermodus | Heven/Level 8, Kartenreferenzen, Laufwege, Bauplätze, Kollisionen und Touch prüfen. Developer-Panel mit Wellenauswahl, Boss, Ressourcen, Heilung, Seelenruf und optionalen isolierten Itemdrops; keine Änderung normaler Spielstände. | Leveldesign (Heven/Level 8) und Entwickler-Panel in `main` integriert und getestet ([docs/RELEASE_v0.91.md](docs/RELEASE_v0.91.md)); formale Versionsfreigabe erst nach v0.90 |
| v0.92 | Helden und Animationen | Marcel mit Zauberstab, Kim mit Bogen; Lauf-, Angriffs- und Trefferanimationen, Perspektive, Alpha, Pivots, Ausrüstung und Runtime-Ladepfade abnehmen. | **Vorbereitet in `main`, QA 08.12.2026 grün** – Abnahmestand: [docs/v092-helden-animationen-abnahmestand-20261207.md](docs/v092-helden-animationen-abnahmestand-20261207.md); Stufe 1 + PR-CI inkl. Chromium-Jobs bestanden, P0-Magenta-Gate via PR #560 behoben; physisches Android und formale Versionsfreigabe bleiben offen |
| v0.93 | Türme und Gameplay-Balance | Fünf aktive Türme (Bogen, Kanone, Magie/Frost, Riftlanze, Kaserne) mit je fünf Stufen (25 Ausbaustufen); individuelle Schadens-, Reichweiten- und Tempoupgrades, Turm-Sounds, Kosten, Reichweite, Schaden, Angriffstempo, Spezialeffekte, Frost-Kombos und Ressourcenökonomie mit reproduzierbaren Simulationen prüfen. | **In Arbeit** – Messung aller 25 Stufen ([Audit](docs/qa/tower-progression-v093-20261208.md), PR-CI-Test), Magie-Stufen IV/V angehoben und über Kampagnen-/Heven-Simulation verifiziert, Reichweitenpfad im Toast klar benannt, Kaserne inklusive Statpfaden über den echten Miliz-Kampfpfad gemessen; formale Versionsfreigabe bleibt offen |
| v0.94 | Gegner und Bosskämpfe | Gegnerarten, Animationen, Laufwege, Angriffe, Bossphasen, Trefferfeedback und reguläre Drop-Logik regressionsprüfen. | In Arbeit – Vorbereitung läuft (08.12.2026): Boss-FX-Bestand des Vergessenen Hauptmanns aus `feature/td2-v5-boss-fx-20261125` als v0.94-Vorarbeit übernommen – Runtime-Strips, Atlas-Vertrag, Modul `dist/boss-fx-v5.js` mit Lazy-Load und Rückfallkette, Wiring für Westhofen Level 7; historischer Decode-Workflow bewusst nicht übernommen. Konsolidierte Regression `tests/enemy-boss-regression-v094.test.cjs` über alle 8 Kapitel bestanden (09.12.2026): 14 Gegnertypen mit gültigen Werten und verdrahtetem Artset, Bossphasen I–III und Boss-FX-Vertrag, Trefferfeedback für alle Typen, deterministische Drops ohne Duplikate, gültige Laufwege aller 160 Kampagnenwellen – keine Regressionen gefunden, keine Code-Änderungen; Stufe 1 + Mobile lokal grün, [Abnahmestand](docs/qa/v094-gegner-bosse-regression-20261209.md). Abgeschlossen (09.12.2026): PR-CI von #576 9/9 grün inkl. Chromium (Stufe 2) und Mobile (Stufe 3), Veröffentlichung verifiziert (`gh-pages` = `0df453a`, Kennung v0.94, Live-Seite rendert); Spielabnahme und physisches Android 4 GB vom Projektinhaber am 09.12.2026 als erfolgreich gemeldet (Stufe 4, keine Messwerte behauptet). Formale Versionsfreigabe folgt separat |
| v0.95 | Hauptmenü und Benutzeroberfläche | Hauptmenü, Ladebildschirm, HUD, Inventar und Touch im Hochformat konsistent und verständlich; echte Gameplay-Screenshots und README aktualisieren. | **Freigegeben (10.12.2026):** formale Freigabe via PR #583 (Versionskennung v0.95, Release Notes `docs/RELEASE_v0.95.md`, Doku-Status), Live-Verifikation der Kennung via PR #584, Asset-Gate für die v095-gen-WebP via PR #585. Vorheriger Stand (09.12.2026): v0.95-Menügrafiken mit Fallback verdrahtet (PR #578, `main` = `73c5842`); konsolidierte UI-Regression `tests/ui-menu-regression-v095.test.cjs` bestanden, stale Cache-Key-Assertion in `touch-build.test.cjs` korrigiert, PR-CI grün, [Abnahmestand](docs/qa/v095-ui-regression-20261209.md). Offen: Auslieferung der echten v095-WebP durch den Inhaber (danach greift das Asset-Gate) + anschließendes physisches Android |
| v0.96 | Grafikoptimierung und Cloudinary | Asset-Manifest, CDN, WebP, Duplikate, Transparenz, Atlanten, Lazy Loading, Cache, lokale Fallbacks und Offlineverhalten prüfen; Originale erhalten; Vorher/Nachher messen. | **In Arbeit (10.12.2026):** erstes Regression-Paket `tests/asset-cdn-regression-v096.test.cjs` bestanden (587 Assets ohne Duplikate, CDN opt-in mit lokalen Fallbacks, Cache-Keys, Lazy-Load-Verträge, Manifeste; keine Regressionen, `originals/` unangetastet), [Abnahmestand](docs/qa/v096-asset-cdn-regression-20261210.md). Gegner-Art V5 (PR #587, `main` = `71513af`): sieben neue Strip-Typen in `dist/enemy-art-v5.js`, rein kosmetisch, Publish verifiziert (`gh-pages` = `00f354d`, Kennung v0.95); Cache-Key-Folgefix `enemy-art-v5.js` in PR #588. Offen: Vorher/Nachher-Messungen, physisches Android, Live-Verifikation der V5-Gegnergrafik auf dem Gerät (1x/3x, 4-GB-Test) |
| v0.97 | Android-Performance | FPS/Framezeiten, JS-Heap soweit verfügbar, Ladezeiten, Touch und Langzeit-/Stressszenarien prüfen. Physisches Android-Gerät mit 4 GB RAM als ausdrückliches Prüfziel; keine Geräteabnahme ohne Messung behaupten. | Geplant |
| v0.98 | Kampagne und Spielfortschritt | Acht Kapitel mit je 20 Wellen; Schwierigkeitskurve, Bosswellen, 1×/2×-Tempo, Freischaltungen, Spielstände und Migration regressionsprüfen. | Geplant |
| v0.99 | Fehlerbehebung und Qualitätssicherung | Release Candidate: keine offenen P0/P1-Releaseblocker, vollständige relevante Regressionen, Browser-/Mobile-QA, Dokumentation und Rückfallplan; bekannte Restfehler offen dokumentieren. | Geplant |
| v1.00 Beta | Öffentliche Beta | Vorgängerversionen abgenommen, CI grün, veröffentlichter HTTPS-Build verifiziert, Release Notes und nachvollziehbare Versionskennung; bei Blockern NO-GO. | Geplant |
| v1.00 | Offizielle Veröffentlichung | Öffentliche Beta abgenommen, keine offenen P0/P1-Releaseblocker, vollständige relevante Regressionen bestanden, Release Notes und finaler HTTPS-Build verifiziert. | Geplant |

Status ist eine Bestandsaufnahme zur Festlegung, keine Behauptung über bestandene Tests. Aktuelle PRs, CI und Release-Tags bei jedem Arbeitsbeginn verifizieren. Bereits integrierte Änderungen werden nicht erneut implementiert.

Die Zuordnung und Prüfung der Audioarbeiten von v0.92 bis v0.99 steht im [Audio-Arbeitsplan](docs/AUDIO-ROADMAP.md).

Der Projektinhaber hat am 02.12.2026 die vorgezogene Übernahme von Audio 2.0 und der dazugehörigen Turmänderungen in den öffentlichen Testerbuild auf `main` freigegeben. Der Testerbuild dokumentiert diese Ausnahme. Die formalen Versionsabschlüsse und ihre übrigen Abnahmekriterien bleiben in der Tabelle geführt.

Level-Intro-Videos sind laut Entscheidung des Projektinhabers vom 04.12.2026 nicht mehr geplant. Das bestehende inerte Intro-Scaffold für Level 3 (`CLIP_SHIPPED=false`) bleibt davon unangetastet.

#### Verbindlicher Entwicklungsprozess

1. GitHub-Stand, offene PRs, aktuelle Version und Abhängigkeiten prüfen.
2. Aufgabe einem Versionsziel zuordnen und Akzeptanzkriterien definieren. Neue Ideen in den Backlog; laufende Version nicht unnötig erweitern. Sicherheits- und kritische Fehler dürfen versionsübergreifend behoben werden, mit dokumentierter Begründung.
3. Pro unabhängiger Aufgabe einen thematischen Branch und einen PR verwenden; bestehende passende PRs weiterführen. Superpowers für Plan, TDD, Debugging und Verifikation verwenden; Codex für Umsetzung; GitHub Actions für CI.
4. Betroffene Node-/Python-Regressionen, Chromium-Smoke-Test und Mobile-/Touch-Tests nach AGENTS.md ausführen; Grafikarbeiten technisch und im Spiel prüfen. Geräteabnahmen separat ausweisen. Keine Tests abschwächen, um CI grün zu bekommen.
5. Nach grünen Pflichtchecks und erfüllten Abnahmekriterien gemäß AGENTS.md integrieren. Branch-Schutz nicht umgehen.
6. Version erst nach Abschluss aller Releaseblocker als fertig markieren. Release Notes, eindeutige Versionskennung und öffentliches HTTPS-Spiel prüfen. Bei nicht erreichbarer Testumgebung Status offen lassen.
7. Nächste Version erst nach abgeschlossener Freigabe der vorherigen beginnen; begründete vorbereitende Arbeiten auf separaten Branches sind erlaubt. Keine parallelen Änderungen derselben Dateien ohne Koordination.
8. Jede Aufgabe mit PR/Commit, Testnachweisen, verbleibenden Blockern und nächstem Schritt dokumentieren.

#### GO / NO-GO

GO nur bei erfüllten versionsspezifischen Kriterien, grüner Pflicht-CI, geeigneter Browser-/Mobile-Prüfung, erhaltenen Spielständen und ohne offene P0/P1-Releaseblocker. NO-GO bei fehlenden Pflichtnachweisen, kritischen Regressionen, Datenverlust, unvollständiger Integration oder nicht verifizierter Veröffentlichung. P0/P1-Releaseblocker dürfen nicht in spätere Versionen verschoben werden, um eine Freigabe zu erzwingen.

Die öffentliche Beta wird erst als v1.00 Beta veröffentlicht. Technische Git-Tags dürfen eine kompatible Form wie `v1.0.0-beta` verwenden; der sichtbare Produktname bleibt v1.00 Beta. Keine neue Release-Version aus diesem Dokumentations-PR allein erzeugen.

#### Pflege

ROADMAP.md ist die zentrale verbindliche Quelle. Änderungen an der Versionsreihenfolge oder am Schwerpunkt bedürfen der ausdrücklichen Entscheidung des Projektinhabers. Status und Prüfnachweise werden im Rahmen der normalen autonomen Arbeit aktualisiert.

Siehe [AGENTS.md](AGENTS.md), [CONTRIBUTING.md](CONTRIBUTING.md), [Grafik-Regelwerk](docs/GRAFIK-REGELWERK.md).
