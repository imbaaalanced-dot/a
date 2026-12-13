# v0.97 · Wege in Einleitung und Labyrinth

Vergleich mit 0beb54b. Beide Szenen stammen aus dem Spiel in Chromium mit Touch-Emulation, 412 × 915 CSS-Pixeln und DPR 1. Die Vergleichsbilder zeigen den Einstieg aus derselben Kameraposition im isolierten Entwicklermodus.

| Kapitel | Ausgangsstand | Neue Darstellung | Blick zum Eingang |
| --- | --- | --- | --- |
| Einleitung | [Vorher](vor-1.png) | [Nachher](nach-1.png) | [Welle](welle-1.png) |
| Labyrinth | [Vorher](vor-2.png) | [Nachher](nach-2.png) | [Welle](welle-2.png) |

Die Steinringe werden vor dem Pflaster gezeichnet. Dadurch bleiben die vier Zufahrten des Monolithen und die inneren Knicke der Spirale durchgehend sichtbar. Die Pflasterfugen waren durch gegenläufige Versätze nur zwei Welteinheiten lang. Sie laufen jetzt 16 Einheiten quer zur jeweiligen Strecke. Die Eingangspfeiler flankieren den ersten Wegabschnitt. Im Labyrinth führte die bisherige Orientierung zur Kartenmitte zu einer diagonalen Stellung am waagerechten Eingang.

Die Hintergrundzeichnung bleibt auf einer zwischengespeicherten Zeichenfläche von 1536 × 1536 Pixeln. Der Test style2-maps prüft die Zeichenreihenfolge, die Fugenlängen, die Ausrichtung der Pfeiler, ihren Abstand zu den Bauplätzen und die Wiederverwendung des Hintergrunds. Wege, Kollisionen, Torpositionen und Bauplätze bleiben unverändert.

Die lokalen Pflichtläufe und die Tests style2-maps, style2-ground, map-polish-v410, reference-ground-v3, ground-late-load, cache-busting, touch-build, campaign-20-wave-plan und intro-tutorial bestanden. Der Projektinhaber bestätigte am 13.12.2026 die bestandene physische Android-Abnahme für `fd93b65`. Angaben zur RAM-Größe, zu einzelnen Wellen und Messwerten liegen nicht vor.

Für die Wellenbilder wurde der Startknopf per Touch betätigt und der Held per Joystick nach Nordwesten bewegt. Im laufenden Spiel waren bei der Stichprobe vier Gegner in Welle 1 und drei in Welle 21 aktiv.
