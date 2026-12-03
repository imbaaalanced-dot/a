# Startup-Größenbasis – 03.12.2026 (v0.97)

Referenz: main-Commit `85fba07c4cc8d3c67ca2235c5f74077a2c1f68b7`.

Alle 81 statischen JS/CSS-Referenzen in dist/index.html wurden aus exakt diesem Commit über die GitHub-Dateischnittstelle abgerufen; UTF-8-Länge pro Datei gemessen. Keine fehlgeschlagenen Dateiabrufe in den vollständigen Teilmessungen.

| Gruppe | Dateien | Bytes |
|---|---:|---:|
| JavaScript | 62 | 649603 |
| CSS | 19 | 195088 |
| HTML | 1 | 47690 |
| Gesamt | 82 | 892381 |

Größte Einzeldateien: game.js 166872; menu.css 41800; loot.css 31254; loot-ui.js 31062; church-art.js 30525; loot.js 27288 Bytes. game.js umfasst ca. 25,7 % des statischen JS-Volumens.

Dies sind Quelltextgrößen, keine tatsächlichen HTTP-Übertragungsgrößen und keine Speicher- oder FPS-Messungen. Bilder, Audio und dynamische Requests sind nicht enthalten. Der vollständige Gzip/Brotli-Lauf ist wegen fehlender lokaler Git-Netzverbindung noch offen.

## Nächster Schritt

1. Vollständigen Checkout mit `node tools/audit-startup-size.cjs --json` messen.
2. Separates, nicht veröffentlichtes Produktionsartefakt mit einem etablierten JS/CSS-Minifier erzeugen; keine Änderung lesbarer Originale. Klassische Script-Reihenfolge, globale Schnittstellen, CSS-Kaskade und Versionsschlüssel unverändert halten.
3. Unkomprimiert, Gzip, Brotli und tatsächliche HTTP-Größen getrennt vergleichen. Erst danach Browser- und Mobile-Regressionen sowie Startzeit/Framezeit messen. Keine pauschale Einsparungs- oder FPS-Garantie.
4. Kein Merge eines Runtime-Patches ohne Pflicht-CI und Browsernachweis. Keine Änderung von Spielständen, Ansturm, Cloudinary oder Release-Status in dieser Messung.
