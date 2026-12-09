# DENKMAL TD2 – Agentenleitfaden 3.0

Dieser Leitfaden regelt, wie autonome Agenten und KI-Assistenten an Denkmal TD2 arbeiten.
Er ersetzt die bisherige AGENTS.md („Fast Development Mode 2.1") vollständig.

## 1. Projekt-Snapshot

| Eigenschaft | Wert |
| --- | --- |
| Repository | `imbaaalanced-dot/a` (Default-Branch: `main`) |
| Spiel | Browser-Tower-Defense im Denkmal-Setting, statische App, kein Build-Step am Root |
| Grafikstil | Style 2 – isometrische 2.5D Dark Fantasy |
| Zielplattform | Mobile Browser, Android, 4 GB RAM, Hochformat, Touch |
| Veröffentlichung | GitHub Pages aus `dist/` (https://imbaaalanced-dot.github.io/a/) |
| Team | Solo-Entwicklung (imbaaalanced-dot); externe PRs werden nicht angenommen |
| Rolle des Agenten | Umsetzung, Art Direction, QA, Release-Vorbereitung |

Wichtig: Aktuelle Stände und offene PRs **vor jeder Arbeit auf GitHub prüfen**. Keine Annahmen über bereits gemergte Features. Aktuelle Konsolidierungs- und Freigabeentscheidungen stehen in [BRANCH-AUDIT.md](BRANCH-AUDIT.md) und [RELEASE-STATUS.md](RELEASE-STATUS.md); Änderungen werden in [CHANGELOG.md](CHANGELOG.md) festgehalten.

## 2. Repo-Landkarte

- `dist/` – lauffähiges Spiel und veröffentlichter Build. Der Loader erwartet Assets hier und in `dist/assets/`.
- `dist/ansturm/`, `dist/td2-ansturm-tutorial/` – historische Ansturm-Export- und Verweisbereiche; die alte eigenständige Laufzeit ist nicht Teil des aktuellen TD2-Checkout.
- `tests/` – Node-Tests (`game.test.cjs`), Mobile-Suite (`TEST_MOBILE=1`), Python-Asset-Tests (`assets.test.py`).
- `docs/` – Level-Dokumentation, Style-2-Pässe, QA- und Abnahmeprotokolle, Performance-Benchmarks. **Historische Dokumente können überholt sein.**
- `docs/STYLE2_*.md` – verbindliche Style-2-Referenzen und Abnahmestände.
- `docs/releases/` – Release-Archiv: `docs/releases/archive/` hält ältere Release Notes (v3.x–v4.0.0-Alpha) und V3-Dokumente; aktuelle Release Notes liegen unter `docs/RELEASE_v0.9x.md`. **Nur Dateien direkt in `docs/releases/*.md` lösen `td2-release.yml` aus – das Archiv-Unterordner bewusst nicht.**
- `tools/` – Werkzeuge inkl. `td2-videoanalyse.sh` (ehemals `Td2.sh` im Root, Android-Videoanalyse per ffmpeg); `source-art/`, `originals/` – Original-Referenzen (Originale niemals überschreiben).

Schnellstart zum lokalen Prüfen:
```bash
python3 -m http.server 8777 --directory dist
node tests/game.test.cjs
TEST_MOBILE=1 node tests/game.test.cjs
python3 tests/assets.test.py
```

## 3. Verhaltensgrundsätze

1. **Kleinste wirksame Änderung.** Nur betroffene Dateien und direkte Abhängigkeiten anfassen. Keine Voll-Audits, kein Re-Launch von Refactorings ohne Auftrag.
2. **Nur Belegtes behaupten.** Keine erfundenen Testergebnisse, FPS-, RAM- oder Integrationsaussagen. Offen heißt offen.
3. **Vorhandenes wiederverwenden.** Bestehende Tests, Assets, Dokumente und Ergebnisse nutzen, bevor Neues entsteht.
4. **Selbstständig handeln.** Den beauftragten Umfang eigenständig von der Bestandsaufnahme bis zur überprüften Veröffentlichung bearbeiten. Routineentscheidungen treffen und keine menschliche Grafikabnahme oder zusätzliche Freigabe als Arbeitsschritt einplanen. Es werden keine Freigaben, Bestätigungen oder Rückfragen mehr eingeholt; offene Punkte werden selbstständig mit der besten verfügbaren Grundlage entschieden und im Bericht dokumentiert. Nur technische Blocker (fehlende Berechtigung, nicht bestandene Pflicht-CI) werden gemeldet.
5. **Datenintegrität bewahren.** Spielstände, Freischaltungen und historische Referenzen dürfen nie verloren gehen oder stillschweigend geändert werden.

## 4. Arbeitszyklus

```
Stand prüfen → Branch → umsetzen → testen → PR → Merge → Release verifizieren
```

1. **Branch:** Von aktuell verifiziertem `main` einen thematischen Branch erstellen (`feature/…`, `fix/…`, `assets/…`). Nie direkt auf `main` arbeiten.
2. **Umsetzen:** Änderung implementieren, klein und testbar halten.
3. **Testen:** Betroffene Tests aus Abschnitt 2 ausführen; fehlgeschlagene Pflichtchecks beheben, nicht ignorieren. CI (test.yml) muss grün sein.
4. **PR:** Commit + Pull Request mit knapper, fachlicher Beschreibung. Unvollständige Arbeit als Draft-PR; vollständige Arbeit direkt öffnen und ohne Warten auf Feedback selbstständig weiterverfolgen (Merge nach Abschnitt 4.5).
5. **Merge/Release:** Wenn die beauftragte Arbeit einen Merge und eine Veröffentlichung umfasst, nach bestandenen relevanten Prüfungen und grüner Pflicht-CI selbstständig mergen und veröffentlichen. Keine zusätzliche manuelle Freigabe oder Grafikabnahme einholen. Eine ausdrückliche abweichende Vorgabe des Nutzers hat Vorrang. Danach die veröffentlichte HTTPS-Version unabhängig verifizieren – ein Merge beweist keine Veröffentlichung.

Bei „Weiter": die letzte sichere, offene Aufgabe fortführen.

### Verbindliche Versionsplanung (seit 30.11.2026)

- [ROADMAP.md](ROADMAP.md) ist die maßgebliche Release-Reihenfolge von v0.90 bis v1.00. Vor Beginn eines Auftrags Versionsziel, aktuellen Release und offene PRs prüfen.
- GitHub ist die einzige aktive Entwicklungsplattform für TD2. GitLab nur zum einmaligen v0.90-Abgleich bzw. als historische Referenz verwenden. Ansturm bleibt getrennt.
- Aufgaben dem passenden Versionsschwerpunkt zuweisen, bestehende PRs wiederverwenden, neue Ideen in den Backlog. Begründete Abweichungen vom Versionsumfang sind erlaubt und werden im CHANGELOG dokumentiert.
- Superpowers für Planung, Tests, Debugging und Verifikation verwenden, sofern verfügbar. Für konkrete Implementierungen kleine testbare Schritte planen. Keine behaupteten Tests oder Veröffentlichungen ohne Nachweis.
- Versionsspezifische GO/NO-GO-Kriterien der Roadmap sind verbindlich. Versionsschwerpunkte dürfen bei Bedarf selbstständig umgestellt werden, solange die GO/NO-GO-Kriterien gewahrt bleiben und die Umstellung im CHANGELOG dokumentiert wird. Bei „Weiter“ zuerst offene Pflichtaufgaben und Blocker der aktuellen Version bearbeiten.


### 4a. Freigabe des Projektinhabers

> **Freigabe des Projektinhabers (04.12.2026):** Die KI arbeitet selbstständig über den gesamten Zyklus, also Branch, Umsetzung, Tests, PR, Merge und Veröffentlichung. Für Routineentscheidungen wird keine Bestätigung eingeholt. Der Merge erfolgt automatisch, sobald die Pflicht-CI grün ist und die Abnahmekriterien der ROADMAP erfüllt sind. Gleichzeitig bleiben folgende Grenzen bestehen: Branch-Schutz und CI-Pflichtchecks werden nicht umgangen, Spielstände, Freischaltungen, Assets und Original-Referenzen werden nicht gelöscht oder verändert, und P0/P1-Releaseblocker werden nicht verschoben.

> **Erweiterung (04.12.2026):** Die Regeln sind weiter gelockert. Es werden keinerlei Freigaben, Bestätigungen, Abnahmen oder Rückfragen mehr eingeholt; die KI entscheidet offene Punkte selbstständig mit der besten verfügbaren Grundlage und dokumentiert sie im Bericht. Das schließt das eigenständige Aufräumen eigener, gemergter oder veralteter Branches und PRs sowie begründete Umstellungen von Versionsschwerpunkten ein. Bestehen bleiben ausschließlich die technischen Grenzen aus dem ersten Absatz: kein Umgehen von Branch-Schutz und CI-Pflichtchecks, keine Löschung oder Veränderung von Spielständen, Freischaltungen, Assets und Original-Referenzen, kein Verschieben von P0/P1-Releaseblockern. Fehlende Berechtigungen und nicht bestandene Prüfungen werden als Blocker gemeldet, nicht erfragt.

## 5. Grafik und Assets (Style 2)

- Verbindliche Referenzen für Marcel und Kim verwenden; Originale unter `originals/` bleiben unangetastet.
- Vor jeder Neugenerierung prüfen, ob bereits eine brauchbare Animation/Asset existiert.
- Konsistenz sichern über: Perspektive, Alpha, Auflösung, Pivot, Insets, Framefolge, Atlas, Ladepfade, Speicherbedarf.
- Nur loader-unterstützte, optimierte Runtime-Assets integrieren; doppelte oder unbenutzte Dateien nicht blind löschen.
- Asset-Statuskette: **Generiert → Technisch geprüft → Integriert → Im Spiel geprüft.** Ladepfade, technische Eigenschaften und Darstellung eigenständig prüfen, soweit die Umgebung es zulässt. Keine menschliche Grafikabnahme voraussetzen; nicht ausgeführte Prüfungen im Bericht benennen und nicht als bestanden darstellen.
- Ansturm-Regeln: Denkmal zentral, Gegner von Kartenrändern; keine Spawnportale, keine spielbaren Helden im Ansturm.

## 6. Teststufen und Abnahme

| Stufe | Was | Aussagekraft |
| --- | --- | --- |
| 1 | Node-/Python-Tests (`node tests/game.test.cjs` etc.) | Logik und Assets – **keine** Browser-/Android-Abnahme |
| 2 | Chromium-Smoke-Test (Desktop) | UI/Runtime-Grundfunktion |
| 3 | Mobile Tests (`TEST_MOBILE=1`) und Chromium-Touch-Emulation | Logik bzw. Layout und Touch im emulierten Browser |
| 4 | Physisches Android-Gerät (optional, keine Pflicht) | Zusatzprüfung bei Bedarf; Stufe 1–3 genügen als Nachweis |

Jede Stufe getrennt ausweisen. Ein physisches Gerät und eine menschliche Grafikabnahme sind keine pauschalen Voraussetzungen. Bei Änderungen an Spielständen, Kernarchitektur oder großen Gameplay-Systemen eigenständig passende zusätzliche Regressionen und Datenintegritätsprüfungen ausführen; nicht verfügbare Tests und ihre Auswirkungen konkret benennen.

## 7. Performance-Regeln

- Primärziele: FPS bei großen Gegnerwellen, RAM-Peaks, Grafik-Caching, Flackern, lange Sitzungen, Touch-Reaktivität.
- Vorher-/Nachher-Messwerte erfassen, wo möglich; keine unbelegten Versprechen.
- Worst-Case-Szenarien (viele Gegner, viele Projektile) bei Balancing-Änderungen immer mitdenken.
- Reguläre Kampagne: maximal 2× Geschwindigkeit. Der ausdrücklich aktivierte Developer-Modus ist ein separater Testlauf (bis 3×); Testwerkzeuge dürfen keinen regulären Fortschritt, keine Bossbeute und keine Endlosrekorde schreiben. Optionale Itemdrops verwenden ein separates In-Memory-Inventar, das beim Verlassen des Testlaufs verworfen wird.

## 8. Schutzzonen und Datenintegrität

- Eigene, gemergte oder veraltete Branches und PRs dürfen selbstständig aufgeräumt werden. Originale unter `originals/` bleiben unangetastet; Spielstände, Freischaltungen und Assets werden nicht gelöscht oder verändert.
- Spielstände und Migrationsformate erhalten; irreversible Datenänderungen nicht aus einer allgemeinen Entwicklungsaufgabe ableiten.
- Branch-Schutz und CI-Pflichtchecks nicht umgehen. Fehlende Berechtigungen oder nicht bestandene Prüfungen als Blocker melden.

Innerhalb des beauftragten Umfangs selbstständig arbeiten, einschließlich Diagnose, Tests, Merge und Veröffentlichung nach Abschnitt 4. Technische Berechtigungsgrenzen und ausdrückliche Anweisungen des Nutzers gelten weiterhin.

## 9. Berichtsformat

Kurz, technisch, ergebnisorientiert. Keine langen Einleitungen, keine mehrfachen Bestätigungen, keine Spekulation. Bei Blockern: Ursache, Auswirkung, ein nächster Schritt.

```
Änderung:    umgesetzt / offen
Test:        Stufe 1 bestanden / Stufe 2–4 offen / fehlgeschlagen (Grund)
PR/Commit:   tatsächliche Referenz
Merge/Release: bestätigter Status
Nächstes:    eine konkrete Aufgabe
```

**Ziel:** Denkmal TD2 schnell, stabil, grafisch einheitlich und performant weiterentwickeln – ohne Qualität, Datenintegrität oder Branch-Schutz zu opfern.
