# v1.01 im Browser

Vergleich mit 6c42458 vor den parallelen Änderungen aus #664 bis #668. Die Tafeln zeigen den gemeinsamen Effekt. Westhofen bleibt der Einstieg. Die Kartennummern bezeichnen die internen IDs.

- [Karten](karten.webp) zeigt von links nach rechts jeweils vorher und nachher für 1–3, 4–6 und 7–9. Die Aufnahmen entstanden während der Überarbeitung vor dem letzten Banner- und Effektfix. Die Beleuchtung liegt im Geländecache. Wege, Denkmäler und Bauplätze bleiben an ihren Positionen.
- [Menü, Inventar und HUD](ui.webp) zeigt paarweise den Vergleich. Unten steht der Harkortturm bei 320 und 390 Pixel Breite. Die doppelte Bossmeldung über dem Turm entfällt.
- [Figuren vorher](vorher.webp) und [nachher](nachher.webp) zeigen die Canvas-Zeichenfunktionen in einer isolierten Szene mit festgelegten Positionen. Standbilder belegen keine vollständigen Animationszyklen.

Die Gegner sind wraith, runner, brute, guardian, archer, sapper, rootrunner, stoneguard, mistcaller, shadowwing, gargoyle, stormwing, uprooted und boss. Die letzte Reihe zeigt neben uprooted die Bossdarstellung für Harkort, Westhofen und Heven. Darunter stehen Bogen, Kanone, Magie, Riftlanze, Kaserne, Frost, Blitz und Gift mit je fünf Stufen sowie Marcel und Kim in vier Richtungen.

## Herkunft

[Inventar](archiv.csv) mit 2.507 Einträgen einschließlich 20 kodierter Quellen und 15 GLB-Modellen. SHA-256 kennzeichnet identische Inhalte, bei kodierten Quellen nach Entpacken. Ähnlichkeit ist ein Suchhinweis aus Graustufen-Differenzhashes mit höchstens vier abweichenden Bits auf transparent beschnittenen Vorschauen und zentralen Ausschnitten. Höhere Auflösung allein belegt keine höhere Qualität. Geladen bezeichnet lokale HTTP-Anfragen der Prüfungen. Referenziert bedeutet wörtlicher Pfad im Webcode. Dynamische Varianten können auch unter „Nutzung offen“ stehen. Daraus folgt keine Löschfreigabe.

- Git 04cf1e2 liefert Marcels Laufbogen unter hero/v101. Die bisherige Datei bleibt erhalten. Kim nutzt zusätzliche Schritt- und Bogensehnendarstellung sowie bestehende Effekte.
- Drive liefert drei WebPs für Kampagne, Endlos und Ladering unter menu/v101 sowie acht Streifen für Schuss und Ausbau von Bogen, Eis, Kanone und Riftlanze unter tower-fx-v5.
- Cloudinary wurde inventarisiert. Keine neuen Remote-Abhängigkeiten. Die bisherigen CDN-Varianten bleiben optional. Die lokalen Vergleiche sperren externe HTTPS-Anfragen.
- Drei PNG-Quellen für Bumerang, Eis und Projektile konnten nicht dekodiert werden. Kein direkter JS-Verweis auf diese Quelldateien gefunden. 38 historische und 24 Drive-Einträge bleiben ungeprüft. Ein Download lieferte HTML statt ZIP. Keine Änderung der Cloud-Originale.

## Prüfung und Grenzen

Die Harkort-Kampagne nutzt intern 33–36, lokal 1–4 und den Druckfaktor 1,8. Der Endlosmodus behält seine eigenen Wellen. Die Sichtprüfung berücksichtigt die linke obere Kameraecke. Nur eigene Funken kehren in den Pool zurück. Sprachwahl und Inventar werden mit gespeicherten Einstellungen geprüft.

165 lokale Prüfaufrufe einschließlich Wiederholungen einzelner Testdateien im Prüfplan. Anfangsfehler wurden einzeln nachgetestet, darunter 15 identische Simulationstraces und der Kasernenlauf nach Zeitüberschreitung. Heven wurde zusätzlich in Desktop- und Touch-Chromium mit Kapitelwechsel, Bossladen, Speicherfreigabe und Wiedereinstieg geprüft. [Harkort-Messungen](harkort.json) enthalten sechs emulierte Größen, Wellen, Touch-Ziele und Bannergrenzen. Die Bosswelle wurde gezielt gesetzt.

Für die Reproduktion dist auf Port 8777 bereitstellen. tools/verify-v101-browser.cjs prüft alle Karten, tools/v101-atlas.cjs benötigt einen vorhandenen Ausgabeordner als erstes Argument. tools/v101-load.cjs füllt die Szene in Heldennähe mit Läufern bis zur Obergrenze von 40 Gegnern und misst requestAnimationFrame bei 390 × 844 mit DPR 1. Das Skript erhöht Lebenspunkte und Maximalwerte ausschließlich im Testprofil, damit die Messung im Kampf bleibt. Die ersten beiden Messläufe forderten 48 Läufer an. Das Spiel begrenzt die aktive Zahl auf 40. Mit parallelen Browserarbeiten ergaben 303 Frames in 12.013 ms rund 25 FPS (p95 90,9 ms), ohne parallelen Browsertest 580 in 12.010 ms rund 48 FPS (p95 38,8 ms). Am Ende standen noch 39 bzw. 40 Gegner im Spiel.

Offen bleiben physisches Android mit 4 GB, RAM-Spitzen, Langzeitstabilität auf dem Gerät, sämtliche Übergänge und Bossphasen in Bewegung, vollständige visuelle Einzelabnahme der Archivvarianten und die nicht lesbaren Quellen. Kein Nachweis stabiler 60 FPS. Keine öffentliche Beta- oder Finalfreigabe.

## Ergänzende Laufzeitprüfung

Mit `node tools/v101-runtime.cjs` wurden drei getrennte Profile auf allen neun Karten geprüft. Marcel mit Touch lud 158 Bilder, Kim am Desktop 156 und Kim mit Touch und zusätzlichen Element-, Projektil- und Pflasteroptionen 157. Alle angeforderten Bilder wurden abgerufen. Keine erfassten Seitenfehler. Die Spalte „Canvas“ im Inventar bezeichnet 43 eindeutige Dateien mit beobachtetem drawImage-Aufruf über alle Profile. CSS-Hintergründe und indirektes Zeichnen über andere Canvas-Flächen werden dabei nicht vollständig erfasst. Bei 260 Dateien bleibt die Laufzeitnutzung offen. 62 Cloud- oder Drive-Dateien stimmen bytegenau mit geladenen oder referenzierten lokalen Bildern überein.

Für längere Messungen füllt `TD2_DURATION_MS=120000 node tools/v101-load.cjs` die Testwelle bis zur Obergrenze auf. Während der parallelen Bildprüfung ergab das 1.865 Frames in 120.065 ms (15,5 FPS, p95 176,5 ms). 95 Läufer wurden insgesamt erzeugt, am Ende waren 40 aktiv. Das 30-FPS-Ziel wurde unter dieser Cloud-Last verfehlt. Vorversuche mit Spielende oder Fähigkeitsauswahl sind für die Kampfleistung ungeeignet und wurden ausgeschlossen.
