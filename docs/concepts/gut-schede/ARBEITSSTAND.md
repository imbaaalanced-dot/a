# Gut Schede – Das Flüstern im Wald

**Arbeitsstand: Vorproduktion, nicht spielbar.** Dieser Branch enthält einen ersten
Grottenkandidaten und eine technische Bestandsaufnahme. Das Bild ist nicht abgenommen,
nicht in den Renderer eingebunden und bildet keine fertige Levelkarte.

## Ausgangspunkt

- `main` bei Beginn: `1ed150e056af9d786bc54ba41de8989634798ae7`.
- #696 behandelt das Harkortturm-Finale; #697 Burg Blankenstein. Beide bleiben unverändert.
- ID 11 ist bereits für Burg Blankenstein belegt. Eine neue ID muss vor der Integration
  gegen die dann aktuellen Branches erneut geprüft werden.
- Canvas-Renderer: `dist/game.js`; Leveldaten und Wegetore: `dist/levels.js`;
  Levelgrafiken werden über `dist/asset-manager.js` geladen. Ein Beispiel für einen
  Boden-Cache findet sich in `dist/blankenstein-art.js`. Gegner durchlaufen unter anderem
  `dist/enemy-animations.js`; eine nur lokal für Gut Schede geltende Auswahl muss vor
  dem bestehenden Fallback greifen und alle fünf Aktionen sowie beide Blickrichtungen
  berücksichtigen.
- Entwicklerläufe sind in `game.js` gesondert behandelt, jedoch muss der gesamte neue
  Einstieg einschließlich Abschluss, Belohnung, Neustart und Speicherung geprüft werden.

## Geländegrundlage

Aus dem bereitgestellten Paket `Gut-Schede_Georeferenz_Leveldesign_v2.zip`:
Grotte ca. 51.400153 N, 7.392407 E, DGM1 am Mittelpunkt ca. 185,2 m NHN.
Route A (West/Südwest) ca. 393,5 m, 203,9 → 184,5 m NHN; B (Süd) ca. 124,2 m,
168,8 → 184,5 m; C (Nordost) ca. 115,1 m, 209,6 → 184,5 m. A und B treffen
sich ungefähr 22 m südwestlich der Grotte. Die Wege müssen aus dem gelieferten
GeoJSON/GPX übernommen und für das Spiel maßvoll komprimiert werden. DGM1 beschreibt
die Geländeoberfläche, keine architektonischen Details oder Eingangsrichtung.

Quellen: © OpenStreetMap-Mitwirkende, ODbL; GeoBasis NRW, DGM1, Datenlizenz
Deutschland – Zero 2.0 laut den Metadaten des bereitgestellten Pakets.

## Grafikprüfung und nächste Schritte

Der bisher nur privat vorliegende Grottenkandidat ist ein generierter Einzelasset-Entwurf anhand des Originalfotos.
Die unregelmäßige Silhouette und der Efeu sind erkennbar, aber die Felsausprägung,
Öffnung und Perspektive sind gegenüber dem Foto verändert. Eine Fotoübereinstimmung
oder technische Freigabe ist nicht belegt. Umgebungsassets, kompositorische Levelvorschau,
Kamera, Schatten, Anker und Mobile-Lesbarkeit fehlen.

Das Monsterpaket enthält 25 Aktionsstreifen mit je vier Frames. Bei der Sichtung der
markierten Kandidaten: Kettling-Angriff zeigt eine unstete Kettenlage; Waldwyrm-Angriff
enthält einen eingebrannten Effekt, der sich schwer getrennt steuern lässt; beim Wyrm
meldet der mitgelieferte Normalisierungsbericht für Angriff und Tod Randrisiken.
Keine der drei Animationen wurde korrigiert oder im Spiel geprüft.

## Prüfstatus

- Levelimplementierung, 20 Wellen, drei Routen, 12 Bauplätze: **offen**.
- Fotovergleich, Terrainprojektion und gesonderte transparente Einzelassets: **offen**.
- Spritestreifen, Assetmanifest und komplette Kampfsimulation mit beiden Helden: **offen**.
- Tests bei 320/360/412 px, Asset-URLs, Saves, Performance, Pflicht-CI: **nicht ausgeführt**.
- Physisches Android: **nicht ausgeführt**. Kein Merge und keine Veröffentlichung.
