# Elementtürme im Kampagnentest

**Empfehlung für den nächsten Spieltest** – Blitz bei 60 Essenz und 24 Grundschaden belassen. Frost bei 40 Essenz mit 14 statt 10 Grundschaden und Gift bei 45 Essenz mit 10 statt 7 ausprobieren. Die höheren Werte sind ausschließlich im Vergleichswerkzeug hinterlegt. Kosten und Spielwerte im veröffentlichten Test bleiben erhalten.

## Einleitung, erste Welle

Für jeden der sieben direkt schießenden Türme lief die erste Kampagnenwelle mit ihrem Startbudget von 90 Essenz einmal je Bauplatz. Der Held blieb am Start und griff automatisch an. Alle 140 Läufe endeten mit neun besiegten Gegnern. Ohne Turm blieben 398,6 von 500 Denkmalpunkten übrig. Damit lässt sich hier die Schutzwirkung vergleichen, aber keine Siegquote vorhersagen.

| Stufe I | Essenz | niedrigste HP | mittlere HP | höchste HP | Plätze ohne Schaden |
|---|---:|---:|---:|---:|---:|
| Bogen | 25 | 422,4 | 477,0 | 500 | 3/20 |
| Magie | 46 | 445,4 | 480,2 | 500 | 5/20 |
| Kanone | 35 | 422,4 | 472,9 | 500 | 2/20 |
| Riftlanze | 58 | 445,4 | 480,8 | 500 | 5/20 |
| Frost | 40 | 411,0 | 458,0 | 487,0 | 0/20 |
| Blitz | 60 | 445,4 | 478,6 | 500 | 2/20 |
| Gift | 45 | 420,2 | 462,8 | 489,2 | 0/20 |

In 40 zusätzlichen Läufen stieg das Mittel bei Frost auf 463,4 und bei Gift auf 468,3 HP. Beide blieben selbst mit diesen höheren Schadenswerten unter dem Mittel des Bogenturms. Die Wahl des Bauplatzes beeinflusste das Ergebnis stärker als die Änderung des Schadens. Die Stärke von Kombinationen und die Wirkung in späteren Kapiteln bleiben offen.

## Angriffsmuster auf Stufe V

Summe der verlorenen Gegner-HP pro Sekunde, auf eine Nachkommastelle gerundet. Der erste Gegner steht 100 Einheiten vom Turm entfernt. Die enge Gruppe besteht aus fünf Geistern mit Abstand 30 und dem anvisierten Gegner in der Mitte. In der Reihe liegen die fünf Geister jeweils 100 Einheiten auseinander, der anvisierte Gegner steht am Anfang. Beide Formationen verlaufen quer zur Schussrichtung.

| Turm | Einzelziel | Gruppe | Reihe | Boss | Flugziel |
|---|---:|---:|---:|---:|---:|
| Bogen | 59,3 | 59,3 | 59,3 | 54,4 | 59,3 |
| Magie | 71,0 | 71,0 | 71,0 | 66,9 | 71,0 |
| Kanone | 67,1 | 238,9 | 110,1 | 67,1 | 0 |
| Riftlanze | 96,1 | 286,0 | 155,7 | 88,7 | 96,1 |
| Frost | 27,7 | 27,7 | 27,7 | 26,6 | 0 |
| Blitz | 69,1 | 191,7 | 191,7 | 66,5 | 69,1 |
| Gift | 34,4 | 107,0 | 34,4 | 31,5 | 0 |

Blitz erreicht über Sprünge auch weit entfernte Nachbarn. In der engen Gruppe ist die Riftlanze stärker. Frost hielt das Einzelziel in 23,2 % der Prüfschritte eingefroren, den Boss in 7,0 %. Dieser Zusatznutzen hängt im Spiel von der übrigen Verteidigung ab. Mit 10 Grundschaden erreichte Gift auf Stufe V in der Gruppe 152,9 Schaden pro Sekunde.

## Reproduktion

Vom Repository-Stamm aus ausführen.

```sh
node tools/compare-element-towers.cjs
node tools/compare-element-towers.cjs --experiment
```

Der erste Ausgabeblock misst Stufe I, III und V mit der echten Kampflogik in der Testumgebung. Die Ziele stehen still und haben 100 000 HP. Der Held schießt hier nicht. Jeder Lauf umfasst 1 200 Schritte zu 1/60 Sekunde einschließlich der Zeitlupe bei Bosstreffern. Restgift nach dem Messfenster zählt nicht. Die Kaserne mit ihren Einheiten ist ausgenommen. Der zweite Block verwendet die beweglichen Gegner der ersten Welle. Für beide Blöcke liefert der Zufallsgenerator im Testkontext konstant 0,5, wodurch unter anderem kritische Treffer entfallen.
