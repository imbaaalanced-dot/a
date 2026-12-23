# Monsterkandidaten zur Weiterbearbeitung

Die 25 Bildstreifen enthalten 116 Posen aus den vom Auftraggeber bereitgestellten Originaltafeln. Alle Dateien im Ordner `export/` sind **Entwürfe und nicht visuell abgenommen**. Sie sind nicht im Spiel registriert. Die Dateinamen beschreiben Figuren und Aktionen und legen keinen Schauplatz fest.

[Die Sichtprüfung](SICHTPRUEFUNG.md) nennt die konkreten Befunde je Figur. [vorschau.html](vorschau.html) öffnet eine lokale Animationsvorschau mit hellem, dunklem und kariertem Hintergrund. Die goldene Linie markiert den vorläufigen Anker. Einzelbilder lassen sich manuell durchschalten. `export/manifest.json` verzeichnet je Streifen Quelle, Ausschnitte, Maßstab, Anker und SHA-256. `quellen.json` hält die SHA-256-Prüfsummen und Schnittrechtecke der zwölf unbearbeiteten Ausgangstafeln fest. Originaldateien bleiben unverändert.

## Was vorbereitet ist

- Horizontale RGBA-PNG-Streifen mit 160 × 160 Pixel pro Zelle. Der vorhandene Renderer nutzt dieselbe Zellgröße und orientiert sich an y≈148. Die Lauf-Unterkanten wurden vorsichtig auf y=147 ausgerichtet. Helle Bildeffekte, Schatten und Gegenstände können den eigentlichen Fußpunkt verschieben.
- Ein konstanter Maßstab pro Figur über alle Serien, mit Ausnahme des Löwen. Seine kleiner gezeichnete Lauf- und Todestafel wird um Faktor 1,3 vergrößert, um die Größe an die Bossaktionen anzunähern. Die Ausrichtung pro Bild ist ein rechnerischer Vorschlag. Insbesondere Sterbe- und Flugposen brauchen eine gesonderte manuelle Ausrichtung.
- Fehlende Idle- und Trefferbilder sind nicht erfunden. Es werden nur die vorhandenen Aktionen exportiert. Es gibt keine Laufzeitintegration oder neuen Kampfwerte.
- Die automatische Freistellung benötigt in sämtlichen Serien Nachbearbeitung. Für den Läufer wird eine separate Maske verwendet, weil die andere Methode dort Körperteile fast vollständig entfernt. Die Abnahme erfordert jede Pose auf hellem und dunklem Grund sowie bewegte Übergänge. Die horizontale Richtung muss je Serie geprüft werden.

## Bekannte visuelle Grenzen

Die erste unabhängige Sichtprüfung fand Hintergrundreste am Tafeldieb und unter dem Skelett, im Lauf aus der Quelle ergänzte Hellebardenschäfte, reduzierte Hintergrundreste zwischen zusammengelegten Gargoyleflügeln und verringerte, noch raue Effektränder am Kultisten. Der isolierte matte Rest in Gargoyle-Flug 3 wurde entfernt. Der Geist wechselt zwischen Lauf und Angriff seine Gestalt und Ausrüstung. Beim Löwen wechseln die Blickrichtungen, eine Schwanzspitze ist im Ausschnitt unvollständig. Der Läufer nutzt zusätzlich eine auf seine dunklen Originale abgestimmte Farbabweichungsmaske. Sie erhält Körper und Angriffsbögen, lässt aber schwarze Schatten sowie Löcher zurück. Beim Brecher sind weitere Masken- und Übergangsprüfungen notwendig. Diese Liste ist kein Ersatz für die Sichtkontrolle aller 116 Posen.

## Reproduzieren

Die Quelle ist der vom Nutzer bereitgestellte Export. Benötigt wird dessen Ordner `sprites/`, ohne Änderungen an den Originalen. Die Metadaten prüfen die Quell-Prüfsumme, bevor Ausgaben erzeugt werden. Der Modell-Download `u2netp.onnx` aus [rembg releases](https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx) muss SHA-256 `309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8` besitzen. Das Modell gehört zu [U²-Net](https://github.com/xuebinqin/U-2-Net), dessen Repository eine Apache-2.0-Lizenz ausweist. Keine Online-Inferenz und kein kostenpflichtiger Dienst wird benötigt.

Die verwendete lokale Umgebung hatte Python 3, Pillow 13.0.0, NumPy 2.5.5, OpenCV 5.1.0 und ONNX Runtime 1.32.0. Identische Bytes können von Bibliotheks- und Plattformversionen abhängen. Nach dem Aufruf zuerst den Manifest-Hash der jeweiligen Ausgabedatei kontrollieren.

```sh
python3 tools/prepare-monster-candidates.py --source-dir /pfad/zum/export/sprites --model /pfad/zu/u2netp.onnx
python3 tools/align-monster-candidates.py
python3 tools/repair-skeleton-shaft.py --root artwork/monster-kandidaten --source /pfad/zum/export/sprites/skelett-komplett.webp --output artwork/monster-kandidaten/export/skelett-lauf.png
python3 tools/repair-gargoyle-wings.py --root artwork/monster-kandidaten --source /pfad/zum/export/sprites/gargoyle-komplett.webp --output artwork/monster-kandidaten/export/gargoyle-flug.png
python3 tools/refine-gargoyle-flight.py artwork/monster-kandidaten/export/gargoyle-flug.png artwork/monster-kandidaten/export/gargoyle-flug.png --manifest artwork/monster-kandidaten/export/manifest.json
python3 tools/refine-cultist-effects.py artwork/monster-kandidaten/export/kultist-angriff.png artwork/monster-kandidaten/export/kultist-angriff.png --manifest artwork/monster-kandidaten/export/manifest.json
python3 tests/monster-candidates.test.py
```

Der Test prüft Formate, Zellzahl, nicht leere Alphakanäle und die Prüfsummen. Eine Freigabe für den Spieleinsatz oder einen Nachweis flüssiger Bewegung stellt er nicht dar. Für eine spätere Integration müssen lokale Asset-Manager-Adressen, Animationszuordnung und Freigabe der Bewegungsserien gesondert umgesetzt werden.
