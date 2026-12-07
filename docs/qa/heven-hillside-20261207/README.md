# Heven Hangkomposition

Ausgangspunkt ist main 830952b einschließlich des gemergten PR #544. Die zwei Gesamtansichten und drei Detailfotos im Auftrag dienen als Referenz. Ein separater Analysebericht lag nicht vor. Die vier Vorgaben des Auftrags wurden als Arbeitsgrundlage verwendet.

![Vorher, Nachher und Originalreferenz](comparison.webp)

Die Referenz ist die kleinere, bereits dokumentierte Kopie derselben frontalen Gesamtansicht aus dem Fotoarchiv (kdwupper423048-1). Sie dient ausschließlich dem Vergleich. Neue Runtime-Assets wurden nicht angelegt.

## Prüfung

Chromium mit Android-Touch-Emulation, 390 × 844. Echter Kampagnenstart über startGame(8), anschließend mindestens vier reguläre Spawns und mindestens ein lebender Gegner innerhalb des gemeinsamen Bildausschnitts. Keine JavaScript-Fehler oder fehlenden Heven-Assets. Kamera für beide Aufnahmen auf x=1114, y=340 fixiert, Zoom 0,46. Für diese reproduzierbare Aufnahme ergänzt das Testwerkzeug einen Kamera-Hook ausschließlich in der ausgelieferten Testantwort.

- Treppe sitzt näher am Absatz, mit Gras an den Seiten. Die sieben Stufenkanten sind weiterhin relativ regelmäßig.
- Einfassung verbindet sich in der Kampagne mit der Sockelzone. Für die alten Endloswege wird sie 198 Welteinheiten zurückgesetzt, um den vorhandenen Freiraum zu erhalten.
- Schmalere Erdpfade und Bauplatzringe bleiben sichtbar. Gegner laufen in der dokumentierten Welle auf den vorhandenen Routen.
- Der große rechte Baum rahmt den Bildrand. Die vorhandenen Baumassets zeigen Herbstlaub, während die Originalreferenz überwiegend kahle Äste zeigt.

Node-Prüfungen heven-courtyard, heven-memorial-decor, heven-loop-paths, heven-inner-pads, witten-art-lifecycle und cache-busting bestanden. levels.js, Spielmechanik, Spawns und Balancing haben keine Änderungen. Physisches Android wurde nicht getestet.

![Vorher im Gefecht](before-wave-mobile.png)
![Nachher im Gefecht](after-wave-mobile.png)
