# Gut Schede – Das Flüstern im Wald

**Arbeitsstand: Vorproduktion, nicht spielbar.** Der Branch enthält Gelände- und
Wegeentwurf, einen 20-Wellen-Entwurf sowie Grafik- und Animationskandidaten. Nichts
davon ist in den Renderer eingebunden oder für ein Deployment abgenommen.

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

[Projektionsdaten und Bauplatzkandidaten](layout-kandidat.json) · [Höhen- und Wegeübersicht](layout-hoehen-kandidat.png) · [Quellrouten](routen-quellen.geojson).
Die Projektion nutzt die gelieferten Knoten, einen tatsächlichen gemeinsamen A/B-Abschnitt
und ein kurzes ergänztes Stück vom Pfadende zur Grottenmitte. Der lange Westweg wird
in Ost-West-Richtung progressiv komprimiert, Nord-Süd im festen Maßstab: dies ist
**nicht maßstabsgetreu** und muss im Hochformat auf Lesbarkeit geprüft werden.
Zwölf Plätze sind nur geometrisch und über ein 5 × 5 m großes DGM-Fenster vorgefiltert;
die Höhe in diesem Fenster schwankt maximal 1,2 m. Das ist keine Gewässer-,
Bewuchs-, Begehbarkeits- oder Fundamentprüfung. Die geplante Sicherung gegen Bäche,
Überdeckung und problematische Hanglagen ist offen.

Quellen: © [OpenStreetMap-Mitwirkende, ODbL](https://www.openstreetmap.org/copyright);
GeoBasis NRW, DGM1, Datenlizenz Deutschland – Zero 2.0 laut Paketmetadaten.

## Grafikprüfung und nächste Schritte

Ein zweiter transparenter Grottenentwurf wurde anhand des Originalfotos generiert und
als WebP-Kandidat unter `source-art/gut-schede/kandidaten/` abgelegt. Er zeigt die
asymmetrische, efeubewachsene Felsform. Perspektive, konkreter Fußanker, Größenvergleich
im Renderer und die Ähnlichkeit zum Foto bleiben offen. Das private Originalfoto wird
nicht in diesem öffentlichen Branch gespeichert. Umgebungsassets, kompositorische
Levelvorschau, Schatten und Mobile-Lesbarkeit fehlen.

Das Monsterpaket enthält 25 Aktionsstreifen mit je vier Frames. Bei der Sichtung der
markierten Kandidaten: Kettling-Angriff zeigt eine unstete Kettenlage; Waldwyrm-Angriff
enthält einen eingebrannten Effekt, der sich schwer getrennt steuern lässt; beim Wyrm
meldet der mitgelieferte Normalisierungsbericht für Angriff und Tod Randrisiken.
Für alle drei wurden neue PNG-Master erzeugt, auf 4 × 160 bzw. 4 × 256 px normiert
und als transparente WebP-Kandidaten abgelegt. Der Wyrm-Angriff hat keinen eingebrannten
Slash. Prüfsummen, Zellen, Alpha-Ränder und ungefähre Fußpunkt-Hüllkurven sind geprüft;
ein [Vergleich](gegner-vergleich-kandidat.png) zeigt alte und neue Einzelbilder.
Übergänge zwischen Animationen, Bewegung und beide Blickrichtungen im echten Renderer
sind nicht geprüft; deshalb bleiben alle drei Kandidaten zurückgestellt.

## Prüfstatus

- Levelimplementierung: **offen**. Ein isolierter 20-Wellen-Entwurf, drei projizierte Routen und zwölf nicht freigegebene Platzkandidaten sind vorhanden.
- Fotovergleich im Spiel, Gewässerprüfung, visuelle Geländeausarbeitung und weitere Einzelassets: **offen**.
- Spritestreifen, Assetmanifest und komplette Kampfsimulation mit beiden Helden: **offen**.
- Projektion, Geometrietest, Assetdateien und Desktop-/mobile Basisregressionen lokal geprüft. Tests für Gut Schede bei 320/360/412 px, Asset-URLs, Saves, Performance und Pflicht-CI sind **offen**.
- Lokaler Playwright-Test scheiterte am fehlenden Chromium-Programm; Cloud-Browser erreichte den lokalen Server nicht.
- Physisches Android: **nicht ausgeführt**. Kein Merge und keine Veröffentlichung.

## Reproduzierbarkeit

- `python3 tools/gutschede_prepare_layout.py <DGM1.tif> <layout.json>` verwendet
  das gelieferte 1-m-DGM und `gdaltransform`; `tools/gutschede_layout_preview.py`
  erzeugt daraus die diagnostische Höhenkarte. Voraussetzungen: Pillow, NumPy,
  GDAL und Matplotlib. Die Projektion ist ein Entwurf, keine Bauprüfung.
- `tools/gutschede_export_kandidaten.sh` konvertiert die vier neu generierten
  PNG-Master in die geprüften WebP-Kandidaten. Herkunft, Maße, Pivots und Hashes
  stehen in `source-art/gut-schede/kandidaten/manifest.json`.
- `node tests/gutschede-geodata.test.cjs`, `node tests/gutschede-wellenplan.test.cjs`
  und `python3 tests/gutschede-kandidaten.test.py` prüfen die Entwurfsdaten.
  Der Wellenplan unter `prototypes/gut-schede/` ist nicht im Spiel verdrahtet.
  Insbesondere braucht der als schneller Elitegegner vorgesehene Geisterhirsch
  noch eine passende lokale Engine-Abbildung und Balanceprüfung.
