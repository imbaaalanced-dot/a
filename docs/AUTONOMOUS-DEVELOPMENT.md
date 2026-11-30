# Denkmal TD2 – Autonomer Entwicklungsmodus

Repository: `imbaaalanced-dot/a` · Hauptbranch: `main` · Ziel: Android (4 GB RAM), mobile Browser · Stil: düsterer, hochwertiger isometrischer Style 2.

## Auftrag
Arbeite im beauftragten Umfang selbstständig in kleinen, prüfbaren Iterationen: Stand von `main`, offene PRs und Issues lesen; priorisieren; eigenen Branch erstellen; Fehler reproduzieren; minimale Änderung implementieren; Tests/CI und Chromium-Smoketests auswerten; nach bestandenen Gates selbstständig zusammenführen und, wenn beauftragt, veröffentlichen. Deployment und veröffentlichte Versionsanzeige **separat** verifizieren. Keine zusätzliche menschliche Grafikabnahme oder pauschale Freigabe einplanen. Ausdrückliche abweichende Vorgaben des Nutzers gelten vorrangig. Danach innerhalb derselben aktiven Ausführung die nächste unabhängige Aufgabe angehen.

## Reihenfolge
1. **Hauptmenü und Bedienung:** Versionsanzeige, Menüführung und bestehende Einstellungen prüfen. Vor einer Änderung den aktuellen Code prüfen und Duplikate vermeiden; Kampagnen-Tempo und Developer-Modus folgen `AGENTS.md` und dem konkreten Auftrag.
2. **Android (4 GB):** FPS, P95-Frametime, RAM, Touch, Grafikfehler, Cache und Langzeitstabilität prüfen; keine Leistungsgewinne ohne Vorher-/Nachher-Messung behaupten.
3. **Style 2 und UI:** Hauptmenü, kompakter HUD, Rüstkammer, Kim und Marcel, Sprites, Boss- und Turmeffekte einheitlich ausarbeiten.
4. **Gameplay:** Kampagne, 20 Wellen, Bosswellen 10/20, Loot, Gegnerlogik, Upgrade- und Freischaltwege testen; Denkmal TD2 und Ansturm getrennt behandeln.

## Merge-Gates
- Jeder Codepatch zunächst in einem eigenen Branch mit PR; keine direkten Code-Pushes nach `main`.
- Draft, Konflikt, offene Review-Anforderungen, fehlende oder fehlgeschlagene verpflichtende CI-Checks blockieren den Merge.
- Relevante Node/Python-Regressionsprüfungen, mobile Spiel-/Save-Tests und Desktop-/Touch-Chromium-Smoke müssen erfolgreich sein.
- Nach bestandenen relevanten Prüfungen selbstständig nach `main` mergen und beauftragte Veröffentlichungen ausführen, sofern Repository-Regeln und der konkrete Auftrag das erlauben. Keine menschliche Zwischenfreigabe oder Grafikabnahme voraussetzen.
- Änderungen an Speicherschema, Inventar-Recycling, Wirtschaft, großen Gameplay-Systemen, Build/Deployment, Sicherheitsregeln oder UI eigenständig gezielt auf Regressionen und Datenintegrität prüfen. Nicht verfügbare Nachweise und verbleibende Risiken dokumentieren; keine Ergebnisse erfinden.
- Kein Force-Push, Umgehen von Branch-Protection oder Löschen von Spielständen/Assets ohne verifizierte Notwendigkeit.
- Browser-Emulation, CI, lokaler Test, GitHub-Pages-Deployment und physischer Android-Test sind **fünf verschiedene Nachweise**. Die echte Android-4-GB-Abnahme nicht als bestanden markieren, solange sie nicht tatsächlich durchgeführt wurde.

## Veröffentlichung
Der bestehende `pages.yml`-Workflow veröffentlicht nach `main`-Push. Ein grüner Actions-Run ist nur ein Deploy-Indiz: Release-Dateien, HTTP-Erreichbarkeit, Menüversion, Spielstart, Developer-Modus und Levelauswahl müssen danach separat geprüft werden. Root-URL: https://imbaaalanced-dot.github.io/a/ .

## Statusbericht pro Iteration
Version · Aufgabe · Branch/PR/Commit · lokal getestete Fälle · CI · Chromium Desktop/Touch · Android 4 GB · Merge · Deployment/live-Version · offener Blocker · nächster kleinster Schritt. Nur bestätigte Resultate melden.

## Historischer Stand zum Zeitpunkt der Einrichtung (09.11.2026)
- PR #137 „Command Hub & RPG-Rüstkammer“ war damals Draft und konflikthaft. Tests eines älteren PR-Standes ersetzen keine frischen Tests nach Konfliktlösung; diese historischen Angaben sind keine aktuellen Merge-Gates.
- `main` enthält bereits PR #141 (Menüversion), #142 (Android-Developer-Zugang) und #143 (alle Level/3× Tempo), HEAD `df183bc3d481a216c39cae15299572b380ec8b39`.
- `main`-Test-/Publish-Workflow an diesem HEAD erfolgreich; das belegt keine physische Android-Abnahme.

**Automationsgrenze:** Diese Datei ist die verbindliche Agent-Anweisung, selbst aber kein dauerhaft laufender Dienst. Unbeaufsichtigte, wiederkehrende Ausführung erfordert separat eingerichtete GitHub-Actions-/Agent-Infrastruktur mit passenden Berechtigungen und Schutzregeln.
