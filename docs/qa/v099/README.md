# Abschluss v0.98 und Beginn der Prüfung für v0.99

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
