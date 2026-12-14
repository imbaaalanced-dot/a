# Westhofen und Witten-Heven · Grafikprüfung für v0.98

[64 px](vergleich-64.png) · [128 px](vergleich-128.png) · [Unveränderte Originale aus 9876dfa](bisher/)

Links ist der bisherige Export zu sehen, rechts der neue. Oben steht Westhofen, unten Heven. Die Spielaufnahmen zeigen den Größenunterschied bei identischem Kamerazoom von 0,46.

| Kapitel | Spielbild vorher | Spielbild nachher | WebP vorher | WebP nachher |
| --- | --- | --- | ---: | ---: |
| 7 · Westhofen | [Tafeln](vor-7.png) | [Tafeln](nach-7.png) | 113.760 Byte | 118.794 Byte |
| 8 · Heven | [Anlage](vor-8.png) | [Anlage](nach-8.png) | 142.410 Byte | 99.906 Byte |

## Motive

Je ein KI-Entwurf auf Basis der bestehenden Grafik und der im [Ortsvergleich](../v096-orte/README.md) verlinkten Fotos. Die Fotos dienen als Referenz. Die Darstellungen bleiben stilisiert.

- **Westhofen, 900 × 600 px.** Der [Projektvorgabe](../../graphics/LEVELDESIGN_REFERENCES_V5.md) und den zwei Pressebildern folgend stehen die Tafeln außen. Das breite Mittelfeld ist leer und hat sechs Befestigungsspuren. Die Flügel stehen steiler. Die Seitenöffnungen bleiben transparent. Der dargestellte Zustand entspricht der Fotoreferenz. Der heutige Zustand vor Ort ist nicht unabhängig bestätigt.
- **Heven, 610 × 788 px.** Das tatsächlich geladene Bild enthält Pfeiler, Vorplatz und Treppe. Hellere Kanten betonen Kreuz und Querstreben. Die Tafel folgt der [Frontansicht 5](../../WITTEN_HEVEN_PHOTO_REFERENCE_20261126.md) mit „TREUE UM TREUE“, Herz und Anker. Im kleinen Spielbild bleibt die feine Schrift nur teilweise erkennbar.

## Bauplätze und Spielbetrieb

Die aufrechten Denkmäler überdeckten in Westhofen die Bauplätze bei (1356, 1356) und (1716, 1356), in Heven den Platz bei (1346, 1106). Für jeden Kampagnenplatz wurden die mittleren 60 × 48 Projektionseinheiten mit der Deckkraft der Spielgrafik verglichen, bei 0,82 Bodentiefe und Alpha über 100 von 255. Die Überdeckungen gingen von drei auf null zurück. Alle 34 Platzmitten bleiben frei. Die Prüfung umfasst leere Plätze. Westhofen zeichnet jetzt mit 300 × 200 statt 450 × 300 Welteinheiten, Heven mit 440 statt 650 Einheiten Höhe. Beide Treppenfüße behalten ihren Zeichenanker. Wege und Platzkoordinaten blieben gleich.

In Chromium liefen die Kapitel in isolierten Entwicklerprofilen mit 1366 × 768 und mit Touch-Emulation bei 412 × 915 CSS-Pixeln, DPR 1. Für die Aufnahmen wurde die Baupause im Testprofil auf 15 Sekunden gesetzt. Die Canvas-Aufrufe bestätigten die aktiven WebPs. Alle drei freigelegten Plätze öffneten per Tipp das Baumenü. Die Wellen 121 und 141 starteten per Touch, jeweils mit geprüftem erstem Gegner.

## Tests

- Beide lokalen Spieltests mit je 107 Prüfungen und der Asset-Test bestanden. Die Orts-, Cache-, CDN- und Animationsprüfungen sowie der Westhofen-Browsertest für Desktop und Touch bestanden. Den Bestandstest um Hevens aktive Anlage und die separate Ersatztreppe ergänzt.
- Drei ältere Testannahmen berichtigt. Westhofen erwartete einen überholten Cache-Schlüssel für levels.js. Zwei auf 9876dfa reproduzierte Heven-Fehler betrafen die vor v0.91 verwendeten Innenplätze und eine Mindestzahl von 19 Anfragen. Die Tests prüfen jetzt die vier zusätzlichen Plätze am Außenring und die 18 im Ladeszenario angeforderten Dateien einzeln.
- Acht automatisierte Heven-Durchläufe mit Kim und Marcel, zwei Strategien und 1× bzw. 2× erreichten das Kapitelende. Der Integrationstest für acht Kapitel prüfte Boss-Spawns und Freischaltungen. Ein separater Chromium-Renderlauf über 160 Wellenpläne führte für 4.036 Gegnerpositionen mit 14 Typen einschließlich 16 Bossen fünf Zustandsanfragen und bei Bossen drei Phasen aus. 20.340 Zeichenaufrufe einschließlich möglicher Ersatzdarstellungen erfolgreich. Eine vollständige manuelle Kampagne und ein physischer Android-Test für diesen Stand stehen aus.

## Lokale Stichprobe nach dem Patch

Chromium 156.0.8078.79 im Headless-Modus mit Touch-Emulation. Je ein Lauf ab dem ersten Gegner, sieben Gegner am Messende. Intervall zwischen aufeinanderfolgenden requestAnimationFrame-Zeitstempeln. JSHeapUsedSize aus CDP Performance.getMetrics zu Beginn und am Ende jedes Messfensters.

| Welle | Zeitfenster | Intervalle | Median | P95 | JS-Heap Anfang | JS-Heap Ende |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 121 | 5.016,4 ms | 296 | 16,7 ms | 16,8 ms | 5.324.088 Byte | 5.208.560 Byte |
| 141 | 5.016,5 ms | 299 | 16,7 ms | 16,8 ms | 5.448.480 Byte | 4.681.868 Byte |

Die Stichprobe erlaubt keine Aussage über den gesamten Speicherverbrauch, die Bildrate auf Android oder eine Leistungsänderung im Vergleich zum bisherigen Build.
