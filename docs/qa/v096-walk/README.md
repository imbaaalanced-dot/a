# v0.96 · Lokaler Ersatz für den Laufatlas

Der Projektinhaber meldete die Tests des veröffentlichten Stands f7f0a6b aus PR #611 als bestanden. Für diese Rückmeldung liegen keine separaten Gerätewerte vor. Die folgenden Tests betreffen den anschließenden Patch.

Chromium mit 412 × 915 CSS-Pixeln, Touch-Emulation und isoliertem Entwicklerprofil. In Kapitel 1 wurden Runner, Archer, Brute, Guardian, Rootrunner und Sapper über die Spielhooks platziert. Für die Fehlerfälle blockierte Playwright die angegebenen Dateien. Die V5-Anfragen im Vergleichslauf wurden mit zuvor heruntergeladenen Originalstrips beantwortet.

| Spielaufnahme | Beobachtung |
| --- | --- |
| [Vorher, Hauptatlas blockiert](vorher.png) | Sechs V5-Anfragen. Weiße Flächen am Hund und am Bogenschützen, schwarze Silhouette beim Rootrunner. |
| [Normalbetrieb](normal.png) | Nur walk-style2.webp angefordert und im Canvas verwendet. |
| [Hauptatlas blockiert](ersatz.png) | Eine zusätzliche Anfrage für walk-v1.webp, im Canvas nachgewiesen. Dunklere Farben. Die Alphakanäle beider Atlanten sind für alle 84 Laufbilder bytegleich. |
| [Beide Atlanten blockiert](ausfall.png) | Ziele bleiben durch die vorhandenen Ersatzgrafiken erkennbar. Einzelne Typen sehen einander ähnlich. Der Asset-Manager versucht den Hauptatlas nach fünf Sekunden erneut. |

In allen drei gepatchten Fällen gab es für diese sechs Typen keine Anfragen nach den fehlerhaften Strips. Die anderen V5-Typen und die Boss-FX behalten ihre Auswahl. Anders als in der früheren Inventarliste vermutet, lädt die aktuelle index.html das optionale Modul elemental-sprites.js nicht. Bei Doppelausfall übernimmt die weitere Fallback-Kette in game.js.

Die Tests asset-manager.test.cjs, enemy-animation-assets.test.py und enemy-art-v5-strips.test.cjs prüfen Netzwerk- und Dekodierfehler, Freigabe, Masken und die Auswahl der Bildquellen. Die drei lokalen Pflichtläufe sowie Cache-, CDN-, Gegner-, Boss-, Wellen- und Touch-Tests bestanden. Kein physisches Gerät für diesen Patch.
