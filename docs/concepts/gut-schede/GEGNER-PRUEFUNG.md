# Gut Schede – technische Prüfung der Gegnerstreifen

Quelle: bereitgestelltes Paket `Gut-Schede_Monsteranimationen_v1.zip`. Prüfung der PNG- und WebP-Dateien anhand des enthaltenen Manifests; keine Ingame-Abnahme. Frame-Ränder bezeichnen belegte äußerste Pixel, keine definitive Aussage über abgeschnittene Originalinhalte.

| Streifen | Zelle | PNG / WebP Bytes | Hashes | unterschiedliche Frames PNG / WebP | Randkontakt PNG / WebP |
|---|---:|---:|---|---:|---|
| ascheling-idle | 160×160 | 116913 / 82068 | OK | 4 / 4 | – / – |
| ascheling-walk | 160×160 | 107259 / 75194 | OK | 4 / 4 | – / – |
| ascheling-attack | 160×160 | 108292 / 75794 | OK | 4 / 4 | – / – |
| ascheling-hit | 160×160 | 107703 / 75394 | OK | 4 / 4 | – / – |
| ascheling-death | 160×160 | 104457 / 72624 | OK | 4 / 4 | – / – |
| geisterhirsch-idle | 160×160 | 71852 / 50152 | OK | 4 / 4 | – / – |
| geisterhirsch-walk | 160×160 | 70503 / 48150 | OK | 4 / 4 | – / – |
| geisterhirsch-attack | 160×160 | 73543 / 49172 | OK | 4 / 4 | – / – |
| geisterhirsch-hit | 160×160 | 70354 / 48698 | OK | 4 / 4 | – / – |
| geisterhirsch-death | 160×160 | 66826 / 46254 | OK | 4 / 4 | – / – |
| glockling-idle | 160×160 | 130995 / 89310 | OK | 4 / 4 | – / – |
| glockling-walk | 160×160 | 122584 / 82342 | OK | 4 / 4 | – / – |
| glockling-attack | 160×160 | 126558 / 85610 | OK | 4 / 4 | – / – |
| glockling-hit | 160×160 | 121311 / 81648 | OK | 4 / 4 | – / – |
| glockling-death | 160×160 | 106103 / 70910 | OK | 4 / 4 | – / – |
| kettling-idle | 160×160 | 115751 / 79424 | OK | 4 / 4 | – / – |
| kettling-walk | 160×160 | 107304 / 73514 | OK | 4 / 4 | – / – |
| kettling-attack | 160×160 | 111080 / 75814 | OK | 4 / 4 | – / – |
| kettling-hit | 160×160 | 118362 / 80586 | OK | 4 / 4 | – / – |
| kettling-death | 160×160 | 89957 / 61016 | OK | 4 / 4 | – / – |
| waldwyrm-idle | 256×256 | 343655 / 246256 | OK | 4 / 4 | – / – |
| waldwyrm-walk | 256×256 | 304990 / 219392 | OK | 4 / 4 | – / – |
| waldwyrm-attack | 256×256 | 320885 / 230584 | OK | 4 / 4 | – / – |
| waldwyrm-hit | 256×256 | 323595 / 231418 | OK | 4 / 4 | – / – |
| waldwyrm-death | 256×256 | 260022 / 185398 | OK | 4 / 4 | – / – |

Geprüft: 25 Streifen, 50 Dateien. Alle Dateien wurden mit Pillow dekodiert. Bei jedem Streifen wurden Dimensionen, vier Pixel-Hashes pro Format, Alphakanal und SHA-256 mit dem Manifest verglichen.

## Offene Freigaben

- Unterschiedliche Bild-Hashes beweisen keine flüssige oder anatomisch korrekte Animation. Fußanker, Bewegungsrichtung, visuelle Qualität und Wirkung im Spiel bleiben zu prüfen.
- Kettling Angriff: Kettenbewegung visuell unruhig. Waldwyrm Angriff und Tod: gemeldete Randrisiken im Quellexport; Angriffseffekt ist eingebrannt. Diese drei Kandidaten nicht ungeprüft integrieren.
- Der Alpha-Test erfasst Randkontakt am exportierten Frame und kann bereits beim Normalisieren abgeschnittene Quellinhalte nicht erkennen. Ebenso ist der im Manifest angegebene Pivot damit nicht visuell bestätigt.
- Keine Runtime-Integration, Save-, Android-, Leistungs- oder Spieltests durchgeführt.
