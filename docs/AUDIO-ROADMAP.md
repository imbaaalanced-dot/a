# Denkmal TD2 · Türme und Audio 2.0

## Ausgangsstand vom 2. Dezember 2026

- `main` bei `d71dac8`. PR #488 enthält bereits fünf Turmstufen und unabhängige Spezialisierungen. PR #489 veröffentlicht die dazugehörigen Cache-Schlüssel.
- PR #490 enthält 25 zu prüfende Style-2-Turmgrafiken. Die Audioarbeiten verwenden keine zweite Grafikproduktion. Originale und historische Ladepfade bleiben erhalten, bis eine vollständige Referenzprüfung eine Bereinigung erlaubt.
- PR #483 betrifft die Screenshot-QA der Menüvorschau. Der Boss-FX-Zweig ist auf visuelle Effekte des Vergessenen Hauptmanns beschränkt.
- Die 18 benannten Rezepte befinden sich in `dist/combat-fx.js`. Die zweite Audiowiedergabe in `burst()` ist redundant. `dist/game.js` und `dist/hero-saga.js` liefern die tatsächlichen Spielereignisse.
- Issue #474 und `RELEASE-STATUS.md` weisen die Vorgängerfreigabe als offen aus. Die folgenden PRs sind vorbereitende Änderungen in Versionsreihenfolge. Formale Freigaben richten sich weiterhin nach `ROADMAP.md`.

## Umsetzung und Abnahme

| Version | Thema | Prüfnachweis |
| --- | --- | --- |
| v0.92 | Lokalen Audio-Manager und Marcel-/Kim-Klänge an Bewegung, Projektil, Treffer, Ausweichen, Seelenruf und Niederlage anbinden. | Gestenfreigabe, fehlende/defekte Datei, synchroner Erstkontakt über prozeduralen Fallback, Heldenereignisse im Spiel. |
| v0.93 | Bestehende 25 Stufen ergänzen, Spezialisierungsreihenfolge korrigieren, Kasernenwerte und Endgame-Rollen prüfen, Grafikbestand aus #490 technisch prüfen und wiederverwenden, Turmklänge für Schuss und Treffer ergänzen. | Stufen I–V, unabhängige Pfade, Kosten, Verkauf und alte Spielstände, Großwellen und fünf unterscheidbare Klangprofile je Typ. |
| v0.94 | Gegnergruppen und Bossphasen an tatsächliche Treffer-, Angriffs- und Todesereignisse anschließen. Bestehende Bossbeute beibehalten. | Warnungen bei ausgelastetem Kanal, Bosswechsel, Schaden und Loot. |
| v0.95 | 18 bestehende Ereignisse neu vertonen. Musikzustände und gespeicherte Lautstärke für Master, Musik, Effekte, Atmosphäre und Stimmen anbinden. | Optionen, Reload, fließende Wechsel, Pause und Wiederaufnahme. |
| v0.96 | Lokale komprimierte Assets inventarisieren, dekodieren und Ressourcenbudgets prüfen. | Dateianzahl, Bytes, Dauer, Kanäle, Herkunft, keine externen Audioquellen. |
| v0.97 | Audio bei mobilen Großwellen und 1×/2× messen. | Chromium-Hochformat, Framezeiten und Audiobudget, physisches 4-GB-Android separat ausweisen. |
| v0.98 | Ortsbezogene Wind-, Wald- und Glockenatmosphäre in die Kampagne integrieren. | Szenenwechsel, Übergänge, Pause und Warmstart. |
| v0.99 | Audio-Regressionen, Hörprüfung, Speicherdaten und HTTPS-Veröffentlichung abnehmen. | Pflicht-CI, Vollregression, technische und akustische Abnahme separat, öffentliche Revision verifizieren. |

Laufzeitdateien liegen unter `dist/assets/audio/`. Das Spiel lädt sie bedarfsgerecht nach der ersten Nutzergeste. Bei fehlenden oder beschädigten Effekten spielt die vorhandene Synthese. Das Spieltempo der regulären Kampagne bleibt bei höchstens 2×. Ansturm liegt außerhalb des Arbeitsumfangs.

## Assetproduktion und Herkunft

`tools/make-td2-audio.py` rendert die neuen Klänge deterministisch aus gefiltertem Rauschen, Resonanzen und eigenen Tonfolgen. Kurze Effekte sind Mono-MP3s bei 24 kHz und 40 kbit/s. Musik und Atmosphäre verwenden Stereo-MP3 bei 24 kHz und 64 kbit/s. Die beiden schon freigegebenen Projektdialoge aus `f17bc41` sind für die neue Laufzeit kompakt kodiert. Das Inventar enthält genau die Dateien unter `dist/assets/audio/` einschließlich Herkunft und SHA-256. Die Originaldateien bleiben erhalten.

Das Asset-Gate läuft mit `python3 tools/audit-td2-audio.py --decode`. Neue oder geänderte Dateien aktualisieren das Inventar über `--write`.

## Nachprüfung mit aktiver Steuerung

`TD2_BALANCE_SEEDS=23 node tools/verify-campaign-balance.cjs` spielt acht Kapitel mit drei Turmaufstellungen pro Karte durch. Die Simulation nutzt Joystickbewegung, Ausweichen, Seelenruf, die regulären Startressourcen und verdiente Essenz. Die Karte wird zu Beginn im isolierten Test geladen. Der taktische Algorithmus wählt Bauplätze und Perks. Die Ergebnisse sind reproduzierbare Vergleiche für diese Aufstellungen.

| Stand | Läufe | Kapitelabschlüsse | Spielniederlagen | Laufzeitfehler |
| --- | ---: | ---: | ---: | ---: |
| `main` `d71dac8` mit `TD2_BALANCE_REF=d71dac8` | 24 | 11 | 0 | 13 |
| Kumulativer Audio-/Turmkandidat `8ba37d7` | 24 | 19 | 5 | 0 |

Die 13 Fehler auf `main` entstanden in Kasernenläufen. Turmstufe IV beziehungsweise V wurde auf aktive Miliz übertragen, obwohl der alte Kasernen-Katalog nur Stufe I bis III enthielt. Der Kandidat hat Werte und einen gültigen Animationspfad für alle fünf Stufen. Node prüft die tatsächliche Reichweite, den Angriffsschaden und den Cooldown der drei Kasernen-Spezialisierungen. Chromium prüft den Kauf bis Stufe V, die drei Spezialisierungen, 30 Einheitenzustände und den 80-Prozent-Verkauf im Desktop-, Touch-Hoch- und Querformat.

**Offene Balanceprüfung.** Auf der Hohensyburg erreichte mit Seed 23 keine der drei Aufstellungen im Kandidaten den Abschluss. Der reine Fernkampfaufbau erreichte auf `main` den Abschluss und im Kandidaten Welle 10. Separate Versuche mit mehr Rift-Schaden, höheren direkten Turmwerten, günstigeren späten Ausbauten und zusätzlicher Flugabwehr lieferten in diesem Szenario Fortschritte bis Welle 20 bei einer Niederlage. Mit `TD2_BALANCE_LEVELS=5 TD2_BALANCE_PLACEMENT=lanes node tools/verify-campaign-balance.cjs` bewertet die Simulation Bauplätze anhand der Boden- und Flugrouten. Der Fernkampfaufbau mit Seed 23 schloss damit Welle 20 unter unveränderten Turmwerten ab. Die anderen fünf Läufe mit zwei Seeds endeten zwischen Welle 4 und 16. Die streuenden Ergebnisse verlangen weitere spielerische Abnahme.
