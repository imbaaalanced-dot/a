# Alpha v0.99 · Abschluss am 16.12.2026

Der Projektinhaber hat nach der AUTO-Korrektur beide betroffenen Wellen auf Android als bestanden bestätigt (Kirchende 4, Westhofen 2). Der damit verbundene Releaseblocker ist geschlossen. Die Bestätigung enthält keine Gerätewerte oder exakte Build-ID. Eine dauerhaft erreichte Mindestbildrate lässt sich daraus nicht ableiten.

## Gemeinsame Prüfung

- PASS · Kapitel I–VIII. Der Integrationstest hat 4 036 Gegner in 160 Wellen erzeugt. Die Regression für Bossphasen, Geschwindigkeit, Pause, Kapiteltransfer und persistierte Freischaltungen bestand.
- PASS · Kapitel IX. Der erweiterte Test nach dem Übergang aus Heven prüft jetzt die vier Wellen 33–36 mit 44, 52, 58 und 64 Gegnern. Geprüft sind Fluggegner, der ruhende Südzugang in Welle 35, der Boss in Welle 36, Freischaltung und Endlosstart bei 37. Die Tests entnehmen Gegner nach der Erzeugung und simulieren den Wellenabschluss. Sie belegen keine 164 vollständig ausgespielten Kämpfe.
- PASS · Desktop und Mobilkonfiguration mit je 107 Gameplay-Prüfungen, Asset- und Menütests, Cache-Schlüssel, alle neun Kapitelstarts per Touch und separate Vorschau. Die Ober- und Untergrenzen des Zeichentests bleiben unverändert. Ein fester Zufallsstartwert im Testprofil macht dessen Kampflast wiederholbar.

## Bildvergleich und Rückfall

Aus dem Quellstand `72128c6` wurde das Verzeichnis dist separat aus Git extrahiert und die Startseite mit dessen vollständiger Build-ID über tools/stamp-build-metadata.cjs rekonstruiert. Die Datei entsprach bytegenau der bisherigen HTTPS-Startseite (Pages-Commit `b8332fd`). Zwei getrennte lokale Server lieferten Rückfallstand und Kandidat aus. Die einzige Änderung in dist ist die Alpha-Kennung.

Chromium 156 mit Touch, 412 × 915 CSS-Pixel, frisches Entwicklerprofil pro Kapitel. Die Bildpaare folgen zeilenweise der Kapitelreihenfolge. Jeweils links der Rückfallstand, rechts v0.99. Denkmäler, Wege und Bedienflächen zeigten keine sichtbaren Verschiebungen. Nach der Aufnahme wurde in allen 18 Starts die erste Welle angetippt und der erste Gegner beobachtet.

![Neun Spielansichten im paarweisen Vergleich](neun-level.webp)

Die folgenden Einträge beschreiben frühere Prüfschritte. Für den Freigabestand gilt die Zusammenfassung oben.

## Historischer Prüfstand vom 14.12.2026

14.12.2026 · Die Alpha übernimmt die Spielgrafiken und Spiellogik aus `726d4cf`. In der Spielauslieferung ändert sich ausschließlich die Versionsangabe auf v0.98. Die separate Menüvorschau behält v0.95.

## Abnahme und Kampagne

Der Projektinhaber bestätigte die physische Android-Abnahme für `81fd1bc` und anschließend die Böden für `726d4cf` in [PR #620](https://github.com/imbaaalanced-dot/a/pull/620). Für die neue Kennung liegen keine separaten Gerätemessungen vor.

- Lokal je 107 Gameplay-Prüfungen auf Desktop und in der mobilen Konfiguration sowie die Assettests bestanden.
- `node tests/campaign-20-integration.test.cjs` erzeugte 4 036 Gegner in 160 Wellen über die Spielfunktion. Geprüft wurden Typ, gültige Position, positive Lebenspunkte, die ersten Gegner der 16 Bosswellen und der Kapitelabschluss. Der Test entnimmt jeden Gegner sofort. Die Kämpfe werden dabei nicht ausgespielt.
- In allen acht Kapiteln Pause und Fortsetzen sowie die normale Geschwindigkeit geprüft. Kapitel 1 bleibt bei 1×, ab Kapitel 2 maximal 2×. Die ergänzenden Tests für Bossphasen, Wellenpläne, Kapiteltransfer, erneutes Laden der Freischaltungen und ungültige Daten bestanden.

## Bildvergleich für v0.99

Je Zeile zwei Kapitel in Spielreihenfolge, jeweils links der Bodenpatch und rechts die Alpha v0.98. Chromium mit Touch bei 412 × 915 CSS-Pixeln, isolierte Entwicklerprofile, Bauphase vor der ersten Welle. Keine sichtbaren Verschiebungen an Denkmal, Wegen oder Bedienflächen. Anschließend erschien nach dem Antippen der Wellentaste in allen acht Kapiteln der erste Gegner.

![Kapitel 1 bis 8 im paarweisen Vergleich](vergleich.webp)

## Rückfallprüfung

Als Rückfallstand dient der bestätigte Build `726d4cf` mit Pages-Commit `135bb1b`. Vor der Veröffentlichung wurde dessen index.html mit dem vollständigen Quell-SHA über `tools/stamp-build-metadata.cjs` lokal rekonstruiert und per `cmp` bytegleich mit der HTTPS-Antwort verglichen. Alle übrigen Dateien in dist sind gegenüber diesem Stand unverändert.

Die isolierte lokale Auslieferung mit rekonstruierter Startseite und unveränderten Spieldateien meldete den erwarteten Build. Kapitel 8 und 1 starteten per Touch bis zum ersten Gegner. Für v0.99 bleibt die abschließende Prüfung des gemeinsamen Release-Kandidaten offen. Eine öffentliche Beta erfordert eine eigene Freigabe.

## Offener Android-Blocker · Einbrüche in Kirchende und Westhofen

In den beiden Geräteaufnahmen vom 14.12.2026 zeigt das Spiel zeitweise 3–4 FPS. In Westhofen bei etwa 29 s meldet das HUD 3 FPS, DRAW 233,5 ms und SIM 14,5 ms. Die konkrete Ursache der hohen Zeichenzeit ist offen. Die Grafikoption der Aufnahmen ist unbekannt.

Ein nachgewiesener Fehler betrifft die Entlastung in AUTO. Auf dem Stand `e06895d` verwarf die Regelung jedes Intervall über 200 ms. Bei dauerhaft 4 Bildern pro Sekunde konnte dadurch kein Messfenster voll werden. Der Patch begrenzt den Beitrag eines langsamen Intervalls auf 200 ms. Bei weniger als 12 berechneten FPS reichen mindestens sechs Intervalle und eine Sekunde Messzeit. Pausen, ausgeblendete Seiten und Lücken über einer Sekunde unterbrechen die Messung. Die bisherigen Grenzen für Auflösung und Erholung bleiben erhalten.

### Kontrollversuch

In Chromium mit Touch, 360 × 800 CSS-Pixeln und DPR 3 jeweils Kapitel 3 und 7 starten und die erste Welle antippen. Nach dem ersten Gegner in einer lokalen Testkopie den Regler mit leerem Fenster und 17 Zeitstempeln von 10 000 bis 14 000 ms in Schritten von 250 ms aufrufen. In beiden Kapiteln blieb der Canvas vorher bei 252 × 560 und wechselte nach der Korrektur auf 176 × 392 Pixel. Die Spielwelt kann dabei vorübergehend weicher wirken. Der Test verwendet künstliche Zeitabstände und misst keine Geräte-FPS. Die Reglerfälle sind per `node tests/adaptive-mobile-resolution.test.cjs` wiederholbar.

Vor Freigabe auf dem betroffenen Android-Gerät mit AUTO und sichtbarer Telemetrie Kirchende Welle 4 und Westhofen Welle 2 erneut vergleichen. FPS, P95, DRAW und SIM bei vergleichbarer Gegner- und Effektzahl prüfen. Das Ziel von 30 FPS ist noch nicht belegt.

### Kirchende · Sichtfeld und Zeichenaufwand

Nach #622 wurde in Chromium mit Touch-Emulation bei 360 × 800 CSS-Pixeln und DPR 3 derselbe Spielzustand kurz nach dem ersten Gegner mit und ohne Sichtfeldprüfung gezeichnet. Die Aufnahme der Canvas-Pixel erfolgte vor dem nächsten Simulationsschritt. Bei fünf Kamerapositionen waren alle RGBA-Werte paarweise identisch. Am Startpunkt entfielen von 49 Bild- und 90 Strichaufrufen in den beiden Umgebungsebenen 17 Bild- und 36 Strichaufrufe. Der Bildrand berücksichtigt Kamerawackeln, teilweise sichtbare Wurzeln und die unterschiedlichen Grenzen von Atlas und Ersatzgrafik.

Die Zeiten für Gruppen von jeweils 20 Zeichenläufen schwankten stark. Beim anschließenden Einzelvergleich mit synchronem Auslesen eines Pixels nach jedem Bild (je 40 Durchläufe, abwechselnd A/B/B/A) lagen die mittleren beiden Messwerte bei 3,5 und 3,5 ms ohne bzw. 3,6 und 3,6 ms mit Sichtfeldprüfung. Das belegt weniger Zeichenbefehle, aber keinen Zeitgewinn für das Gesamtbild. Ein separater Versuch mit kleinerem Quellrechteck für Westhofen sparte keinen Zeichenaufruf und wurde verworfen. Die Geräteprüfung beider Level bleibt offen.

### Westhofen · Kampflast und FPS-Anzeige

Auf `4338256` wurde im isolierten Chromium-Test die zweite Welle von Kapitel 7 (122) nachgestellt. Dafür wurden sechs Läufer und fünf Geister über die Spielfunktion erzeugt, vor dem Denkmal positioniert und zusammen mit einem Magieturm der Stufe 5 und 54 Effekteinträgen gezeichnet. Die Simulation war während des Vergleichs angehalten. Bei 360 × 800 CSS-Pixeln mit Touch und DPR 3 hatte der Canvas 252 × 560 Pixel. Die zwei mittleren Messwerte der ersten 24 Zeichenläufe einschließlich synchroner Ein-Pixel-Abfrage lagen bei 2,6 und 2,7 ms. Damit ließ sich der Einbruch aus der Android-Aufnahme nicht reproduzieren. Dieser Versuch ist wegen der zusätzlichen Pixelabfrage und des anderen Geräts nicht direkt mit DRAW vergleichbar.

Bei eingeschalteter FPS-Anzeige wird DRAW jetzt für dasselbe Berichtsfenster in drei Teile zerlegt. Angezeigt werden Mittelwerte pro gezeichnetem Bild in Millisekunden. Die Messung erfasst JavaScript-Zeit einschließlich möglicher Wartezeiten des Browsers. Daraus lässt sich keine reine GPU-Zeit ableiten.

| Anzeige | Inhalt |
| --- | --- |
| MAP | Boden, Umgebung, Bauplätze, Eingänge und Beute bis zur Sortierung |
| OBJ | Sichtbarkeit, Sortierung, Denkmal, Held, Gegner, Türme und Einheiten |
| REST | Baumkronen, Geschosse, Partikel, Schadenstexte, Bauvorschau und Randanzeigen sowie verbleibende Zeit im Zeichenabschnitt |
| AUTO / LOW / HIGH | Aktueller Grafikmodus und tatsächliche Pixelmaße des Zeichenpuffers beim Anzeigen |

Die Werte werden unabhängig gerundet. Bei deaktivierter Anzeige entfallen die beiden zusätzlichen Zeitabfragen. Es gibt keinen neuen Speicher- oder Netzwerkpfad. Die Anzeige wurde lokal in Kapitel 3 bei 320 × 640 und in Kapitel 7 bei 360 × 800 CSS-Pixeln mit Touch ein- und ausgeschaltet. Für den Gerätevergleich die Anzeige schon vor der betroffenen Welle einschalten und bis nach dem Einbruch sichtbar lassen.

## 15.12.2026 · Speicher und FPS-Verlauf

Der gemeldete Android-Praxistest für den Harkortturm betrifft `573b1f6` vor dieser Änderung. Die Geräteprüfung für Kirchende und Westhofen bleibt offen. Die Alpha trägt weiter die Kennung v0.98.

### Messung auf Android

1. Im Menü die Grafik auf **STANDARD** (intern AUTO) stellen, **FPS** einschalten und mit 1× spielen.
2. In Kirchende Welle 4 (44) und in Westhofen Welle 2 (122) jeweils mindestens einige Sekunden mit Gegnern spielen.
3. In der Pause **FPS-Verlauf der letzten Wellen** öffnen. Je Ort einen Screenshot mit Auflösung, Tempo, E, FX und Zeitwerten sichern. Ist die gesuchte Welle noch nicht aufgeführt, länger im Kampf messen. Nach Möglichkeit bei vergleichbarer Gegner- und Effektzahl erneut messen.

Pro Welle bleibt das langsamste vollständige Messfenster nach FPS erhalten, für höchstens drei Wellen. Die Fenster überlappen sich nicht und enden ab zwei Sekunden mit dem nächsten gezeichneten Bild. P95 ist die 95. Perzentile der Bildabstände in diesem Fenster. SIM enthält die Simulationszeit aller Aufrufe je gezeichnetem Bild, DRAW und die drei Zeichenabschnitte sind ebenfalls Mittelwerte pro Bild in ms. E und FX sind die jeweiligen Maxima. Die Live-Anzeige hat ein anderes Zeitfenster.

Bauphase, Pause, Hintergrund, Wellenwechsel, Wechsel von Auflösung, Tempo oder Grafikmodus sowie Lücken über einer Sekunde unterbrechen die laufende Messung. Vollständige Fenster bleiben beim Fortsetzen erhalten. Levelneustart und Abschalten der Anzeige löschen den Verlauf. Keine Übertragung, keine Speicherung im Spielstand.

### Technische Prüfung

- Die Kapitel 3 und 4 hatten je eine eigene Bodenfläche mit 1536 × 1536 Pixeln. Beim Verlassen wird nur die zugehörige Zeichenfläche auf Breite null gesetzt und ihre Referenz freigegeben. Der Test lässt die andere Fläche bestehen und prüft das erneute Anlegen bei Rückkehr.
- Westhofen nutzt auf niedriger Touch-Stufe 300 × 200 statt 900 × 600 Pixel für die zusätzlich erzeugte Denkmalkopie. Die WebP-Quelle, Position und Größe in der Spielwelt bleiben gleich. Ein Wechsel zu hoher Qualität erzeugt wieder die volle Auflösung. Der lokale Bildvergleich mit 252 × 560 Canvas-Pixeln zeigt dieselbe Position und freie seitliche Bauplätze.
- Rechnerische RGBA-Größen bei vier Byte pro Pixel sind 9 MiB je Boden und rund 0,23 statt 2,06 MiB für die Denkmalkopie. Dies sind keine Messungen des Geräte-RAM oder eines FPS-Gewinns.
- Wiederholbar mit den Node-Tests `tests/terrain-polish.test.cjs`, `tests/level67-single-image-owner.test.cjs` und `tests/cpu-render-profiling.test.cjs`. Der kontrollierte Test mit 250 ms Bildabstand muss 4 FPS und P95 von 250 ms erhalten, auch wenn sich die Bildrate danach erholt. Der Chromium-Test `tools/verify-game-cold-start-browser.cjs` öffnet den Verlauf in einem separaten Touch-Profil und setzt das Spiel fort.

### 16.12.2026 · Laufende Kämpfe und Zugriff nach der Niederlage

Auf `0e3db31` blieben Messwerte nach einer Niederlage im Speicher, waren aber nur über die dann unerreichbare Pause einsehbar. Das Ergebnisfenster zeigt bei eingeschalteter FPS-Anzeige denselben aufklappbaren Bericht, sobald mindestens ein vollständiges Messfenster vorliegt. Vor dem Neustart oder der Menürückkehr öffnen. Beim Neustart wird der Verlauf gelöscht. Es entsteht kein zusätzlicher Spielstand.

#### Vergleich auf dem Ausgangsstand

Chromium 156, isolierte Touch-Profile, 360 × 800 CSS-Pixel, DPR 3, AUTO 252 × 560, 1×. Im lokalen Entwicklerlauf wurde direkt vor dem Wellenstart die Wellen-ID mit zugehöriger Gegnerzahl gesetzt. In Westhofen stand ein Magieturm der Stufe 5 auf dem denkmalnächsten Bauplatz, in Kirchende kein Turm. Die normale Simulation lief bei stehendem Helden bis zur Niederlage. Diese Lastprobe prüft die Messfunktion. Sie bewertet weder Spielbalance noch reale Android-Leistung.

| Fall | Erzeugte Gegner | Max. gleichzeitig / Effekte im Lauf | Langsamstes vollständiges Fenster | Gegner / Effekte im Fenster |
| --- | ---: | ---: | ---: | ---: |
| Westhofen 2 (122) | 17 / 17 | 15 / 29 | 58,0 FPS · P95 16,8 ms | 8 / 0 |
| Kirchende 4 (44) | 15 / 15 | 15 / 30 | 59,0 FPS · P95 16,8 ms | 13 / 17 |

Die Laufspitzen wurden pro Animationscallback abgefragt. Der Bericht erfasst nur das langsamste vollständige Messfenster je Welle. Die Zeit mit den meisten Effekten kann außerhalb dieses Fensters liegen.

#### Regression

- PASS in separaten Touch-Läufen bei 320 × 640 und 360 × 800. Nach einem vollständigen Fenster den Denkmalverlust im Testprofil auslösen, Bericht antippen und neu starten. Der Bericht erscheint nach der Niederlage und der neue Lauf beginnt ohne alte Messwerte. Bei abgeschalteter Anzeige bleibt der Bericht nach Heldenverlust verborgen.
- Automatisierter Ablauf in `tools/verify-game-cold-start-browser.cjs`. Ergänzend prüft `tests/cpu-render-profiling.test.cjs` die Fensterauswahl.
- Zum Zeitpunkt des Tests war die Gerätefreigabe gesperrt. Die Nachprüfung wurde anschließend bestätigt. Grafikqualität, Wellen, Freischaltungen und Ansturm bleiben unverändert.
