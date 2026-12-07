# Geräte-Abnahme 2026-12-07: Sprint-Linien #540–#545 (4-GB-Android)

Zusammenfassende Abnahme auf dem physischen **4-GB-Android-Gerät** über die
Live-Site https://imbaaalanced-dot.github.io/a/ zum `main`-Stand `26b5ade`
(PR #545, squash-merged am 07.12.2026; veröffentlichter Build lief bei der
Abnahme mit dem Helden-Fortschritts-HUD aus #540).

Katalog und Bewertungsrahmen: `docs/android-4gb-abnahme-2026-11-20.md`.
**Urteil diese Runde: BESTANDEN**, vom Eigentümer (Marcel Schneider) am
07.12.2026 bestätigt; diese Zusammenfassung ersetzt keine
je-Szenario-Overlay-Aufzeichnung.

## Geprüfter Umfang (Eigentümer-Bestätigung: alles seit der letzten Abnahme, PR #540–#545)

| Bereich | Gegenstand | Urteil |
| --- | --- | --- |
| Heldenaufstiege & Vermächtnisse (PR #540) | Besiegte Gegner geben Erfahrung; Heldenaufstieg bietet in der Baupause drei von zwölf Vermächtnissen zur Wahl; Stufe und Erfahrung im Kampf sichtbar | bestanden |
| Musikpegel nach stummgeschalteter Stimme (PR #541) | HTML-Audio-Ersatzmodus hebt die Absenkung von Musik und Atmosphäre auf, sobald eine laufende Stimme über den Stimmenregler stummgeschaltet wird | bestanden |
| „Boss erzeugen" im Entwicklermodus (PR #542) | Zusätzlicher Boss in Kampagnenwellen; alle geplanten Gegner erscheinen; kein Absturz nach dem letzten Spawn, das Spiel läuft weiter | bestanden |
| Heven Level 8 – Gedenkplatz (PR #544) | Absatz statt Podest, eine Einfassung, integrierte Treppe, Wald näher; Steinbasis überdeckt die letzten Wegstrecken, Treppe bleibt sichtbar; Laufwege, Bauplätze, Kollisionen und Touch unauffällig | bestanden |
| Helden-Animationen (v0.92-Vorarbeit, PR #545 doku.) | Marcel mit Zauberstab, Kim mit Bogen; Lauf-, Angriffs- und Trefferanimationen beider Helden über Richtungswechsel hinweg, Perspektiv-Sheets ohne Spiegel-Artefakte | bestanden |
| Reload-/Sitzungsstabilität | App-Wechsel und Reload über die Prüfpunkte hinweg: keine Abstürze, kein Fortschrittsverlust | bestanden |

## Einordnung und Follow-up

- Gegenstand waren die **Sprint-Linien seit der letzten Geräte-Abnahme
  (26.11.2026, Wegweiser & Garderobe)**: Vermächtnisse (#540), Audio-Pegel
  (#541), Entwicklermodus-Boss (#542), Heven-Gedenkplatz (#544) und die
  sichtbaren Helden-Animationen der v0.92-Linie.
- Overlay-Werte (FPS/P95/DRAW/Heap) wurden in dieser Runde nicht tabellarisch
  erfasst und werden nicht behauptet („Nur Belegtes behaupten",
  AGENTS-Grundsatz).
- **Bewertung der v0.90-Restblocker** (GitLab-Parität, erweiterte
  Spielabnahme, physisches Android in `RELEASE-STATUS.md`) obliegt dem
  Eigentümer; diese Abnahme liefert ihm die Geräte-Seite der genannten Linien
  als Beleg.
- Offene Punkte aus dieser Runde: keine für den geprüften Umfang.

---
Protokolliert am 07.12.2026, Katalog-Referenz: docs/android-4gb-abnahme-2026-11-20.md
