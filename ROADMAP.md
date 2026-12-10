# Denkmal TD2 – Verbindlicher Release-Fahrplan v0.90 bis v1.00

Festgelegt durch den Projektinhaber am 30.11.2026, Statuspräzisierung am 01.12.2026. Diese Roadmap ist die verbindliche Planung bis zur offiziellen Veröffentlichung. Versionsziele sind verbindlich, Termine werden nicht vorgetäuscht. Sie ersetzt die unverbindliche Arbeitsfelder-Roadmap; deren Inhalt bleibt im [Archiv](docs/ROADMAP_PRE_V090.md) erhalten.

## Entwicklungsplattform

- GitHub `imbaaalanced-dot/a` ist die einzige aktive Entwicklungsplattform. Der einmalige Abgleich mit GitLab gehört zu v0.90; GitLab danach nur als historisches Archiv, ohne parallele Entwicklung oder Löschung von Altbeständen.
- Ansturm bleibt ein eigenständiges Projekt außerhalb dieses Fahrplans. Separat beauftragte Wartungsarbeiten bleiben zulässig.
- Issues, Pull Requests und CI sind die Belege für Umsetzungs- und Freigabestatus. Ein Eintrag oder Merge beweist keine Veröffentlichung.

## Versionen und Abnahmekriterien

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

## Verbindlicher Entwicklungsprozess

1. GitHub-Stand, offene PRs, aktuelle Version und Abhängigkeiten prüfen.
2. Aufgabe einem Versionsziel zuordnen und Akzeptanzkriterien definieren. Neue Ideen in den Backlog; laufende Version nicht unnötig erweitern. Sicherheits- und kritische Fehler dürfen versionsübergreifend behoben werden, mit dokumentierter Begründung.
3. Pro unabhängiger Aufgabe einen thematischen Branch und einen PR verwenden; bestehende passende PRs weiterführen. Superpowers für Plan, TDD, Debugging und Verifikation verwenden; Codex für Umsetzung; GitHub Actions für CI.
4. Betroffene Node-/Python-Regressionen, Chromium-Smoke-Test und Mobile-/Touch-Tests nach AGENTS.md ausführen; Grafikarbeiten technisch und im Spiel prüfen. Geräteabnahmen separat ausweisen. Keine Tests abschwächen, um CI grün zu bekommen.
5. Nach grünen Pflichtchecks und erfüllten Abnahmekriterien gemäß AGENTS.md integrieren. Branch-Schutz nicht umgehen.
6. Version erst nach Abschluss aller Releaseblocker als fertig markieren. Release Notes, eindeutige Versionskennung und öffentliches HTTPS-Spiel prüfen. Bei nicht erreichbarer Testumgebung Status offen lassen.
7. Nächste Version erst nach abgeschlossener Freigabe der vorherigen beginnen; begründete vorbereitende Arbeiten auf separaten Branches sind erlaubt. Keine parallelen Änderungen derselben Dateien ohne Koordination.
8. Jede Aufgabe mit PR/Commit, Testnachweisen, verbleibenden Blockern und nächstem Schritt dokumentieren.

## GO / NO-GO

GO nur bei erfüllten versionsspezifischen Kriterien, grüner Pflicht-CI, geeigneter Browser-/Mobile-Prüfung, erhaltenen Spielständen und ohne offene P0/P1-Releaseblocker. NO-GO bei fehlenden Pflichtnachweisen, kritischen Regressionen, Datenverlust, unvollständiger Integration oder nicht verifizierter Veröffentlichung. P0/P1-Releaseblocker dürfen nicht in spätere Versionen verschoben werden, um eine Freigabe zu erzwingen.

Die öffentliche Beta wird erst als v1.00 Beta veröffentlicht. Technische Git-Tags dürfen eine kompatible Form wie `v1.0.0-beta` verwenden; der sichtbare Produktname bleibt v1.00 Beta. Keine neue Release-Version aus diesem Dokumentations-PR allein erzeugen.

## Pflege

ROADMAP.md ist die zentrale verbindliche Quelle. Änderungen an der Versionsreihenfolge oder am Schwerpunkt bedürfen der ausdrücklichen Entscheidung des Projektinhabers. Status und Prüfnachweise werden im Rahmen der normalen autonomen Arbeit aktualisiert.

Siehe [AGENTS.md](AGENTS.md), [CONTRIBUTING.md](CONTRIBUTING.md), [Style-2-Qualitätsbericht](docs/STYLE2_V5_QUALITY_REVIEW_20261109.md).
