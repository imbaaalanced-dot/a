# Kapitel VII · Harkortturm in Wetter (Ruhr)

Verbindliche Grafikregeln: [`docs/GRAFIK-REGELWERK.md`](GRAFIK-REGELWERK.md). Brief: [`docs/graphics/levels/07-harkortturm.md`](graphics/levels/07-harkortturm.md). Die Level-ID bleibt 9. Ältere Texte nannten Harkort Kapitel IX; in der aktuellen Reise `DenkmalLevels.route` ist Harkort Kapitel VII, Blankenstein Kapitel VIII.

Die Kamera blickt von der trockenen Wiese zum Turm. Die Vorlagen zeigen einen quadratischen Steinsockel, einen hellen Schaft, die offene Krone mit vier Dächern und hinter dem Weg einen Baumgürtel vor dem Harkortsee. Die Lage ist angenähert. Für das Hochformat sind See und Baumgürtel in der Tiefe angepasst. Der südliche Angriffspfad über die offene Wiese und die Bauplätze sind spielerische Ergänzungen.

## Karte und Fortschritt

Die beiden Waldwege erreichen die Terrasse von Westen und Osten. Der Wiesenweg mündet am Querweg in die östliche Treppe. Der Renderer verwendet für alle Angriffswege dieselben Punkte wie die Simulation in `dist/levels.js`. Die 15 Bauplätze erlauben maximal zwölf Türme. Startkapital sind 380 Essenz.

Nach Heven startet Welle 33. Ab Welle 34 kommen Fluggegner aus dem Norden. In Welle 35 pausiert der südliche Zugang. Welle 36 hat einen Boss, die Fortsetzung beginnt mit 37. Spielstände, Freischaltung und Wellenzählung bleiben erhalten.

Das kompakte HUD zeigt die lokalen Wellen 1 bis 4. In der Bauphase nennt es die aktiven Bodenwege, den Zugang des Bosses und die Luftangriffe. Die Siegtafel verwendet das Kapitelbild aus der Reise und zählt die verteidigten Denkmäler anhand des Spielstands. Nach Harkort geht es zu Burg Blankenstein (Kapitel VIII der aktuellen Reise); das separate Endlosangebot setzt Harkort bei Welle 37 fort.

## Ladeverhalten

- `DenkmalAssets.levelAssets[9]` enthält die sechs Ortsgrafiken. Turm, Landschaft und Terrasse stammen aus V3, Baum, Busch und Bank aus dem dazugehörigen V2-Satz. Die Versionsnummern bezeichnen Einzeldateien.
- Der Start wartet auf alle sechs Bilder. Der Boden wird auf einer Fläche mit 1536 × 1536 Pixeln vorbereitet. Der Turm wird separat aufrecht gezeichnet. Beim Verlassen gibt das Spiel die Fläche und die Bildreferenzen frei. Der HTTP-Cache des Browsers bleibt erhalten.
- Galerie und Android-Chronik beziehen die Vorschau über dieselbe URL. Die fünf abgelösten Dateien liegen unter `archive/level9-before-v3/` außerhalb von `dist/`.
- Im bisherigen Stand forderte der Startcode das Denkmal von Level 1 bereits im Menü an. Ein Timer konnte weitere Kapitelbilder vorladen. Beides entfällt. Der allgemeine Landschaftsrenderer wird in Kapitel IX übersprungen.
- Andere Kapitel behalten ihre eigenen Ersatzgrafiken. So verwendet Heven beim normalen Start die vollständige Anlage. Der separate alte Denkmal-Sprite und die einzelne Treppe dienen dort der Ersatzdarstellung. Der gemeinsame Atlas für mehrere Spielfiguren bleibt erhalten.

## Prüfungen

`node tests/level8-boot.test.cjs` prüft den Übergang von Heven, die sechs Bildanforderungen, Wegabstände, Bauplätze, Welle 36, Endlosfortsetzung und Freigabe. `node tools/verify-game-cold-start-browser.cjs` protokolliert in frischen Chromium-Profilen die Kapitelgrafiken und prüft das erste Bild auf Desktop und im Touch-Hochformat. Eine Touch-Emulation ist kein Test auf einem physischen Android-Gerät.
