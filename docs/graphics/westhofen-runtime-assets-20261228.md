# Westhofen Runtime-Assets · Quellenprotokoll 28.12.2026

Stand: 28.12.2026  
Status: Integriert. Im Spiel geprüft in Chromium (Desktop 1366×800 und Portrait 412×915). Physisches Android bleibt offen.  
Regelwerk: [`docs/GRAFIK-REGELWERK.md`](../GRAFIK-REGELWERK.md)

Die Dateien stammen aus dem freigegebenen Runtime-Paket vom 28.12.2026. Kontaktbogen und Kachelproben wurden nicht ins Repository übernommen. Bytegleiche Wiederverwendungen verweisen auf vorhandene Dateien.

| Datei | Maße | Verwendung | Quelle | Urheber | Datum | Motiv | Zustand | Lizenz | Freigabe | Sichtung |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `dist/assets/westhofen/westhofen-memorial-style2-v5.webp` | 900×600 RGBA | Denkmal, Ersatz für v4. Zeichenmaß 300×200, Anker unverändert. | Freistellung aus dem freigegebenen Denkmal-Entwurf | Projektgrafik | 28.12.2026 | Kriegerdenkmal Westhofen, Front | Spielzustand nach Diebstahl 20.07.2026, leere Mitteltafel | Eigene Projektgrafik, keine Fremdvorlage | Asset-freigegeben | Agent, 28.12.2026 |
| `dist/assets/westhofen/westhofen-plaza-flagstone-v1.webp` | 256×256 RGB | Platzpflaster um das Denkmal | Generiert aus dem Level-Entwurf, nahtlos gemacht | Projektgenerierung | 28.12.2026 | Vorplatzpflaster | Illustrativ | Eigene Projektgrafik | Asset-freigegeben | Agent, 28.12.2026 |
| `dist/assets/westhofen/westhofen-sidewalk-slabs-v1.webp` | 256×256 RGB | Gehwegplatten Level 7 | Generiert aus dem Level-Entwurf, nahtlos gemacht | Projektgenerierung | 28.12.2026 | Gehwegplatten | Illustrativ | Eigene Projektgrafik | Asset-freigegeben | Agent, 28.12.2026 |
| `dist/assets/westhofen/westhofen-steps-v1.webp` | 247×142 RGBA | Treppe südlich vor dem Sockel | Prop-Bogen, freigestellt | Projektgenerierung | 28.12.2026 | Zugangstreppe | Illustrativ | Eigene Projektgrafik | Asset-freigegeben | Agent, 28.12.2026 |
| `dist/assets/westhofen/westhofen-stone-wall-v1.webp` | 286×92 RGBA | Niedrige Feldsteinmauer nördlich des Gehwegs | Prop-Bogen, freigestellt | Projektgenerierung | 28.12.2026 | Feldsteinmauer | Illustrativ | Eigene Projektgrafik | Asset-freigegeben | Agent, 28.12.2026 |
| `dist/assets/westhofen/westhofen-bus-stop-v1.webp` | 286×214 RGBA | Bushaltestelle | Prop-Bogen; Glas umgefärbt | Projektgenerierung | 28.12.2026 | Haltestelle Westhofen Denkmal | Illustrativ | Eigene Projektgrafik | Asset-freigegeben | Agent, 28.12.2026 |
| `dist/assets/westhofen/westhofen-bench-v1.webp` | 164×106 RGBA | Parkbank | Prop-Bogen, freigestellt | Projektgenerierung | 28.12.2026 | Bank | Illustrativ | Eigene Projektgrafik | Asset-freigegeben | Agent, 28.12.2026 |
| `dist/assets/westhofen/westhofen-bus-stop-sign-v1.webp` | 52×198 RGBA | Haltestellenschild ohne Schrift | Prop-Bogen, freigestellt | Projektgenerierung | 28.12.2026 | Haltestellenschild | Illustrativ | Eigene Projektgrafik | Asset-freigegeben | Agent, 28.12.2026 |
| Kirchende-Atlas, Laternenzelle | Atlas 1536×1024 | Laternen an den bisherigen Positionen | `dist/assets/kirchende/environment-atlas-style2-v1.webp` | Bestehende Projektgrafik | Bestand | Laterne | Runtime | Eigene Projektgrafik | Bereits integriert | Agent, 28.12.2026 |
| `dist/assets/westhofen/pilot/hornbeam.webp` | 800×273 RGBA | Hecke, unverändert | vorhandene Datei, nicht erneut abgelegt | Bestehende Projektgrafik | Bestand | Hainbuche | Runtime | Eigene Projektgrafik | Bereits integriert | Agent, 28.12.2026 |
| `dist/assets/harkortberg/baum-v2.webp` | 320×321 RGBA | Herbstbaum, unverändert | vorhandene Datei, nicht erneut abgelegt | Bestehende Projektgrafik | Bestand | Herbstbaum | Runtime | Eigene Projektgrafik | Bereits integriert | Agent, 28.12.2026 |
| `dist/assets/westhofen/westhofen-tree-green-reuse.webp` | 328×321 RGBA | Grüner Laubbaum in der gemischten Bepflanzung | Ausschnitt aus dem Kirchende-Atlas, auf Höhe 321 skaliert | Bestehende Projektgrafik | 28.12.2026 | Grüner Laubbaum | Runtime | Eigene Projektgrafik | Asset-freigegeben | Agent, 28.12.2026 |
| `dist/assets/harkortberg/busch-v2.webp` | 208×135 RGBA | Busch, unverändert vorhanden | vorhandene Datei, nicht erneut abgelegt | Bestehende Projektgrafik | Bestand | Busch | Runtime | Eigene Projektgrafik | Bereits integriert | Agent, 28.12.2026 |
| `dist/assets/menu/level-gallery/level-07-westhofen-v2.webp` | 1280×720 RGB | Kapitelgalerie | Export aus dem freigegebenen Level-Entwurf v8 | Projektgrafik | 28.12.2026 | Westhofen-Übersicht | Konzeptlook mit eingezeichneten Bauplatzmarkern | Eigene Projektgrafik | Asset-freigegeben | Agent, 28.12.2026 |

Wiese, Kieswege und Asphalt bleiben `meadow_patchy`, `memorial_gravel` und `urban_asphalt`. `?westhofen=classic` lädt weiter `westhofen-memorial-style2-v4.webp` und die bisherige Bodengestaltung.
