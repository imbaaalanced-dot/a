# Kirchende und Fluggegner · 11.12.2026

Links steht der Renderer aus `1df6f24`, rechts die überarbeitete Fassung. Der Entwicklerlauf platziert sechs Gegner für den Bildvergleich in Level 3. Die Fluggegner sind für den Test eingesetzt. Die Wellen bleiben unverändert. Treffer und Posen können sich zwischen den Aufnahmen zeitlich unterscheiden.

![Chromium 390 × 844, links vorher und rechts nachher](kirchende-actors-20261211.webp)

## Quellen und Auswahl

Die zwölf farbigen PNGs aus dem TD2-Bestand in Cloudinary stimmen per MD5 mit den namensgleichen Google-Drive-Originalen überein. Das [Packwerkzeug](../../tools/pack-kirchende-actors.cjs) enthält Versionsnummern, Prüfsummen und Ausschnitte. Im Spiel werden ausschließlich die drei lokalen WebP-Exporte für diese Posen verwendet. Die vorhandenen V5-Animationsexporte zeigten fast schwarze Masken, fehlerhafte Maßstäbe und Bodenlinien. Der Tod des Nebelrufers war dem Master des Entwurzelten zugeordnet.

![Von links nach rechts Nebelrufer, Steinpanzer und Entwurzelter. Von oben Stand, Lauf, Angriff und Tod.](kirchende-poses-20261211.webp)

| Figur | WebP | Raster | Größe |
| --- | --- | --- | ---: |
| Steinpanzer | stoneguard-poses-v5.webp | 160 × 640 | 30.938 B |
| Nebelrufer | mistcaller-poses-v5.webp | 384 × 640 | 55.140 B |
| Entwurzelter | uprooted-poses-v5.webp | 384 × 640 | 54.356 B |

Die Fußlinie liegt bei 148 von 160 Pixeln je Zeile. Breite Zellen geben Stab und Effekten Platz. Die vier Posen je Figur verwenden die Bewegung, Trefferreaktion und das Ausblenden des Renderers. Es sind keine einzeln gezeichneten Zwischenbilder. Bei Fehlern übernimmt die lokale Animationskette. Die Dateien werden beim ersten Einsatz angefordert und mit der Levelgruppe freigegeben.

Alle 15 alten Flug-URLs lieferten HTTP 404. Bei den Cloudinary-IDs ist die Dateiendung Teil des Namens. Die unter den vollständigen URLs geprüften Streifen waren ebenfalls schwarze Masken. Die farbigen Sturmgeist-Quellen wechseln zwischen Humanoid und Vogel. Schattenflügler und Gargoyle behalten die lokalen Lauf- und Richtungsanimationen. Der Sturmgeist verwendet das vorhandene blaue Einzelsprite mit Schweben und Kampfreaktionen.

## Nachprüfung

- `node tools/pack-kirchende-actors.cjs` exportiert die Posen aus den versionierten PNGs mit ImageMagick 6 und curl.
- `python3 tests/assets.test.py` prüft RGBA, Rand, Budget und Farbe bei 64 und 128 Pixeln. `node tests/enemy-art-v5-strips.test.cjs` prüft 14 Typen, fünf Zustände, Ersatzgrafiken und die lokale Flugdarstellung.
- `node tools/verify-kirchende-actors.cjs URL AUSGABEORDNER` prüft Chromium 390 × 844 mit Touch sowie 1280 × 800. Für den Vergleich setzt man zusätzlich `TD2_ART_BASE=1df6f24`. Optional ist `TD2_CHROMIUM_PATH` der Pfad zur Chromium-Datei.
- Im Test wurden vor Spielbeginn keine der vier Dateien angefordert. Danach wurde jede einmal geladen und im Canvas verwendet. Android-Hardware, GPU-Speicher und lange Spielsitzungen bleiben ungeprüft.
