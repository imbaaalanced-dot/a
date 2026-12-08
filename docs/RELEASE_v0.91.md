# Release v0.91 — Heven-Waldlichtung & Entwicklermodus

## Umfang

- Heven erhält eine kleine, erhöhte Steinplattform um das Kriegerdenkmal statt der großflächigen, gepflasterten Hofanlage.
- Die drei Bodenrouten bleiben spielmechanisch erhalten und bekommen eine erdige Waldweg-Darstellung ohne Straßenmittelstreifen.
- Die Wasserbecken und nicht durch die Heven-Fotoreferenzen belegte Laternen, Feuerbecken, Pflanzkästen, Bänke und Kranzdeko entfallen.
- Die vorhandene neutrale Gedenkwand sowie passende Cloudinary-abgeleitete Heven-WebP-Assets für Wald, Unterholz, Laub und Stein bleiben Bestandteil der Szene.
- Die Kartenbezeichnung wird auf „Kriegerdenkmal Heven · Witten“ vereinheitlicht.
- Der Cache-Key des Levelgrafikmoduls wird für den neuen Stand erneuert.
- Entwickler-Panel im Pausenmenü, ausschließlich im Entwicklermodus und nur in Testläufen (`developerRun`): Wellensprung auf eine Kapitelwelle, Boss erzeugen, +500 Essenz, Heilen, Seelenruf auf 100 % sowie optionale Itemdrops als flüchtige Testbeute. Testbeute liegt in einem separaten In-Memory-Inventar und wird nicht gespeichert; normale Spielstände, Fortschritte und Endlosrekorde bleiben unverändert. Außerhalb des Entwicklermodus sind die Werkzeuge deaktiviert.

## Technischer Rahmen

- Umsetzung ist vollständig in `main` integriert (Heven Level 8: PR #544, #551, #553; Entwickler-Panel inkl. `tests/developer-panel.test.cjs` in der normalen PR-CI, desktop und `TEST_MOBILE=1`).
- Originalfotos und Originaldateien bleiben unangetastet.
- Testläufe im Entwicklermodus speichern laut Spielhinweis keinen Fortschritt und keine Beute.

## Prüfung

Stand 08.12.2026, `main` = `dbab32f`:

| Prüfung | Ergebnis | Aussagegrenze |
| --- | --- | --- |
| `node tests/developer-panel.test.cjs` und `TEST_MOBILE=1 node tests/developer-panel.test.cjs` | Bestanden | Alle Panel-Aktionen, Inaktivität im normalen Modus, isoliertes Testbeute-Inventar; keine Browser-/Geräteabnahme |
| `node tests/game.test.cjs` und `TEST_MOBILE=1 node tests/game.test.cjs` | Bestanden | Spielmechanik und lokale Assets; kein vollständiger Browser-Durchlauf aller Level |
| `tests/heven-*.test.cjs`, `tests/witten-heven.test.cjs` | Bestanden | Heven-Geometrie, Laufwege, Bauplätze, Kollisionen, Decor, CDN-Abdeckung, Wellen und Spielstände |
| `node tests/heven-active-balance.test.cjs` | Bestanden, Level 8 `levelcomplete` | Simulierte Kampagnenläufe; keine physikalische Geräteabnahme |

Offen: formale Versionsfreigabe erst nach v0.90 gemäß [ROADMAP.md](../ROADMAP.md); veröffentlichter HTTPS-Build und physisches Android-Gerät werden für den v0.91-Stand separat nachgewiesen.
