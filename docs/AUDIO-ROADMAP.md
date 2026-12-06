# Denkmal TD2 · Türme und Audio 2.0

## Ausgangsstand vom 2. Dezember 2026

- `main` bei `d71dac8`. PR #488 enthält bereits fünf Turmstufen und unabhängige Spezialisierungen. PR #489 veröffentlicht die dazugehörigen Cache-Schlüssel.
- PR #490 enthält 25 zu prüfende Style-2-Turmgrafiken. Die Audioarbeiten verwenden keine zweite Grafikproduktion. Originale und historische Ladepfade bleiben erhalten, bis eine vollständige Referenzprüfung eine Bereinigung erlaubt.
- PR #483 betrifft die Screenshot-QA der Menüvorschau. Der Boss-FX-Zweig ist auf visuelle Effekte des Vergessenen Hauptmanns beschränkt.
- Die 18 benannten Rezepte befinden sich in `dist/combat-fx.js`. Die zweite Audiowiedergabe in `burst()` ist redundant. `dist/game.js` und `dist/hero-saga.js` liefern die tatsächlichen Spielereignisse.
- Issue #474 und `RELEASE-STATUS.md` weisen die Vorgängerfreigabe als offen aus. Die folgenden PRs sind vorbereitende Änderungen in Versionsreihenfolge. Formale Freigaben richten sich weiterhin nach `ROADMAP.md`.

## Freigabe des Testerbuilds

Der Projektinhaber hat am 02.12.2026 die vorgezogene Übernahme von Audio 2.0 mit den Turmänderungen in den öffentlichen Testerbuild auf `main` freigegeben. Der gemeinsame Stand enthält die kanonischen 25 Turmgrafiken und die bereits integrierte Bereinigung aus #490. Bei verzögerter Bildladung wird die neutrale Canvas-Silhouette angezeigt. Die fünf Miliz-Kampfprofile verwenden den vorhandenen Einheitenatlas. Die formalen Versionsabschlüsse und offenen Prüfpunkte bleiben dokumentiert.


Am zusammengeführten Laufzeitstand `2a768d2` bestanden 142 lokale Node-/Python-Prüfaufrufe und die vollständige GitHub-Test-Suite. Chromium prüfte im Hochformat alle 25 Spritepfade, Audio-Freigabe, beide Audio-Dateifehler, 40 Gegner bei 1× und 2× und einen simulierten App-Wechsel. Der Kasernen-Browserlauf prüfte alle fünf Stufen und drei Spezialisierungen auf Desktop sowie in beiden emulierten Touch-Ausrichtungen. [CI-Lauf](https://github.com/imbaaalanced-dot/a/actions/runs/46946647345)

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

Die vier Musik- und vier Atmosphärenschleifen tragen ausklingende Töne und Hall über die Dateigrenze. Menü, Bauphase, Kampf und Bossmusik nutzen einen gehaltenen Grundton am Phrasenende. `python3 tests/audio-loops.test.py` prüft die MP3s nach dem Dekodieren auf die ursprüngliche Dauer, Pegelspitzen und den Übergang zwischen den letzten und ersten 50 Millisekunden. Das Hörurteil und das Verhalten auf physischer Android-Hardware bleiben eigene Prüfpunkte.

Im Chromium 156 mit Touch-Hochformat und 44,1-kHz-Audiokontext blieb der dekodierte Puffer nach einem schnellen Wechsel über Menü, Bauphase, Kampf und Boss von `cf4c6de` bei 26.107.176 Byte. Mit der Bereinigung beim Ende von Spuren und Effekten lag der Wert bei 20.462.384 Byte. Beide Messungen enthielten eine laufende Waldatmosphäre. Die Wiedergabe behielt Bossmusik und Waldatmosphäre ohne erneuten Download im Puffer.

Am 06.12.2026 dekodierte das Asset-Gate auf `4e43374` alle 102 MP3-Dateien mit insgesamt 1.448.376 Byte und 208,008 Sekunden. Die Chromium-Nachprüfung bei 412 × 915 Pixeln renderte alle 25 Turmgrafiken, löste den Synthese-Fallback bei beiden simulierten Dateifehlern aus und setzte das Spiel nach einem simulierten App-Wechsel fort. Bei 40 gleichzeitig lebenden Gegnern einschließlich Boss waren höchstens acht Effektstimmen und vier parallele Ladevorgänge aktiv. Der dekodierte Puffer erreichte im Test bis zu 23.773.320 Byte. In den jeweils rund zwei Sekunden langen Ausschnitten mit Ton lag das 95. Perzentil der Framezeiten bei 300 ms (1×) und 233 ms (2×). Die Werte beschreiben dieses synthetische Szenario auf dem Cloud-Rechner. Die manuell gestartete Vollregression für dieselbe Revision bestand. [GitHub Actions](https://github.com/imbaaalanced-dot/a/actions/runs/47706942667)

## Nachprüfung mit aktiver Steuerung

`TD2_BALANCE_SEEDS=23 node tools/verify-campaign-balance.cjs` spielt acht Kapitel mit drei Turmaufstellungen pro Karte durch. Die Simulation nutzt Joystickbewegung, Ausweichen, Seelenruf, die regulären Startressourcen und verdiente Essenz. Die Karte wird zu Beginn im isolierten Test geladen. Der taktische Algorithmus wählt Bauplätze und klickt auf einen der drei tatsächlich angebotenen Perks. Die Ergebnisse sind reproduzierbare Vergleiche für diese Aufstellungen.

| Stand | Läufe | Kapitelabschlüsse | Spielniederlagen | Laufzeitfehler |
| --- | ---: | ---: | ---: | ---: |
| `main` `d71dac8` mit `TD2_BALANCE_REF=d71dac8` | 24 | 10 | 1 | 13 |
| Kumulativer Audio-/Turmkandidat `8ba37d7` | 24 | 19 | 5 | 0 |

Die 13 Fehler auf `main` entstanden in Kasernenläufen. Turmstufe IV beziehungsweise V wurde auf aktive Miliz übertragen, obwohl der alte Kasernen-Katalog nur Stufe I bis III enthielt. Der Kandidat hat Werte und einen gültigen Animationspfad für alle fünf Stufen. Node prüft die tatsächliche Reichweite, den Angriffsschaden und den Cooldown der drei Kasernen-Spezialisierungen. Chromium prüft den Kauf bis Stufe V, die drei Spezialisierungen, 30 Einheitenzustände und den 80-Prozent-Verkauf im Desktop-, Touch-Hoch- und Querformat.

**Offene Balanceprüfung.** Der Kandidat erreichte in 22 von 24 Läufen Welle 20, darunter mit der gemischten Aufstellung auf der Hohensyburg. Alle drei Läufe der Hohensyburg endeten mit einer Niederlage. Der reine Fernkampfaufbau erreichte auf `main` Welle 14 und im Kandidaten Welle 10. Der separate Vergleich mit `TD2_BALANCE_LEVELS=5 TD2_BALANCE_PLACEMENT=lanes node tools/verify-campaign-balance.cjs` bewertet Bauplätze anhand der Boden- und Flugrouten. Mit zwei Seeds erreichten die sechs Läufe dort Welle 4 bis 16. Diese Stichprobe lässt offen, wie sich Ausrüstung und menschliche Entscheidungen auf die Gewinnquote auswirken.

### Hohensyburg mit aktiven Zuläufen · 03.12.2026

Auf Stand `664f0aa` verglichen wir drei Platzierungsstrategien mit denselben zwölf Szenarien aus vier Turmaufstellungen und den Seeds 23, 451 und 907. Die neue Strategie `active-routes` gewichtet die gerade aktiven Bodenrouten und berücksichtigt den Luftzulauf, sobald die aktuelle oder die nächste Welle Fluggegner enthält. Sie bevorzugt noch wenig abgedeckte Abschnitte einer Route und verwendet die Trefferregeln des Spiels für Fluggegner.

| Platzierung | Gemischt | Fernkampf | Kasernenlastig | Luftabwehr | Abschlüsse |
| --- | ---: | ---: | ---: | ---: | ---: |
| Nahe am Denkmal | 0/3 | 1/3 | 0/3 | 0/3 | 1/12 |
| Alle Routen von Beginn an | 1/3 | 1/3 | 0/3 | 3/3 | 5/12 |
| Aktive Zuläufe | 3/3 | 3/3 | 3/3 | 0/3 | 9/12 |
| Aktive Zuläufe mit Seeds 19, 307 und 827 | 3/3 | 3/3 | 1/3 | 0/3 | 7/12 |

Der gemischte Aufbau und der Fernkampfaufbau gewannen mit der neuen Strategie jeweils alle sechs Läufe. Beide begannen mit Bogen nordöstlich des Denkmals, Frost am westlichen Waldweg und Kanone am östlichen Waldweg. Die kasernenlastige Aufstellung gewann vier der sechs Läufe. Die auf Luftabwehr ausgelegte Aufstellung verlor bei dieser Platzierung an Welle 10 gegen den Bodenboss. Die ersten Fluggegner kommen in Welle 13.

Drei versuchsweise ergänzte Bauplätze senkten die Zahl der Abschlüsse mit den beiden bisherigen Strategien von sechs auf drei unter 24 Läufen. Das Experiment wurde verworfen. Die Ergebnisse begründen vorerst keine Änderung an Karte oder Turmwerten. Sie zeigen reproduzierbare Wege durch das Kapitel mit frischem Inventar, regulärer Essenz und regulären Perks. Die Erfolgsquote menschlicher Spielender bleibt offen.

```sh
TD2_BALANCE_LEVELS=5 TD2_BALANCE_SEEDS=23,451,907,19,307,827 \
  TD2_BALANCE_LOADOUTS=mixed,ranged,garrison,air-cover \
  TD2_BALANCE_PLACEMENT=active-routes node tools/verify-campaign-balance.cjs
```
