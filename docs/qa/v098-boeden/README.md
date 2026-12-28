# Böden und Umgebung der sechs realen Schauplätze

14.12.2026 · Für `81fd1bc` hat der Projektinhaber die Denkmäler positiv bewertet und die physische Android-Abnahme bestätigt. Dieser Folgepatch betrifft die Umgebung. Die Denkmäler, Bauplätze und Spiellogik bleiben erhalten.

Die Gestaltung orientiert sich am [Ortsvergleich](../v096-orte/README.md), dem [Grafik-Regelwerk](../../GRAFIK-REGELWERK.md), den [Level-Briefs](../../graphics/levels/README.md) und den [Projektfotos aus Heven](../../WITTEN_HEVEN_PHOTO_REFERENCE_20261126.md). Die früheren [Materialreferenzen](../../graphics/LEVELDESIGN_REFERENCES_V5.md) sind archiviert. Kies, Platten, Vegetation und Schatten sind gestalterische Annäherungen. Für die Spielbarkeit bleiben die vorhandenen Wegverläufe und Abstände maßgeblich. Einleitung und Labyrinth behalten ihre bisherigen Böden.

## Bildvergleich

Die Links zeigen echte Spielansichten vor der ersten Welle bei 412 × 915 CSS-Pixeln, links der Stand `81fd1bc`, rechts der Patch. Die Paare wurden als WebP gespeichert.

| Level | Sichtbare Änderung |
| --- | --- |
| [3 · Kirchende](3.webp) | Feinkörniger Asphalt an der Straße gegenüber dem Kirchhof. |
| [4 · Dorfkirche](4.webp) | Feinere Grasstruktur um Kirche, Löwe und Pflaster. |
| [5 · Hohensyburg](5.webp) | Bewaldeter Hang unter der Terrasse, gegliederte Brüstung und Stufenkanten. |
| [6 · Goethestraße](6.webp) | Steinplatten am Denkmal, Rosenbeete und schattiger Park. Keine zufälligen Mauern und Kerzen auf dem Asphalt. |
| [7 · Westhofen](7.webp) | Kiesweg und Vorplatz mit weicheren Rändern. Die zweite gestrichelte Straßenschicht über dem Weg entfällt. |
| [8 · Heven](8.webp) | Hellere Lichtung, Waldrand, Laub und schmale Kieswege. Beim direkten Start lädt der Boden jetzt auch ohne vorherigen Levelwechsel. |

Nur die Rasenkachel wurde neu erzeugt und integriert. Die [bisherige Kachel](bisher/meadow_patchy.webp) bleibt erhalten. Der WebP-Export mit 256 × 256 Pixeln belegt 30 762 statt 27 140 Byte. Die übrigen Materialien stammen aus dem Bestand. Die zusätzlichen Schatten werden beim Aufbau des Bodenpuffers gezeichnet.

![Rasen vorher und nachher bei 64 Pixeln](rasen-64.png)
![Rasen vorher und nachher bei 128 Pixeln](rasen-128.png)

## Prüfung

- Lokales Chromium mit isolierten Profilen im Entwicklermodus. Alle acht Kapitel per Direktstart geöffnet, die Bauphase für die Aufnahme auf 30 Sekunden gesetzt und jeweils per Touch bis zum Erscheinen des ersten Gegners gestartet. Zusätzlich die sechs realen Schauplätze bei 1366 × 810 Pixeln geprüft. Keine unbehandelten Seitenfehler in diesen Durchläufen.
- Heven im frischen Profil unter gleichen Startbedingungen vor und nach dem Patch geprüft. Der Zähler `TD2GroundV3.loadedCount` stieg von 0 auf 9. Die Zeichenaufrufe nutzten unter anderem Rasen, Waldboden und Kies. Der Regressionstest prüft das Nachladen und den Neuaufbau des Bodenpuffers.
- Lokal bestanden sind die beiden Gameplay-Läufe mit je 107 Prüfungen, die Asset- und Animationsprüfungen, die Kapitel-, Cache- und Straßentests sowie die Tests für Spielstand und Kapiteltransfer. Alle 160 Wellenpläne und die Bossphasen wurden automatisiert geprüft. Die Touch-Läufe decken den Einstieg je Kapitel ab.

## Messstichprobe

Chromium 156.0.8078.79, headless, mobile Emulation. Beginn nach Erscheinen des ersten Gegners, am Ende jeweils sieben Gegner. Je 300 Abstände zwischen `requestAnimationFrame`-Zeitstempeln über 5 016,5 ms. Der verwendete JavaScript-Heap stammt aus `Performance.getMetrics` (`JSHeapUsedSize`).

| Level und Welle | Median | P95 | JS-Heap vorher | JS-Heap nachher |
| --- | ---: | ---: | ---: | ---: |
| 6 · 101 | 16,7 ms | 16,8 ms | 5 988 052 B | 5 372 692 B |
| 8 · 141 | 16,7 ms | 16,8 ms | 4 034 240 B | 4 893 536 B |

Beide Stichproben betreffen den neuen Stand. Aus diesen Messungen lassen sich weder der gesamte RAM-Bedarf noch die Bildrate auf Android oder die Leistung bei großen Wellen ableiten. Die Abnahme der neuen Böden wurde anschließend in [PR #620](https://github.com/imbaaalanced-dot/a/pull/620) bestätigt.
