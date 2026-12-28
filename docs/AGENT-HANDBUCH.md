# DENKMAL TD2 – Agent-Handbuch

Detailnachweis zum [Agent-Rollenprofil](../AGENTS.md) (AGENTS.md). Bei Widerspruch
zwischen Handbuch und AGENTS.md gilt die AGENTS.md. Stand: 09.12.2026.

## Repo-Landkarte

- `dist/` – lauffähiges Spiel und veröffentlichter Build. Der Loader erwartet Assets hier und in `dist/assets/`.
- `dist/ansturm/`, `dist/td2-ansturm-tutorial/` – historische Ansturm-Export- und Verweisbereiche; die alte eigenständige Laufzeit ist nicht Teil des aktuellen TD2-Checkout.
- `tests/` – Node-Tests (`game.test.cjs`), Mobile-Suite (`TEST_MOBILE=1`), Python-Asset-Tests (`assets.test.py`).
- `docs/` – Level-Briefs, QA- und Abnahmeprotokolle, Performance-Benchmarks. **Historische Dokumente können überholt sein.**
- [`docs/GRAFIK-REGELWERK.md`](GRAFIK-REGELWERK.md) – einzige verbindliche Grafikquelle für alle Kategorien.
- [`docs/graphics/levels/`](graphics/levels/README.md) – Level-Briefs in der aktuellen Reise-Reihenfolge.
- `docs/STYLE2_*.md` und `ART-DIRECTION.md` – Wegweiser; die abgelösten Texte liegen unter [`docs/archive/graphics/`](archive/graphics/README.md).
- `docs/releases/` – Release-Archiv: `docs/releases/archive/` hält ältere Release Notes (v3.x–v4.0.0-Alpha) und V3-Dokumente; aktuelle Release Notes liegen unter `docs/RELEASE_v0.9x.md`. **Nur Dateien direkt in `docs/releases/*.md` lösen `td2-release.yml` aus, das Archiv-Unterordner bewusst nicht.**
- `tools/` – Werkzeuge inkl. `td2-videoanalyse.sh` (ehemals `Td2.sh` im Root, Android-Videoanalyse per ffmpeg); `source-art/`, `originals/` – Original-Referenzen (Originale niemals überschreiben).
- Aktuelle Konsolidierungs- und Freigabeentscheidungen: `BRANCH-AUDIT.md` und `RELEASE-STATUS.md`; Änderungen werden in `CHANGELOG.md` festgehalten.

### Schnellstart zum lokalen Prüfen

```bash
python3 -m http.server 8777 --directory dist
node tests/game.test.cjs
TEST_MOBILE=1 node tests/game.test.cjs
python3 tests/assets.test.py
```

## Versionen und Planung (seit 30.11.2026)

- [ROADMAP.md](../ROADMAP.md) ist die maßgebliche Release-Reihenfolge von v0.90 bis v1.00. Vor Beginn eines Auftrags Versionsziel, aktuellen Release und offene PRs prüfen.
- Versionsspezifische GO/NO-GO-Kriterien der Roadmap sind verbindlich. Routineänderungen im Patchumfang im PR dokumentieren. Änderungen am Kampagnenumfang und die öffentliche Beta- und Finalfreigabe entscheidet Malle. Bei „Weiter“ zuerst offene Pflichtaufgaben und Blocker der aktuellen Version bearbeiten.
- GitHub ist die einzige aktive Entwicklungsplattform für TD2. GitLab nur zum einmaligen v0.90-Abgleich bzw. als historische Referenz verwenden. Ansturm bleibt getrennt.
- Aufgaben dem passenden Versionsschwerpunkt zuweisen, bestehende PRs wiederverwenden, neue Ideen in den Backlog. Begründete Abweichungen vom Versionsumfang sind erlaubt und werden im CHANGELOG dokumentiert.
- Superpowers für Planung, Tests, Debugging und Verifikation verwenden, sofern verfügbar. Für konkrete Implementierungen kleine testbare Schritte planen. Keine behaupteten Tests oder Veröffentlichungen ohne Nachweis.

## Testen

| Stufe | Was | Aussagekraft |
| --- | --- | --- |
| 1 | Node-/Python-Tests (`node tests/game.test.cjs` etc.) | Logik und Assets – **keine** Browser-/Android-Abnahme |
| 2 | Chromium-Smoke-Test (Desktop) | UI/Runtime-Grundfunktion |
| 3 | Mobile Tests (`TEST_MOBILE=1`) und Chromium-Touch-Emulation | Logik bzw. Layout und Touch im emulierten Browser |
| 4 | Physisches Android-Gerät | Für Versionsabnahmen nach ROADMAP.md und als Zusatzprüfung bei Bedarf |

- Jede Stufe getrennt ausweisen. Die Roadmap legt die Pflicht zur physischen Geräteabnahme je Version fest.
- Bei Änderungen an Spielständen, Kernarchitektur oder großen Gameplay-Systemen eigenständig passende zusätzliche Regressionen und Datenintegritätsprüfungen ausführen; nicht verfügbare Tests und ihre Auswirkungen konkret benennen.
- Unvollständige Arbeit als Draft-PR; vollständige Arbeit direkt als PR öffnen und selbstständig weiterverfolgen.

## Grafik und Assets

- Verbindliche Quelle: [`docs/GRAFIK-REGELWERK.md`](GRAFIK-REGELWERK.md). Level-Fakten: [`docs/graphics/levels/`](graphics/levels/README.md).
- Verbindliche Referenzen für Marcel und Kim verwenden; Originale unter `originals/` bleiben unangetastet. Marcel trägt den Zauberstab, nicht Schwert, Schild oder Laterne.
- Vor jeder Neugenerierung prüfen, ob bereits eine brauchbare Animation/Asset existiert.
- Konsistenz sichern über: Perspektive, Alpha, Auflösung, Pivot, Insets, Framefolge, Atlas, Ladepfade, Speicherbedarf.
- Nur loader-unterstützte, optimierte Runtime-Assets integrieren; doppelte oder unbenutzte Dateien nicht blind löschen.
- Asset-Statuskette: **Generiert → Technisch geprüft → Integriert → Im Spiel geprüft.** Ladepfade, technische Eigenschaften und Darstellung eigenständig prüfen, soweit die Umgebung es zulässt. Keine menschliche Grafikabnahme voraussetzen; nicht ausgeführte Prüfungen im Bericht benennen und nicht als bestanden darstellen.
- Der Projektinhaber hat das letzte Wort zur Kunstrichtung. Neue Budget- und Formatvorschläge im Regelwerk gelten erst nach seiner Bestätigung.
- Ansturm-Regeln gelten nur für Ansturm: Denkmal zentral, Gegner von Kartenrändern; keine Spawnportale, keine spielbaren Helden im Ansturm.

## Performance

- Primärziele: FPS bei großen Gegnerwellen, RAM-Peaks, Grafik-Caching, Flackern, lange Sitzungen, Touch-Reaktivität.
- Vorher-/Nachher-Messwerte erfassen, wo möglich; keine unbelegten Versprechen.
- Worst-Case-Szenarien (viele Gegner, viele Projektile) bei Balancing-Änderungen immer mitdenken.
- Reguläre Kampagne: maximal 2× Geschwindigkeit. Der ausdrücklich aktivierte Developer-Modus ist ein separater Testlauf (bis 3×); Testwerkzeuge dürfen keinen regulären Fortschritt, keine Bossbeute und keine Endlosrekorde schreiben. Optionale Itemdrops verwenden ein separates In-Memory-Inventar, das beim Verlassen des Testlaufs verworfen wird.

## Schutzzonen und Datenintegrität

- Originale unter `originals/` bleiben unangetastet; Spielstände, Freischaltungen und Assets werden nicht gelöscht oder verändert.
- Spielstände und Migrationsformate erhalten; irreversible Datenänderungen nicht aus einer allgemeinen Entwicklungsaufgabe ableiten.
- Branch-Schutz und CI-Pflichtchecks nicht umgehen. Fehlende Berechtigungen oder nicht bestandene Prüfungen als Blocker melden.
- Eigene, gemergte oder veraltete Branches und PRs dürfen selbstständig aufgeräumt werden.
- Innerhalb des beauftragten Umfangs selbstständig arbeiten, einschließlich Diagnose, Tests, Merge und Veröffentlichung. Technische Berechtigungsgrenzen und ausdrückliche Anweisungen des Nutzers gelten weiterhin.

## Bericht

Kurz, technisch, ergebnisorientiert, in natürlichem Fließtext (keine langen Einleitungen,
keine mehrfachen Bestätigungen, keine Spekulation). Bei Blockern: Ursache, Auswirkung,
ein nächster Schritt. Als Gerüst genügt eine Zeile je Punkt: umgesetzt/offen, getestete
Stufen, PR-/Commit-Referenz, Merge-/Release-Status, ein nächster Schritt.
