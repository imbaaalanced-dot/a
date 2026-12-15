# PixelPunk – separate Kurzdemo (Entwurf)

Status: Vorbereitung, **nicht veröffentlicht**. Keine Änderung der Hauptkampagne oder bestehender Spielstände.

## Freigegebener Umfang
- Einleitung (Kampagnenlevel 1): 4 Wellen
- Ender Dorfkirche (Kampagnenlevel 4): 4 Wellen
- Harkortturm (Kampagnenlevel 9): 4 Wellen
- Danach Abschlussbildschirm mit Hinweis auf die Vollversion.

## Umsetzungskriterien
1. Eigenständiger Einstiegspunkt und isolierte Demo-Fortschrittsdaten; kein Überschreiben des Kampagnen-Saves.
2. Vorhandene Runtime, Level-Definitionen, Grafiken und Audios wiederverwenden; keine Duplikate oder Änderungen an Originalreferenzen.
3. Wellenlimit je Level an der tatsächlichen Übergangslogik durchsetzen, nicht nur in der Anzeige.
4. Direktes Freischalten der drei Demo-Level in festgelegter Reihenfolge; alle anderen Kapitel in der Demo unerreichbar.
5. Android-Hochformat und Touch, Offline-/Cache-Verhalten, Grafik-Ladepfade und Sound prüfen.
6. Pflichtprüfungen: node tests/game.test.cjs; TEST_MOBILE=1 node tests/game.test.cjs; python3 tests/assets.test.py; grüne CI.
7. Spielbare separate HTTPS-Demo bauen und die ausgelieferte Version testen; erst danach PixelPunk-Link und Upload bzw. Einbettung vorbereiten.

## Veröffentlichung
PixelPunk-Einreichung erst nach bestandenem Praxistest und Bestätigung der technischen Upload-/Embed-Vorgaben. Der öffentliche Kampagnen-Build bleibt unverändert. Monetarisierung und Vertragsbedingungen separat prüfen.
