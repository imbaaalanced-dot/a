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
