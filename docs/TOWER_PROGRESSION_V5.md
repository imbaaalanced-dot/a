# Turmfortschritt V5

## Ausbaustufen

Alle Türme können jetzt Stufe I–V erreichen. Die ersten beiden Aufbaustufen kosten 20 und 35 Essenz. Die Kosten der letzten beiden Aufbaustufen hängen vom Turmtyp ab. Stufe IV und V erhöhen primär die Rollenstärke und erhalten deshalb die unterschiedlichen Identitäten der Türme: Durchschlag beim Bogen, Flächengröße bei der Kanone, Verlangsamung beim Magieturm und Kettenreichweite bei der Riftlanze.

## Spezialisierungen

Zusätzlich besitzt jeder Turm drei unabhängige Upgradepfade. Jeder Pfad hat vier Ränge mit den Kosten 18, 28, 42 und 60 Essenz:

- Schaden: +12 % je Rang
- Reichweite: +6 % je Rang
- Tempo: −6 % Angriffswiederholung je Rang

Die Werte werden aus dem Basiswert und der erreichten Turmstufe neu berechnet. Dadurch addieren sich Aufbaustufe und Spezialisierung kontrolliert, ohne dass wiederholtes Öffnen des Turmmenüs die Werte mehrfach verändert.

## Balancing-Leitplanken

- Stufe I bleibt der effiziente Frühspiel-Turm.
- Stufen II–III sind der normale Kampagnenkern.
- Stufe IV ist ein teurer Rollenverstärker für Elitewellen.
- Stufe V ist ein Endgame-Investment und darf nicht mehrere Rollen gleichzeitig ersetzen.
- Schaden, Reichweite und Tempo konkurrieren um dieselbe Essenz; jeder vollständig ausgebaute Pfad kostet 148 Essenz zusätzlich.
- Die alten Drei-Stufen-Spielstände bleiben lesbar und erhalten beim Laden ihre bisherigen Werte.

Die fünf baubaren Familien (Bogen, Kanone, Magie/Frost, Riftlanze, Kaserne) haben je fünf eigene WebP-Gebäude. Das Hauptspiel und die Bauvorschau verwenden ausschließlich `assets/towers-v5/`. Die Bilder stammen aus dem am 02.12.2026 gelieferten Paket `Denkmal-TD2-Turmupgrade-v5.zip`; die Prüfsummen stehen im Asset-Manifest. Die 512 × 512 px großen Bilder haben Alpha und einen gemeinsamen Fußpunkt bei [256, 488]. Sterne werden separat für alle fünf Stufen gezeichnet.


## Gameplay-Abgleich 2. Dezember 2026

Die 25 lokalen Gebäude-WebPs stammen aus PR #490. Bei verzögerter Bildladung zeichnet die Laufzeit eine neutrale Canvas-Silhouette. Der Miliz-Atlas dient den Einheitenanimationen. Die Kasernen-Garde verwendet auf IV und V die bewährte Elite-Einheitenanimation und hat eigene Rekrutierungs- und Kampfwerte. Pro Kaserne bleiben höchstens zwei Stufe-III–V-Einheiten aktiv, insgesamt höchstens zehn.

IV/V kosten für Bogen und Frost 55/80 Essenz, für Kanone 60/88, für Riftlanze 62/92, für Kaserne 50/73. Mehrtreffer von Bogen und Rift verlieren auf IV/V mit jedem weiteren Ziel an Schaden. Der Kanonenradius bleibt auf 110 px und die Zahl der Nebenziele bei sechs auf V begrenzt. Die Frostzone auf V reicht 66 px. Stufen und Ränge werden unabhängig von ihrer Kaufreihenfolge aus dem Turmprofil berechnet. Bereits ausgegebene Essenz bleibt im Verkaufswert erhalten.

Die Turmklänge verwenden zwei Ausführungen je Ereignis. Die Stufen verschieben Tonhöhe und Filtergrenze bei gleicher Lautstärkeeinstellung je Turm und Ereignis.
