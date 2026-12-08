# Denkmal TD2 – Branch- und Patch-Audit

- **Stand:** 01.12.2026
- **Aktive Quelle:** `imbaaalanced-dot/a`
- **Geprüfte Basis:** `main` = `3a7b3ffc17353b255363233fd45f759de2679cfe`
- **Integrationsbranch:** `release/v0.90`

## Entscheidungsregeln

Geprüft wurden Commit-Abstammung, Ahead-/Behind-Stand, Patch-Äquivalenz, geänderte Dateien, PR-Zustände und aktuelle Dateiinhalte. Ein geschlossener, formal ungemergter PR ist nicht automatisch ein Fehlbestand: Der Kopf kann trotzdem Vorfahre von `main` sein oder ein späterer PR kann denselben Patch beziehungsweise dessen Ersatz integriert haben. Historische CI-Ergebnisse werden nicht als aktuelle Testergebnisse übernommen.

Kategorien: **Merge erforderlich**, **Cherry-Pick erforderlich**, **Reparatur erforderlich**, **Bereits integriert**, **Für spätere Version vorgesehen**, **Veraltet oder redundant**. Kein Force-Push, keine Branch-Löschung und keine erneute Integration eines bereits vorhandenen Patches.

## Reale Remote-Branches

| Branch | Kopf | Kategorie | Entscheidung |
| --- | --- | --- | --- |
| `main` | `3a7b3ffc` | Bereits integriert | Geschützter Hauptbranch und Ausgangsbasis; keine direkte Arbeit. |
| `release/v0.90` | Basis `3a7b3ffc` | Merge erforderlich | Neu angelegt. Kapiteltransfer, Audit und Release-Nachweise über PR integrieren; v0.90 dadurch noch nicht freigeben. |
| `fix/td2-v095-preview-verification-20261130` | `1f574f3e` | Für spätere Version vorgesehen | Offener Draft-PR #483 zur isolierten v0.95-Menüvorschau. Vier QA-/Workflow-Dateien, keine Überschneidung mit dem Kapiteltransfer; nicht vorzeitig in v0.90 integrieren. |
| `gh-pages` | `8daee9e2` | Bereits integriert | Deployment-Branch, zeigt auf den geprüften `main`-Stand. Nicht in Quellcode mergen. |
| `graphics/level8-visual-polish` | `e9087e8e` | Bereits integriert | 0 Commits ahead; vollständiger Vorfahre von `main`. |
| `feature/td2-touch-build-main-20261106` | `caff7537` | Bereits integriert | Touch-/Rüstkammeränderungen durch PR #115 übernommen; nicht erneut mergen. |
| `integrate/beta-duo-menu-main-20261116` | `986630ba` | Bereits integriert | Duo-Heldenmenü durch spätere Integration, insbesondere PR #339, ersetzt. |
| `fix/ci-deploy-pages-v5-main-20261117` | `20b4a2b7` | Bereits integriert | Beide betroffenen Workflows verwenden bereits `actions/deploy-pages@v5`. |
| `fix/ground-v3-cold-start-poll-current-main-20261117` | `b460b9df` | Bereits integriert | Intervall-Polling ist patchäquivalent im aktuellen Cold-Start-Test vorhanden. |
| `feature/v0.91-heven-forest-clearing-20261130` | `a128eab0` | Bereits integriert | Restcommit ist patchäquivalent; PR #467 wurde gemergt, der doppelte Draft #475 nicht. |
| `vibe/laufanimationen-fertigstellen-v2-6d4b8e` | `d9cbbe52` | Bereits integriert | Walk-Sheets durch PR #449 integriert. |
| `feature/td2-v5-boss-fx-20261125` | `903880e3` | Übernahme als v0.94-Vorarbeit umgesetzt (08.12.2026) | Runtime-Strips (`hauptmann_*_6f.webp`), Atlas `bosse-atlas-v5.json` und Manifest wurden übernommen und über das Modul `dist/boss-fx-v5.js` (Lazy-Load, Rückfall auf die bestehende Gegner-Rendererkette) für Westhofen Level 7 angebunden; der historische Decode-Workflow wurde bewusst nicht übernommen. Visuelle Prüfung im laufenden Spiel und Android-4-GB-Test bleiben v0.94-Aufgaben. |
| `archive/gh-pages-before-compact-release-20261106` | `f2fe03c8` | Veraltet oder redundant | Historischer Deployment-Snapshot; als Archiv erhalten, nicht mergen. |
| `archive/gh-pages-before-size-fix-20261106` | `fe95b917` | Veraltet oder redundant | Historischer Deployment-Snapshot; als Archiv erhalten, nicht mergen. |
| `fix/gh-pages-compact-gallery-20261106` | `40d7c68a` | Veraltet oder redundant | Historischer Pages-Snapshot; kein Quellcode-Merge. |

Aktuell ist kein alter Branch mit **Cherry-Pick erforderlich** oder **Reparatur erforderlich** für v0.90 offen. Der Boss-FX-Bestand ist bewusst nicht vorzeitig integriert. Eine spätere Übernahme kann einzelne Commits oder nur deren Runtime-Assets umfassen; der historische Decode-Workflow wird nicht ungeprüft mitübernommen.

## GitHub-Pull-Requests

Erstinventar auf der oben genannten Basis: **457 PRs**, davon **365 gemergt**, **92 geschlossen und formal ungemergt**, **0 offen**. Alle 457 PR-Kopfreferenzen wurden lokal erfasst. Bei der erneuten Kontrolle unmittelbar vor der Integration wurde zusätzlich der offene Draft-PR **#483** festgestellt; er gehört zur getrennten v0.95-QA-Vorarbeit und wird nicht in v0.90 übernommen. Die historischen 457 geschlossenen PRs bleiben nachfolgend vollständig eingeordnet.

Von den 92 formal ungemergten PRs sind die Köpfe der folgenden **20 bereits Vorfahren von `main`** und damit abstammungsintegriert: #62, #34, #33, #50, #52, #49, #38, #107, #41, #40, #39, #44, #43, #36, #35, #37, #42, #32, #53 und #51. Keine erneute Integration.

Die übrigen **72 Köpfe** sind keine Vorfahren von `main`. Ihre fachliche Integrationsentscheidung ist nachfolgend vollständig gruppiert. „Bereits integriert“ umfasst dabei ausdrücklich auch einen nachweisbar später gemergten Rebase oder Ersatz-PR; es bedeutet nicht, dass der alte Merge-Button erneut verwendet werden soll.

### Bereits integriert oder durch spätere Arbeit ersetzt – 42 PRs

| PRs | Entscheidung und aktueller Bezug |
| --- | --- |
| #475 | Heven-Waldlichtung: Restpatch bereits durch #467 integriert. |
| #448 | Walk-Sheet-Korrektur durch #449 integriert. |
| #84, #113 | Touch-Bau und Rüstkammer durch #115 auf aktuellem Hauptbranch übernommen. |
| #334, #337 | Duo-Menü durch #339/#344 ersetzt; alter Rebase nicht erneut mergen. |
| #331, #338 | Inventar-Schließen und Kasernen-Sterne durch #336/#345/#348 übernommen. |
| #349 | Menü-Cache-Reparatur durch #346 ersetzt. |
| #350, #352 | Cold-Start-Timeout/Polling durch #351 und den aktuellen patchäquivalenten Stand abgedeckt. |
| #340, #343 | `deploy-pages@v5` ist bereits in den Zielworkflows vorhanden. |
| #87 | Simulationsentlastung durch #114 auf aktuellem Hauptbranch übertragen. |
| #90, #91, #92, #94, #95, #97, #99, #101, #102 | Performance-Teilpatche durch den konsolidierten PR #116 und aktuelle Regressionen ersetzt. |
| #58 | Save-/Portal-Integrität im gemeinsamen Testbuild #60 aufgenommen; aktuelle Persistenz bleibt maßgeblich. |
| #146 | Developer-Modus-Wiederherstellung durch #166 ersetzt; aktuelle Spieltests prüfen Neuladen. |
| #418 | Kirchende-Pin-Reparatur durch #419 ersetzt. |
| #320, #321 | Browser-QA-Reparaturen durch #323/#325/#335 und aktuelle Browserwerkzeuge ersetzt. |
| #119 | Unvollständige 20-Wellen-CI nicht erneut einspielen; #120 und spätere Kampagnen-/CI-Arbeit bilden die aktuelle Basis. |
| #262, #289 | Menüfluss durch den Neuaufbau #300 ersetzt; #300 ersetzt ausdrücklich #289. |
| #149 | Helden-/Turm-Overlap durch die einheitliche Renderer-Arbeit #150 ersetzt. |
| #23 | Früher Android-/Touch-Polish durch spätere Touch-, Render- und Mobile-Arbeit ersetzt. |
| #71 | Suche, Heldenansicht und Schmiede-/Recycling-Abläufe existieren in der späteren Rüstkammer; alte Dateien nicht zurückkopieren. |
| #277, #279, #282 | Grabsteine und Baumkronen durch #283 beziehungsweise #296 integriert; kombinierter Altstand nicht erneut mergen. |
| #24, #73 | Kampagnen-/Endlosmenü und Galerie durch #25/#29/#108 sowie neuere Navigation ersetzt. |
| #246 | Hohensyburg-Branding-/Fallback-Problem durch #249/#258 behoben. |
| #88 | Westhofen-Asset-Lifecycle durch spätere Lifecycle-Arbeit, insbesondere #203, und aktuelle Tests abgedeckt. |
| #291 | Marcel-Zauberstab-Kandidaten durch #299/#304 ersetzt; alte Kandidaten nicht reaktivieren. |

### Für spätere Version vorgesehen – 4 PRs

| PRs | Kategorie | Entscheidung |
| --- | --- | --- |
| #156, #157, #159, #160 | Für spätere Version vorgesehen | Major-Updates für `configure-pages`, `upload-pages-artifact`, `setup-node` und `checkout` nicht ungetestet in v0.90 mischen. Für die spätestens v0.99 gehörende CI-/Release-Härtung separat auf dann aktuellem Stand prüfen. Die bereits integrierte `deploy-pages`-Aktualisierung ist davon nicht betroffen. |

### Veraltet, redundant oder außerhalb des aktuellen Umfangs – 26 PRs

| PRs | Entscheidung |
| --- | --- |
| #15 | Optionaler AI-Client/Worker gehört nicht zum konsolidierten TD2-Spielumfang; keine v0.90-Integration. Historie bleibt erhalten. |
| #59 | Alter Ansturm-Grafikpatch nicht in TD2 übernehmen; Ansturm ist getrennt und die alte Laufzeit wurde später entfernt. |
| #69, #332 | Historische V4.1-/Beta-Pläne sind durch aktuelle Projektregeln, Roadmap und Release-Gates überholt. |
| #70 | Breiter V4.2-Altstand mit Menü, Migration, Ansturm und Klang; spätere Einzelintegrationen machen einen Merge redundant und riskant. |
| #74, #75, #76, #77, #78, #79, #86, #89, #93, #232, #253, #295, #311, #317 | Alte Westhofen-Prototypen, QA-Trigger und Review-Kandidaten; spätere Runtime-Integrationen und die V4-Neuerstellung #434 ersetzen diese Stände. Keine alten Assets oder Preview-Workflows zurückholen. |
| #81, #83 | Filter-Bake-/Benchmark-PoCs, #81 ausdrücklich „nicht mergen“. Keine Produktionsintegration; historische Messwerte sind keine aktuelle Android-Abnahme. |
| #98, #100 | Historische Performance-Preview-Deployments; keine Quellcode-Merges und keine aktuelle Veröffentlichungsnachweise. |
| #104 | Historische Westhofen-Stillstandsdiagnose; für v0.97 neue Messungen statt Übernahme des alten Diagnosestands. |
| #148 | Reine, inzwischen überholte `update()`-Strukturänderung ohne v0.90-Beitrag; bei späterem Bedarf neu und regressionsgesichert planen. |
| #357 | Externes Skill-Tooling ist keine TD2-Laufzeitfunktion und nicht Bestandteil der Konsolidierung. |

Damit ist für jeden der 72 nicht abstammungsintegrierten Alt-PRs eine Integrationsentscheidung dokumentiert. Die Gruppierung ersetzt keine erneute historische CI-Ausführung; aktuelle Nachweise stehen in `RELEASE-STATUS.md`.

## GitLab-Abgleich

Der Inhaltsabgleich ist am 08.12.2026 abgeschlossen: [docs/v0.90-gitlab-parity-final-20261208.md](docs/v0.90-gitlab-parity-final-20261208.md). Konsolidiert die Audits aus `docs/v0.90-gitlab-consolidation-20261130.md` (PR #476) und `docs/v0.90-gitlab-branch-followup-20261201.md` (PR #485). Alle 43 GitLab-exklusiven Dateien klassifiziert, alle 59 abweichenden Pfade entschieden, alle 25 MRs geprüft; der fehlende Kapiteltransfer aus !24 wurde über PR #484 auf der aktuellen GitHub-Architektur nachgezogen. GitLab bleibt unverändert als historisches Archiv. **GitLab nicht archivieren; v0.90-GO bleibt der formalen Freigabe vorbehalten.**

## Tags und Releases

97 Tags sichern historische Zustände; keine Tags oder Branches löschen. Bestätigte Releases sind `alpha-final` und `td2-20261115`. Ein v0.90-Tag oder v0.90-Release ist auf der geprüften Basis nicht vorhanden und wird vor Erfüllung der Release-Gates nicht erzeugt.


## Nachtrag 04.12.2026

Bestandskorrektur der Branchliste ohne vollständige Neuauditierung:

- `release/v0.90`: Branch existiert nicht mehr. Der Kapiteltransfer wurde über normale PRs auf `main` integriert; die zugehörigen Schritte laufen seit `2f3317b` (PR #529) in der normalen PR-CI. Kategorie wechselt von „Merge erforderlich“ zu „Bereits integriert“.
- `feature/v0.90-chapter-transfer-20261201` (Kopf `1a45ab0`, 30.11.2026): Inhalt in weiterentwickelter Form auf `main` (`tests/chapter-transfer.test.cjs` vorhanden und in PR-CI geprüft); Branch veraltet, keine erneute Integration.
- `fix/td2-v095-preview-verification-20261130` / Draft-PR #483: als `c6f100b` gemergt (03.12.2026).
- Heven-/Schwerte-Westhofen-Arbeit wurde über `b8515a3` (#522) und Folge-PRs (#524, #527, #528) integriert; ob die Zweige `feature/td2-heven-*` und `feature/td2-schwerte-*` vollständig Vorfahren von `main` sind, wurde nicht einzeln geprüft.
- Doku-Branches `docs/agents-freigabe-4a` (#536), `docs/agents-regel-lockerung` (#537) und `fix/version-label-tower-hotkeys-20261204` (#538): gemergt und gelöscht.
- Die übrigen seit dem 01.12. neu entstandenen Zweige (u. a. `ci/td2-audio-pr499-20261202`, `fix/dev-boss-spawn`) sind nicht Teil dieses Nachtrags.
