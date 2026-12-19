# Ruhrgebiet-Kampagnenkarte – Hauptmenü-Konzept (2026-12-16)

Status: Historischer Entwurf vom 16.12.2026. Die nachfolgenden Punkte dokumentieren damalige Vorschläge und sind keine Beschreibung des aktuellen Funktionsumfangs. Die veröffentlichte Karte und ihre Android-Abnahme sind in [Ruhrreise QA](qa/ruhrreise/README.md) dokumentiert. Die überarbeitete Levelauswahl stammt aus PR #655. Insbesondere Zoom, verschiebbare Karte und geplante Städte sind in diesem Entwurf genannt, aber damit nicht als umgesetzt bestätigt.

Ursprüngliche Entscheidung: Der Nutzer wünscht eine Ruhrgebietskarte von Hagen bis Oberhausen; Stadtwahl öffnet Denkmal-Level.

## Navigationsfluss
Start → interaktive Ruhrgebietskarte → Stadtkampagne → Denkmal-Levelkarte → bestehende Helden-/Levelvorbereitung → Spiel.

## Kartenlayout
- Android zuerst, Hochformat und Touch, 4-GB-Geräte; Desktop responsiv.
- Geografisch plausible Ruhr-Achse, nicht alphabetische Kachelmatrix; stilisierte, gut lesbare Dark-Fantasy-Karte (Schiefer, Waldgrün, Bronze, Eisblau für freigeschaltet).
- Vorgeschlagene Stadtanker: Hagen, Herdecke, Wetter (Ruhr), Witten, Dortmund, Bochum, Essen, Mülheim an der Ruhr, Oberhausen. Die endgültige Auswahl und Reihenfolge bleibt eine Inhaltsentscheidung.
- Stadtmarker haben große Touch-Ziele, Stadtname, Fortschritt, Sperrstatus; Kartenansicht lässt sich verschieben/zoomen, inklusive Zurück-Taste und barrierearmem Listen-Fallback.
- Stadtpanel zeigt Denkmal-Karten, echte Freischaltungen, vorhandene Level-ID, Schwierigkeit und Spielstart. Unbekannte Denkmäler bleiben Platzhalter, keine erfundenen Spielinhalte.

## Migration / Datenmodell
- Bestehende Level-IDs und gespeicherte Fortschritte unverändert beibehalten; eine separate deklarative Zuordnung cityId → levelIds hinzufügen.
- Historische und geografische Zuordnung anhand realer Denkmalorte prüfen. Intro und Labyrinth als Prolog außerhalb der Städte führen, solange kein Ort belegt ist.
- Mehrere Level pro Stadt; Erweiterungen ohne Änderungen an der Save-Struktur.
- Nicht belegte Stadt-Level als 'in Planung' anzeigen, nicht spielbar und nicht als freigeschaltet ausgeben.
- Bestehende Galerien und das alte Menü bis zur QA als Fallback beibehalten; Ansturm bleibt separat.

## Umsetzungsetappen
1. Bestehende Level-IDs, Orte, Save-/Unlock-Logik und Menü-Einstiegspunkte inventarisieren; offene PRs prüfen.
2. Datengetriebene Stadt- und Denkmalzuordnung plus Tests ergänzen.
3. Kartenoberfläche als opt-in Preview einbauen; keine Änderungen an den eigentlichen Levels.
4. Stadt-Detailansicht und Rücknavigation, Touch-/Keyboard-Bedienung.
5. Tests: node tests/game.test.cjs; TEST_MOBILE=1 node tests/game.test.cjs; python3 tests/assets.test.py; Browser- und physischer Android-Test separat dokumentieren.
6. Erst nach grüner CI und Freigabe zur Standardansicht machen.

## Abnahmekriterien
- Eine Stadt öffnet ausschließlich ihre zugeordneten Denkmal-Level.
- Bestehende Spielstände bleiben gültig; keine Fake-Fortschrittswerte.
- Nicht vorhandene Levels können nicht gestartet werden.
- Keine doppelten Assets oder unerwarteten Downloads beim Wechseln.
- Zurück navigiert stabil: Levelkarte → Stadt → Ruhrgebiet.
- Kein Merge vor grüner Pflicht-CI.
