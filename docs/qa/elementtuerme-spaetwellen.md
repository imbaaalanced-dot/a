# Elementtürme in späteren Kampagnenwellen

## Empfehlung für den Kampagnentest

Für den nächsten Praxistest empfehlen sich **14 Grundschaden für Frost und 10 für Gift** bei unveränderten Kosten von 40 und 45 Essenz. Blitz bleibt bei 24 Schaden für 60 Essenz. Der Vergleich untersucht nur die beiden Schadensänderungen. Die Preise und Blitzwerte wurden nicht variiert. Diese Empfehlung ist keine Freigabe zur Übernahme in die reguläre Kampagne.

In 324 direkten Vergleichen ergaben sich insgesamt sechs zusätzliche Siege. Der höhere Schaden löste die Probleme der reinen Elementverteidigung in den späteren Kapiteln nicht. Dort ist Gift mit Blitz und Magie die erfolgreichste der drei untersuchten Kombinationen mit Elementtürmen. Der [Folgetest mit Riftlanze und Magie](#frost-mit-riftlanze-und-magie) untersucht zwei Partner, die beide Fluggegner treffen.

## Ergebnisse aus 864 Einzelläufen

Die Tabelle zählt vollständig überstandene Wellen. Der erste Wert steht für die aktuellen Grundschäden 10 bei Frost und 7 bei Gift. Der zweite Wert steht für 14 und 10. Bei Teams ohne Frost und Gift genügt ein Referenzlauf je Aufstellung.

| Team | Sechs Türme, Kapitel I–VIII, je 72 | Mehr Türme, Kapitel V–VIII, je 36 |
| --- | ---: | ---: |
| Bogen, Kanone, Magie | 24 | 12 |
| Riftlanze, Magie, Kanone | 39 | 22 |
| Frost, Blitz, Gift | 3 → 6 | 0 → 0 |
| Frost, Blitz, Kanone | 12 → 13 | 0 → 0 |
| Gift, Blitz, Magie | 21 → 21 | 13 → 15 |

- In 216 Paaren mit sechs Türmen wechselten fünf Niederlagen zu Siegen und ein Sieg zu einer Niederlage. Bei 108 Paaren mit mehr Türmen kamen zwei Siege hinzu. Dies sind unterschiedliche Szenarien und keine unabhängigen Wiederholungen eines Zufallstests.
- In den 81 Paaren mit sechs Türmen und beobachteten Fluggegnern gelang keiner Elementaufstellung ein Sieg. Mit mehr Türmen stieg die Zahl der Siege bei Fluggegnern von acht auf neun. Alle neun gelangen mit Gift, Blitz und Magie. Der Austausch der Türme verändert mehrere Fähigkeiten zugleich. Der Einfluss der Luftabwehr allein ist damit nicht isoliert.
- Die reine Elementgruppe verlor mit sechs Türmen und bisherigen Werten 19-mal durch den Tod des Helden und 50-mal durch den Fall des Denkmals. Mit höheren Werten waren es 13 und 53. Die Gesamtzahl der Siege allein verdeckt diesen Unterschied.

## Versuchsaufbau

Das Werkzeug spielt mit der Kampflogik des Spiels in den Kapiteln I bis VIII jeweils die lokalen Wellen 10, 16 und 20. Es prüft, dass in beiden Bosswellen der vorgesehene Boss tatsächlich erscheint. Kapitel IX hat einen eigenen Wellenplan und gehört nicht zu diesem Vergleich.

| Welle | Ausbau aller sechs Türme | Budget in Essenz |
| --- | --- | --- |
| 10 | III | 700 |
| 16 | IV | 1 050 |
| 20 | V | 1 500 |

Für jedes Team stehen je zwei Türme jeder Klasse auf den sechs zulässigen Plätzen mit dem kürzesten Abstand zum Denkmal. Die drei Klassen wechseln reihum die Plätze. Innerhalb eines Vergleichspaars bleiben Plätze, Kosten und Ausbaustufen gleich. Zwischen Teams unterscheiden sich die tatsächlichen Kosten. Restessenz wird nicht ausgegeben.

Jede Welle beginnt separat mit frischem Helden ohne vorherige Beute und Perks. Der Held greift automatisch vom Startpunkt aus an. Es gibt keine aktiven Fähigkeiten, keine zusätzlichen Stat-Upgrades und keinen Nachbau. Die Testumgebung liefert bei Zufallsabfragen 0,5 und unterdrückt so kritische Treffer. Eine erfolgreiche Verteidigung setzt voraus, dass alle vorgesehenen Feinde besiegt wurden und Held und Denkmal noch leben.

Die Messung zeigt Unterschiede zwischen festen Aufstellungen. Die Ergebnisse sind keine Erfolgswahrscheinlichkeiten für einen regulären Kampagnendurchlauf.

Im zweiten Durchgang mit mehr Türmen wurden die nächstgelegenen neun Plätze in Kapitel V und zwölf Plätze in Kapitel VI–VIII belegt. Die Budgets wuchsen proportional mit der Turmzahl. Die Ergebnisse beider Durchgänge sind wegen des unterschiedlichen Kapitelumfangs nur innerhalb derselben Kapitel direkt vergleichbar.

## Reproduktion

Der [Balancetest](https://imbaaalanced-dot.github.io/a/?elemente=2&balance=1) und das Vergleichswerkzeug verwenden dieselben Turmwerte.

`node tools/compare-late-waves.cjs` schreibt die [Einzelergebnisse](elementtuerme-spaetwellen.csv) als CSV. Der Aufruf mit `--expanded` liefert die [zweite Messreihe](elementtuerme-ausbau.csv). Mit `node tools/compare-late-waves.cjs 3 7` lassen sich beispielsweise Kirchende und Westhofen einzeln vergleichen. Die Spalte `air` kennzeichnet Läufe mit beobachteten Fluggegnern. `ticks` zählt Simulationsschritte mit 1/60 s Eingabezeit einschließlich spielinterner Zeitlupe.

## Frost mit Riftlanze und Magie

**14 Frostschaden bleibt ein Testwert.** Von 72 festen Aufstellungen gewannen mit 10 Schaden 18 und mit 14 Schaden 19. In 69 Fällen blieb der Ausgang gleich. Für den nächsten Gerätetest sind die beiden Wellen in Westhofen und die Gegenprobe in Herdecke besonders aufschlussreich.

| Türme | Fluggegner beobachtet | Aufstellungen | Siege mit Frost 10 | Siege mit Frost 14 | Siege mit Kanone |
| --- | --- | ---: | ---: | ---: | ---: |
| 6 | Nein | 9 | 2 | 1 | 5 |
| 6 | Ja | 27 | 0 | 1 | 1 |
| 9 bzw. 12 | Nein | 9 | 6 | 6 | 8 |
| 9 bzw. 12 | Ja | 27 | 10 | 11 | 14 |

- **Westhofen, Welle 16**, sechs Türme, Rotation 0. Mit 14 Schaden überlebte das Denkmal mit 27,7 Lebenspunkten. Mit 10 Schaden fiel es nach 32 von 36 Gegnern.
- **Westhofen, Welle 20**, zwölf Türme, Rotation 2. Mit 14 Schaden blieben alle 500 Denkmalpunkte erhalten. Mit 10 Schaden fiel das Denkmal nach 40 von 41 Gegnern.
- **Goethestraße Herdecke, Welle 10**, sechs Türme, Rotation 1. Mit 14 Schaden starb der Held nach 25 von 27 Gegnern. Mit 10 Schaden überlebte er mit 55,1 Lebenspunkten. Das Denkmal blieb in beiden Läufen unbeschädigt. Die Messung zeigt keine Ursache für den Unterschied.

Die 144 zusätzlichen Einzelläufe verwenden den oben beschriebenen Aufbau für Kapitel V–VIII. Ab dem denkmalnächsten Platz wiederholt sich die Reihenfolge Riftlanze, Magie, Frost. Rotation 1 startet mit Magie, Rotation 2 mit Frost. Die Kanonenspalte verwendet die vorhandenen Referenzläufe mit Kanone auf dem Frostplatz. Die tatsächlichen Kosten der Kanone und des Frostturms unterscheiden sich auf Stufe III und V. Nur innerhalb der Frostpaare ist der Grundschaden die einzige veränderte Turmeigenschaft.

Frost trifft ausschließlich Bodenziele. Die Tabelle zählt Siege über ganze Wellen, keine Abschüsse von Fluggegnern. Aus den zwei zusätzlichen Siegen in gemischten Wellen lässt sich keine direkte Wirkung auf Flugziele ableiten.

### Messreihen reproduzieren

- [Sechs Türme](elementtuerme-frost.csv) mit `node tools/compare-late-waves.cjs --frost-support`
- [Neun oder zwölf Türme](elementtuerme-frost-ausbau.csv) mit `node tools/compare-late-waves.cjs --frost-support --expanded`

## Wie viel bringt das Einfrieren?

**Empfehlung für v1.00** – Die abgenommene Frostdauer bei 14 Grundschaden beibehalten. Ohne Einfrieren verlor das Team zwei zusätzliche Wellen. Eine um 50 % längere Dauer gegen normale Bodengegner brachte insgesamt keinen weiteren Sieg.

| Türme | Aufstellungen | Ohne Einfrieren | Abgenommene Dauer | Längere Dauer |
| --- | ---: | ---: | ---: | ---: |
| 6 | 36 | 1 | 2 | 3 |
| 9 bzw. 12 | 36 | 16 | 17 | 16 |
| Gesamt | 72 | 17 | 19 | 19 |

Nur in drei Aufstellungen änderte sich der Ausgang zwischen den Varianten.

- In Herdecke, Welle 10, sechs Türme, Rotation 1, überlebte der Held nur mit der längeren Dauer.
- In Westhofen, Welle 16, sechs Türme, Rotation 0, gewann das Team mit beiden Frostdauern.
- In Westhofen, Welle 20, zwölf Türme, Rotation 2, gewann es nur mit der abgenommenen Dauer. Bei längerem Einfrieren fiel das Denkmal nach 39 von 41 besiegten Gegnern.

Alle 216 Läufe verwenden die Aufstellungen mit Riftlanze, Magie und Frost aus dem vorigen Abschnitt. Der Frostturm hält Gegner kurz an. Die Verlangsamung des Magieturms bleibt in allen Varianten aktiv. Die Simulation ändert ausschließlich den Effekt nach dem direkten Treffer.

- `trial` verwendet die abgenommene Dauer von 0,55 / 0,65 / 0,75 Sekunden auf Stufe III / IV / V. Bosse erhalten ein Viertel davon. Alle 72 Referenzläufe stimmen in sämtlichen CSV-Feldern mit der vorigen Messreihe überein.
- `off` entfernt das Einfrieren auch bei Bossen.
- `long` multipliziert die Dauer bei normalen Gegnern mit 1,5. Bossdauer und die Sperrzeit von 2,5 Sekunden pro Ziel bleiben unverändert.

[Sechs Türme](frostdauer.csv) mit `node tools/compare-late-waves.cjs --freeze` und [mehr Türme](frostdauer-ausbau.csv) mit `node tools/compare-late-waves.cjs --freeze --expanded` reproduzieren. Die Varianten sind ausschließlich im Messwerkzeug verfügbar.

### Abgrenzung zur regulären Kampagne

`node tests/element-towers.test.cjs` prüft den Abschluss der Einleitung bei deaktiviertem Entwicklermodus. In beiden Elementtests bleiben die simulierten Speicherdaten unverändert und Kapitel 2 gesperrt. Im regulären Spiel lässt sich Kapitel 2 anschließend starten. Der Elementtest setzt in der Kampagne selbst das Kennzeichen `developerRun`. Der [Kampagnenlink](https://imbaaalanced-dot.github.io/a/?elemente=kampagne) aktiviert die drei Türme mit den abgenommenen Werten und lässt den Entwicklermodus unverändert. Bei widersprüchlichen Parametern hat ein isolierter Test Vorrang.

Der automatisierte Test prüft die Bossbelohnung, die Freischaltung von Kapitel 2, die Restaurierung und den Wechsel in den Endlosmodus und zurück. Mit aktiviertem Entwicklermodus bleibt auch beim Kampagnenlink der Spielstand unverändert. Der Abschluss wird im Test ausgelöst. Die Prüfung umfasst keinen vollständigen Durchlauf aller Wellen.
