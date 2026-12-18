# Elementtürme in späteren Kampagnenwellen

## Empfehlung für den Kampagnentest

Für den nächsten Praxistest empfehlen sich **14 Grundschaden für Frost und 10 für Gift** bei unveränderten Kosten von 40 und 45 Essenz. Blitz bleibt bei 24 Schaden für 60 Essenz. Der Vergleich untersucht nur die beiden Schadensänderungen. Die Preise und Blitzwerte wurden nicht variiert. Diese Empfehlung ist keine Freigabe zur Übernahme in die reguläre Kampagne.

In 324 direkten Vergleichen ergaben sich insgesamt sechs zusätzliche Siege. Sie löste die Probleme der reinen Elementverteidigung in den späteren Kapiteln nicht. Dort ist Gift mit Blitz und Magie die erfolgreichste der drei untersuchten Kombinationen mit Elementtürmen. Für die nächste Beurteilung von Frost bietet sich eine Kombination mit Riftlanze und Magie an, da beide auch Fluggegner treffen.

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
