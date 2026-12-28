# Hohensyburg und Goethestraße · Grafikprüfung für v0.98

[64 px](vergleich-64.png) · [128 px](vergleich-128.png) · [Archiv der beiden Originale aus e61224c](bisher/)

Links steht jeweils das bisherige Bild, rechts die neue Fassung. Oben ist die Hohensyburg, unten die Goethestraße. Die Vergleichsbilder zeigen gleiche Bildgrößen. Die folgenden Aufnahmen zeigen die tatsächliche Skalierung im Spiel.

| Kapitel | Vorher | Nachher | WebP bisher | WebP neu |
| --- | --- | --- | ---: | ---: |
| 5 · Hohensyburg | [Spielbild](vor-5.png) | [Spielbild](nach-5.png) | 62.192 Byte | 70.384 Byte |
| 6 · Goethestraße | [Spielbild](vor-6.png) | [Spielbild](nach-6.png) | 125.768 Byte | 104.694 Byte |

## Motiv und Lesbarkeit

Für jeden Ort entstand eine KI-Illustration auf Basis der bisherigen Spielgrafik und der im [Fotovergleich](../v096-orte/README.md) verlinkten Ortsansicht. Maßgeblich ist das [Grafik-Regelwerk](../../GRAFIK-REGELWERK.md). Die damaligen [Grafikreferenzen](../../graphics/LEVELDESIGN_REFERENCES_V5.md) bleiben als historischer Wegweiser erreichbar.

- **Hohensyburg, 512 × 608 px.** Der seitlichere Blick trennt die Pferdebeine besser voneinander. Die Krone und „18 JANUAR 1871“ bleiben über dem Bogen. Die rechte Nische mit Bismarck liegt außerhalb dieser stilisierten Linksansicht. Die Schrift ist bei kleinem Zoom kaum lesbar. Die rechte Galerieansicht blieb unverändert.
- **Goethestraße, 768 × 768 px.** Hellerer Stein hinter der sitzenden Figur hebt Helm und Mantel ab. Die beiden Pfeiler und die Giebelwand behalten ihre Anordnung. Die Figur ist eine freie Interpretation der Haltung.

Das alte Reiterdenkmal verdeckte den Bauplatz bei (1456, 1146). Das aktive Bild, sein Canvas-Ersatz und der Bodenschatten sind jetzt auf 60 % skaliert. Die Zeichenhöhe beträgt 324 statt 540 Welteinheiten bei gleicher Unterkante. Die Platzkoordinaten blieben gleich. Bei 0,82 Bodentiefe wurde für jeden leeren Bauplatz ein Bereich von 60 × 48 Projektionseinheiten mit dem aufrechten Bild verglichen (Alpha über 100 von 255). In Level 5 sank die Zahl der Überschneidungen von einer auf null, in Level 6 blieb sie bei null. Jeweils 14 Plätze geprüft. Ein Tipp auf den freigelegten Marker öffnete das Baumenü.

## Prüfungen

Chromium mit isoliertem Entwicklerprofil, Desktop 1366 × 768 und Touch-Emulation 412 × 915 bei DPR 1. Für die Spielbilder wurde die Baupause im Testprofil auf 15 Sekunden gesetzt. Die Canvas-Aufrufe bestätigten beide aktiven WebPs. Wellen 81 und 101 per Touch gestartet und jeweils den ersten Gegner geprüft.

Desktop- und Mobil-Pflichtlauf mit je 107 Spielprüfungen sowie Asset-Test bestanden. Zusätzliche Tests für beide Orte, Vorschauen, Galerie, Fallbacks, Cache, CDN, Gegneranimationen und Boss-Effekte bestanden. Zwei ältere Testannahmen wurden an den bereits aktiven Stand angepasst, den Cache-Schlüssel von levels.js und den Dateinamen der Linksansicht im Vorschautest.

Im mobilen Chromium-Profil wurden aus dem Plan aller 160 Wellen 4.036 Gegnerpositionen mit 14 Typen durch die Renderfunktionen geführt. Für die 16 Bosse wurden Phasen 1 bis 3 angefordert. Je fünf Zustandsanfragen für Ruhe, Lauf, Angriff, Treffer und Tod ergaben 20.340 erfolgreiche Zeichenaufrufe einschließlich möglicher Fallbacks. Dieser Test prüft die Renderpfade. Vollständig ausgespielte Kampagnen und eine Geräteabnahme für diesen Patch stehen aus.

## Lokale Stichprobe nach dem Patch

Chromium 156.0.8078.79 im Headless-Modus mit Touch-Emulation. Je ein Lauf ab dem ersten Gegner, sieben Gegner am Messende. Die Zeitwerte stammen aus aufeinanderfolgenden requestAnimationFrame-Zeitstempeln. Der JS-Heap wurde über CDP Performance.getMetrics (JSHeapUsedSize) vor und nach dem Zeitfenster abgefragt.

| Welle | Zeitfenster | Intervalle | Median | P95 | JS-Heap Anfang | JS-Heap Ende |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 81 | 5.016,5 ms | 298 | 16,7 ms | 16,8 ms | 5.237.952 Byte | 6.443.552 Byte |
| 101 | 5.016,4 ms | 296 | 16,7 ms | 16,8 ms | 5.297.708 Byte | 5.497.892 Byte |

Die Stichprobe erlaubt keine Aussage über den gesamten Speicherverbrauch, die Bildrate auf Android oder eine Leistungsänderung gegenüber dem vorherigen Stand.
