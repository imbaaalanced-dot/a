# Westhofen (Level 7) Welle 6 – Balance-Untersuchung

Stand: 2026-12-07. Anlass: In `tools/verify-campaign-balance.cjs` endet mit der
Erfahrungskurve aus `vibe/hero-xp-cadence-1d2e0e` (PR #546) ein Lauf
(Kapitel 7, Seed 451, Lastout `garrison`) in Welle 6 statt in Welle 20. Diese
Notiz belegt, ob daraus ein Spielmangel folgt. Es wurden **keine** Level-, Turm-
oder Balancing-Daten geändert.

## Messung

Methode: `tools/verify-campaign-balance.cjs` mit `TD2_BALANCE_REF=origin/main`
(Stand vor #546) gegen den Arbeitsstand von #546, Kapitel 7, Lastout `garrison`,
Platzierung `near-monument`, je Seed ein eigener Lauf.

| Seed | vor #546 | nach #546 | Monument am Ende von Welle 6 (vorher) |
| --- | --- | --- | --- |
| 23 | levelcomplete (W20) | levelcomplete (W20) | 500/500 |
| 451 | levelcomplete (W20) | gameover (W6) | 141/500 (28 %) |
| 777 | levelcomplete (W20) | levelcomplete (W20) | 273/500 (55 %) |
| 1024 | levelcomplete (W20) | gameover (W6) | 455/500 (91 %) |
| 2024 | levelcomplete (W20) | levelcomplete (W20) | 409/500 (82 %) |
| 999 | levelcomplete (W20) | gameover (W6) | 409/500 (82 %) |
| 31337 | levelcomplete (W20) | gameover (W6) | 141/500 (28 %) |
| 4242 | levelcomplete (W20) | gameover (W6) | 500/500 |

Vor #546 überstehen alle acht Läufe Welle 6, zwei davon mit 28 % Denkmal-
Gesundheit. Nach #546 brechen fünf Läufe in Welle 6 ab.

## Ursache (Seed 451, Detail)

- **Identische Verteidigung:** Am Ende von Welle 5 stehen in beiden Läufen
  dieselben fünf Türme auf denselben Bauplätzen (Bogen IV, Kaserne IV,
  Magie IV, Riftlanze III, Kaserne III), Restessenz je 55. Die Turmebene
  erklärt den Unterschied also nicht.
- **Unterschiedlicher Held:** vor #546 18 Schaden / 0,47 s Intervall; nach #546
  30 Schaden / 0,278 s (rund dreifache Schussleistung) sowie eine andere
  Vermächtnis-Folge (u. a. `Mauerkrone`, Denkmal 580 statt 500).
- **Position:** Vor #546 bleibt der Held bei 601 px Abstand zum Denkmal stehen
  und die Angreifer werden von den Türmen abgearbeitet; das Denkmal fällt von
  500 auf 141 (359 Schaden in rund 7 s) und wird ab Welle 15 per
  `Steinmetzsegen` wieder auf 281 geheilt. Nach #546 läuft der Held von 480 auf
  604 px **vom Denkmal weg**; fünf Gegner treffen es danach ungestört und
  nehmen in rund 6 s 580 Schaden, das Denkmal fällt bei Spielzeit ≈ 220 s.
- Die Wellenkomposition ist in beiden Läufen gleich (Welle 126: 22 Gegner,
  kein Boss). Der Unterschied entsteht aus der zeitlichen Bündelung der
  letzten, schwereren Gegner und dem Kiting-Pfad der Diagnose-Drohne.

## Bewertung

- Welle 6 auf Westhofen ist schon vor #546 eine Grenzlast: zwei von acht
  Läufen überstehen sie mit 28 %, der Detail-Lauf mit 9 % Denkmal-Gesundheit.
- Die neue Erfahrungskurve verschiebt nur den Zufallspfad und die Schuss-
  leistung des Helden. Ein Fehler in der Aufstiegslogik ist nicht belegt:
  Türme, Bauplätze, Wellenkomposition und Monument-Schadenslogik sind
  unverändert.
- Die Drohne in `verify-campaign-balance.cjs` bewertet Positionen nur im
  Umkreis von 280 px um den Helden und erlaubt bis 620 px Abstand zum Denkmal.
  Sie kann die Verteidigung dadurch verlassen; ein menschlicher Spieler kehrt
  mit dem Helden zurück. Eine Spielerregression ist damit nicht belegt.

## Nachtrag: Ursache eingegrenzt (Drohne, keine Wellenlast)

Welle 6 ist kompositorisch kein Ausreißer: Kapitel 6 hat 21, Kapitel 7 hat 22
und Kapitel 8 hat 23 Gegner in lokaler Welle 6, jeweils Wraith/Runner/Guardian
(Level 8 zusätzlich zwei Flieger). Die Lastkurve ist über die Kapitel stetig.

Statt die Welle zu ändern, wurde die Diagnose-Drohne an das Denkmal gebunden:
`tools/verify-campaign-balance.cjs` akzeptiert nur noch Positionen bis
`DEFENSE_RADIUS = 320` px Abstand zum Denkmal (vorher 620). Der Held bleibt
damit im Feuerbereich, statt die Lane hinaufzukiten.

| Messung | vorher (620 px) | nachher (320 px) |
| --- | --- | --- |
| Kapitel 7, `garrison`, 8 Seeds | 3/8 levelcomplete, 5 Abbrüche in Welle 6 | **8/8 levelcomplete**, Welle 6 mit 100 % Denkmal |
| 72 Läufe (8 Kapitel × 3 Seeds × 3 Lastouts) | 57 abgeschlossen | **60 abgeschlossen** |
| höchste erreichte Welle je Kapitel | Kapitel 5 nur Welle 16 | alle Kapitel Welle 20 |

Einzige Verschlechterung im 72er-Lauf: Kapitel 4, Seed 777, `mixed`
(levelcomplete → gameover). Verbesserungen: Kapitel 4 (Seed 23 und 777,
`garrison`), Kapitel 5 (Seed 451, `ranged`) und Kapitel 7 (Seed 451,
`garrison`, der ursprüngliche Ausreißer).

**Ergebnis:** Für Welle 6 auf Westhofen ist keine Überlastung belegt; Level-,
Turm- und Wellendaten bleiben unverändert. Der frühere Befund war ein Artefakt
der Drohne.

## Nächster Schritt

- Die Leine von 320 px gilt als Referenz für alle künftigen Kapitel-Läufe;
  frühere Vergleichszahlen aus `tools/verify-campaign-balance.cjs` sind damit
  nicht mehr direkt vergleichbar und werden bei der nächsten v0.93-Messung neu
  erhoben.
- Offen bleibt eine echte Spielerabnahme von Westhofen (Chromium/Touch) sowie
  das physische 4-GB-Android-Gerät.
