# PixelPunk – separate Kurzdemo

Status: Spielbare v1.00-Vorschau im Demo-Branch, keine PixelPunk-Freigabe. Einstieg über `pixelpunk-demo.html`. Alle Speichermodule verwenden in der Demo nur flüchtige Daten des aktuellen Dokuments.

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

## Reproduzierbarer Browsercheck
Mit lokal installiertem Playwright und Chromium im Repository `python3 -m http.server 8144 -d dist` starten. In einem zweiten Terminal `node tests/pixelpunk.test.cjs` ausführen. Für System-Chromium optional `CHROMIUM=/usr/bin/chromium` setzen. Mit `DEMO_URL=https://imbaaalanced-dot.github.io/a/pixelpunk-preview/` lässt sich dieselbe Prüfung gegen die Vorschau ausführen.

Der Test startet per Touch und Mausklick, erzeugt die Gegner aller zwölf Wellen und markiert sie für den beschleunigten Übergang als besiegt. Er prüft Kapitelreihenfolge, Abschluss, Neustart und einen unveränderten Kontrollwert im echten Browserspeicher. Er ersetzt weder einen regulären Spieldurchlauf noch die physische Android-Abnahme, Hörprobe oder Offline-Prüfung.
