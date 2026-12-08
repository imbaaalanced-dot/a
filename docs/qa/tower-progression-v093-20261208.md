# Turm-Ausbaustufen v0.93 – reproduzierbare Messung

Stand: 2026-12-08 (Magie-Stufen IV/V am 08.12.2026 angehoben, siehe unten;
Kaserne am 08.12.2026 auf den echten Miliz-Kampfpfad umgestellt).
Erhoben mit `node tools/audit-tower-progression.cjs`; die
gleichen Verträge prüft `tests/tower-progression.test.cjs` in der PR-CI.
Gemessen wird über den echten Bau- und Aufwertungspfad (`buildTowerAt`,
`upgradeTower`, `upgradeTowerStat`) auf einem freien Bauplatz von Kapitel 1.
Die Essenz wird für die Messung hochgesetzt, damit Kosten und Werte isoliert
bleiben; die Wirtschaftsgeschwindigkeit ist nicht Teil dieser Messung.
Die Kaserne feuert keine Projektile und stand deshalb zuvor mit 0 DPS in dieser
Tabelle. Ihre Werte kommen jetzt aus dem echten Miliz-Kampfpfad
(`DenkmalBarracks.update`): ein Angriffsschritt gegen einen stehenden Zieleimer
liefert Trefferschaden und Angriffsintervall, eine Intervallhalbierung über die
Angriffsdistanz die größte Trefferdistanz, und eine stille Simulation die
Truppgröße, wie sie der Rekrutierungsloop tatsächlich zulässt.

Geprüft: fünf aktive Türme (Bogen, Kanone, Magie/Frost, Riftlanze, Kaserne),
25 Ausbaustufen, drei individuelle Statpfade je Turm, Frost-Kombo, Milizstufen
und Miliz-Statpfade der Kaserne sowie die fünf Auditstufen je Turm.

## Kennzahlen

| Turm | Baukosten | Gesamt bis Stufe V | DPS Stufe V | DPS je 100 Essenz | Stufen IV/V (% DPS für Kosten) |
| --- | --- | --- | --- | --- | --- |
| Bogen | 25 | 215 | 60,7 | 28,2 | +25,2 % / 55 · +22,5 % / 80 |
| Kanone | 35 | 238 | 68,2 | 28,7 | +18,8 % / 60 · +17,8 % / 88 |
| Magie | 46 | 236 | 58,9 | 25,0 | +20,2 % / 55 · +18,9 % / 80 |
| Riftlanze | 58 | 267 | 98,7 | 37,0 | +13,1 % / 62 · +15,8 % / 92 |
| Kaserne | 55 | 233 | 35,4 (Trupp) | 15,2 | +18,5 % / 50 · +21,1 % / 73 |

Alle 25 Stufen sind monoton: Schaden und Reichweite steigen, das Angriffs-
intervall sinkt, die DPS wachsen in jeder Stufe. Die Statpfade kosten einheitlich
18 / 28 / 42 / 60 Essenz und wirken in allen fünf Türmen gleich, bei der Kaserne
deshalb am Miliztrupp statt am Turm selbst: Schaden hebt den Treffer um 12 % je
Rang (+12 % DPS), Tempo verkürzt das Angriffsintervall auf ×0,94 je Rang
(+6,4 % DPS), Reichweite verlängert nur die Reichweite um 6 % der Basis je Rang
und lässt die DPS unverändert. Der Schadenspfad ist damit je Rang fast doppelt
so DPS-stark wie der Tempopfad bei gleichem Preis; das ist Bestand und in dieser
Version bewusst nicht geändert.

## Befunde

1. **Magie war die schwächste Investition ab Stufe IV – behoben am 08.12.2026.**
   Zuvor brachte Stufe IV nur +11,7 % DPS für 55 Essenz (Bogen +25,2 %, Kaserne
   +18,5 %, Kanone +18,8 %). Ursache war die Tabelle `lateDamage` in
   `dist/game.js` (Magie 1,58 / 1,72 gegenüber Bogen 1,77 / 2,06).
   **Entscheidung:** `lateDamage.mage` auf 1,70 / 1,92 angehoben. Stufe IV
   liefert jetzt +20,2 % DPS (28,9 Schaden, 49,57 DPS), Stufe V +18,9 %
   (32,64 Schaden, 58,93 DPS, 25,0 DPS je 100 Essenz) – im Wettbewerbsband
   unterhalb des Bogens, der die stärkste Verlangsamung (0,58 → 0,38) als
   Ausgleich behält. Verifiziert: `tools/verify-campaign-balance.cjs` liefert
   identische Ergebnisse wie zuvor (48 Szenarien, 40 Abschlüsse, alle Kapitel
   erreichen Welle 20), `tests/heven-active-balance.test.cjs` bleibt bei 16/16
   `levelcomplete`.
2. **Riftlanze ist der stärkste reine Schadenspfad** (37,0 DPS je 100 Essenz,
   Kettenblitz bis 6 Ziele), hat aber die schwächste Stufe IV (+13,1 % für 62).
3. **Kaserne skaliert über die Miliz, nicht über Projektile:** Stufe II
   verdoppelt die Truppgröße (+188,8 % Trupp-DPS für 20 Essenz), danach wachsen
   Lebenspunkte (65 → 208) und Schaden (8 → 28) je Miliz. Die drei Statpfade
   greifen am Trupp: Schaden 8 → 11,84 je Treffer (Trupp-DPS 6,67 → 9,87), Tempo
   1,2 s → 0,94 s (Trupp-DPS 6,67 → 8,54), Reichweite 47 px → 55,4 px
   (Trefferdistanz Mitte zu Mitte) ohne DPS-Gewinn.
4. **Frost-Kombo ist exakt ×1,25** und wirkt nur auf bereits verlangsamte Ziele;
   allein der Magieturm verlangsamt. Die Kombination ist damit an einen
   Turmtyp gebunden und nicht auf andere Türme übertragbar.
5. **Auditstufen sind vollständig:** jede der fünf Türme hat fünf
   Wiedergabestufen (Bogen/Magie/Riftlanze steigend, Kanone/Kaserne fallend),
   passend zur schwereren Wirkung höherer Stufen.
6. **Der Wachkorridor begrenzt die Milizreichweite:** Die Miliz greift nur
   Gegner innerhalb von 82 px um ihren Lane-Posten an. Stufe V kommt mit 72 px
   Milizreichweite plus 12 px Zielradius auf 84 px und läuft damit 2 px über den
   Korridor hinaus; die gemessene Trefferdistanz endet bei 82 px. Die übrigen
   Stufen bleiben innerhalb des Korridors. Kein Fehler, aber der Grund, warum
   höhere Kaserne-Stufen nicht weiter reichen als 82 px.

## Offene v0.93-Entscheidungen

- ~~Magie-Stufe IV/V anheben~~ – entschieden und umgesetzt am 08.12.2026
  (siehe Befund 1); Kampagnen-Balance und Heven-Baseline unverändert grün.
- ~~Reichweitenpfad im Turm-Menü klar benennen~~ – umgesetzt am 08.12.2026:
  Der Kaufbestäigungs-Toast des Reichweitenpfads heißt jetzt
  „REICHWEITE · NUR ZIELFLÄCHE · STUFE n“ und benennt damit, dass der Pfad nur
  die Zielfläche vergrößert und keinen Schaden erhöht. Die Menü-Buttons
  bleiben aus Platzgründen unverändert kurz; die Bezeichnung „REICHWEITE ·
  Kosten“ ist durch den Toast eindeutig zugeordnet.
- ~~Kaserne ohne belastbare DPS-Messung~~ – behoben am 08.12.2026: Audit und
  PR-CI-Vertrag messen die Kaserne über den echten Miliz-Kampfpfad. Offen bleibt
  nur die formale Versionsfreigabe von v0.93.

## Messausgabe

Frost-Kombo: 100 → 125 Schaden (×1.25)

## BOGENTURM (`bow`)

Baukosten 25 · Audio-Stufen 0.89 / 0.95 / 1 / 1.08 / 1.16 · DPS Stufe V 60.7 · 28.23 DPS je 100 Essenz

| Stufe | Schaden | Reichweite | Intervall | DPS | Stufenkosten | Gesamt | Mechanik |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 12 | 300 | 0.5 | 24 | 0 | 25 | {"pierce":1} |
| 2 | 14.64 | 314 | 0.48 | 30.82 | 20 | 45 | {"pierce":2} |
| 3 | 17.86 | 328 | 0.45 | 39.58 | 35 | 80 | {"pierce":3} |
| 4 | 21.24 | 342 | 0.43 | 49.55 | 55 | 135 | {"pierce":4} |
| 5 | 24.72 | 356 | 0.41 | 60.7 | 80 | 215 | {"pierce":5} |

Statpfad damage: +1 26.88 DPS (13.44/0.5) · +2 29.76 DPS (14.88/0.5) · +3 32.64 DPS (16.32/0.5) · +4 35.52 DPS (17.76/0.5)

Statpfad range: +1 24 DPS (12/0.5) · +2 24 DPS (12/0.5) · +3 24 DPS (12/0.5) · +4 24 DPS (12/0.5)

Statpfad speed: +1 25.53 DPS (12/0.47) · +2 27.16 DPS (12/0.44) · +3 28.9 DPS (12/0.42) · +4 30.74 DPS (12/0.39)

## KANONENTURM (`cannon`)

Baukosten 35 · Audio-Stufen 1.12 / 1.05 / 1 / 0.94 / 0.88 · DPS Stufe V 68.24 · 28.67 DPS je 100 Essenz

| Stufe | Schaden | Reichweite | Intervall | DPS | Stufenkosten | Gesamt | Mechanik |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 34 | 275 | 1.15 | 29.57 | 0 | 35 | {"splash":64} |
| 2 | 41.48 | 289 | 1.09 | 37.97 | 20 | 55 | {"splash":78} |
| 3 | 50.61 | 303 | 1.04 | 48.76 | 35 | 90 | {"splash":92} |
| 4 | 57.12 | 317 | 0.99 | 57.93 | 60 | 150 | {"splash":101} |
| 5 | 63.92 | 331 | 0.94 | 68.24 | 88 | 238 | {"splash":110} |

Statpfad damage: +1 33.11 DPS (38.08/1.15) · +2 36.66 DPS (42.16/1.15) · +3 40.21 DPS (46.24/1.15) · +4 43.76 DPS (50.32/1.15)

Statpfad range: +1 29.57 DPS (34/1.15) · +2 29.57 DPS (34/1.15) · +3 29.57 DPS (34/1.15) · +4 29.57 DPS (34/1.15)

Statpfad speed: +1 31.45 DPS (34/1.08) · +2 33.46 DPS (34/1.02) · +3 35.6 DPS (34/0.96) · +4 37.87 DPS (34/0.9)

## MAGIETURM (`mage`)

Baukosten 46 · Audio-Stufen 0.87 / 0.94 / 1 / 1.09 / 1.18 · DPS Stufe V 58.93 · 24.97 DPS je 100 Essenz

| Stufe | Schaden | Reichweite | Intervall | DPS | Stufenkosten | Gesamt | Mechanik |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 17 | 282 | 0.68 | 25 | 0 | 46 | {"slow":0.58} |
| 2 | 20.74 | 296 | 0.65 | 32.11 | 20 | 66 | {"slow":0.5} |
| 3 | 25.3 | 310 | 0.61 | 41.23 | 35 | 101 | {"slow":0.44} |
| 4 | 28.9 | 324 | 0.58 | 49.57 | 55 | 156 | {"slow":0.41} |
| 5 | 32.64 | 338 | 0.55 | 58.93 | 80 | 236 | {"slow":0.38} |

Statpfad damage: +1 28 DPS (19.04/0.68) · +2 31 DPS (21.08/0.68) · +3 34 DPS (23.12/0.68) · +4 37 DPS (25.16/0.68)

Statpfad range: +1 25 DPS (17/0.68) · +2 25 DPS (17/0.68) · +3 25 DPS (17/0.68) · +4 25 DPS (17/0.68)

Statpfad speed: +1 26.6 DPS (17/0.64) · +2 28.29 DPS (17/0.6) · +3 30.1 DPS (17/0.56) · +4 32.02 DPS (17/0.53)

## RIFTLANZE (`rift`)

Baukosten 58 · Audio-Stufen 0.82 / 0.91 / 1 / 1.1 / 1.2 · DPS Stufe V 98.65 · 36.95 DPS je 100 Essenz

| Stufe | Schaden | Reichweite | Intervall | DPS | Stufenkosten | Gesamt | Mechanik |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 21 | 292 | 0.46 | 45.65 | 0 | 58 | {"chain":2} |
| 2 | 25.62 | 306 | 0.44 | 58.63 | 20 | 78 | {"chain":3} |
| 3 | 31.26 | 320 | 0.42 | 75.29 | 35 | 113 | {"chain":4} |
| 4 | 33.6 | 334 | 0.39 | 85.19 | 62 | 175 | {"chain":5} |
| 5 | 36.96 | 348 | 0.37 | 98.65 | 92 | 267 | {"chain":6} |

Statpfad damage: +1 51.13 DPS (23.52/0.46) · +2 56.61 DPS (26.04/0.46) · +3 62.09 DPS (28.56/0.46) · +4 67.57 DPS (31.08/0.46)

Statpfad range: +1 45.65 DPS (21/0.46) · +2 45.65 DPS (21/0.46) · +3 45.65 DPS (21/0.46) · +4 45.65 DPS (21/0.46)

Statpfad speed: +1 48.57 DPS (21/0.43) · +2 51.67 DPS (21/0.41) · +3 54.96 DPS (21/0.38) · +4 58.47 DPS (21/0.36)

## KASERNE (`barracks`)

Baukosten 55 · Audio-Stufen 1.14 / 1.07 / 1 / 0.92 / 0.85 · DPS Stufe V 35.44 · 15.21 DPS je 100 Essenz

Milizwerte aus dem echten Kampfpfad (`DenkmalBarracks.update`): Schaden je Treffer, Truppgröße, Angriffsintervall und größte Trefferdistanz (Mitte zu Mitte) gegen einen stehenden Zieleimer. Die Trefferdistanz endet spätestens am 82-px-Wachkorridor der Miliz.

| Stufe | Schaden | Reichweite | Intervall | DPS | Stufenkosten | Gesamt | Mechanik |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 8 | 47 | 1.2 | 6.67 | 0 | 55 | {"militia":"Schwertmiliz","hp":65,"damage":8,"cooldown":1.2,"reach":35,"max":1} |
| 2 | 13 | 69 | 1.35 | 19.26 | 20 | 75 | {"militia":"Speerträger","hp":105,"damage":13,"cooldown":1.35,"reach":57,"max":2} |
| 3 | 21 | 77 | 1.7 | 24.71 | 35 | 110 | {"militia":"Elite-Hellebardier","hp":150,"damage":21,"cooldown":1.7,"reach":65,"max":2} |
| 4 | 24 | 80 | 1.64 | 29.27 | 50 | 160 | {"militia":"Schildwache","hp":178,"damage":24,"cooldown":1.64,"reach":68,"max":2} |
| 5 | 28 | 82 (Korridor) | 1.58 | 35.44 | 73 | 233 | {"militia":"Denkmalgarde","hp":208,"damage":28,"cooldown":1.58,"reach":72,"max":2} |

Statpfad damage: +1 7.47 DPS (8.96/1.2) · +2 8.27 DPS (9.92/1.2) · +3 9.07 DPS (10.88/1.2) · +4 9.87 DPS (11.84/1.2)

Statpfad range: +1 6.67 DPS (8/1.2) · +2 6.67 DPS (8/1.2) · +3 6.67 DPS (8/1.2) · +4 6.67 DPS (8/1.2)

Statpfad speed: +1 7.09 DPS (8/1.13) · +2 7.54 DPS (8/1.06) · +3 8.03 DPS (8/1) · +4 8.54 DPS (8/0.94)
