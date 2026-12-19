# Elementtürme im Kampagnentest

[Spieltest](https://imbaaalanced-dot.github.io/a/?elemente=1) · [Erster Entwurf](../v100-elemente/128.png) · [64 px](64.png) · [128 px](128.png) · [256 px](256.png)

![Frost, Blitz und Gift von Stufe I bis V](128.png)

Frost trägt eine breite Eiskrone. Beim Blitz liegen die Entladungen zwischen zwei Kupferleitern. Gift ist am runden Kolben mit grüner Flüssigkeit erkennbar. Stufe I bis V verlaufen in jeder Zeile von links nach rechts.

## Herkunft und Export

- Drei mit ImageGen erzeugte, transparente [Originalbögen und Generierungsanweisungen](../../art/originals/element-towers-v1/). Die Stilvorlage bestand aus Magieturm, Riftlanze und Kanonenturm der Stufen I, III und V aus dem V5-Bestand.
- Je Bogen die fünf größten zusammenhängenden Motive im Alphakanal isoliert, damit benachbarte Teile der versetzten Reihen außerhalb des Exports bleiben. Proportional skaliert und mittig auf 512 × 512 px gesetzt. Der letzte sichtbare Bildpunkt liegt auf Zeile 488. Die Sterne zeichnet das Spiel separat.
- [Manifest mit SHA-256 und Alphagrenzen](../../../dist/assets/element-towers-v1/manifest.json). Die 15 WebPs belegen zusammen 841 684 Bytes als Dateien. Im Test werden drei Einstiegsbilder vorgeladen, weitere Stufen bei Bedarf. Während des Ladens bleibt die vorige Stufe sichtbar. Ohne verfügbare Bilddatei bleibt die bisherige Canvas-Zeichnung als Rückfall erhalten.
- Der sichtbare Schuss beginnt an der Krone, zwischen den Elektroden bzw. am Flaschenhals. Das Spiel berechnet die Treffer weiterhin auf der bisherigen Flugbahn.

## Prüfung vor dem Merge

Chromium mit [Desktop 1366 × 810](desktop-welle.png) und Touch-Emulation 412 × 915 in der Einleitung. Für die Aufnahmen wurden Essenz und Bauzeit im Testlauf erhöht. Am Desktop wurde der Held an die Bauplätze versetzt, gebaut mit 6–8 und E, ausgebaut mit Q. Für die Touch-Prüfung wurden Bauplätze und Optionen angetippt.

- [Stufe I](mobile1.png), alle zwölf Ausbauten bis [Stufe V](mobile5.png) und [Start der ersten Welle](mobile-welle.png) geprüft. In beiden Browserkonfigurationen für alle 15 Dateien den tatsächlichen Aufruf von `drawImage` beobachtet. Keine JavaScript-Ausnahme.
- Beim Neuladen ohne Testparameter fünf reguläre Bauoptionen und keine Anforderung aus `assets/element-towers-v1/`.
- Desktop- und Mobilspieltests sowie Assettests bestanden. `node tests/element-towers.test.cjs` prüft zusätzlich die Ladeübergänge und den unveränderten simulierten Schuss. Der bisherige V5-Bestand wurde mit den Turm- und Effekttests geprüft.
- Der Projektinhaber bestätigt den Sichttest der drei Türme und die Nachprüfung der Bauplatzauswahl auf einem physischen Android-Gerät als bestanden. Weitere Geräteangaben und Messwerte wurden nicht übermittelt.
- Die Abstimmung von Kosten und Wirkung sowie die Integration in die reguläre Kampagne bleiben offen.
