# Westhofen-Pilot

Westhofen, ID 7, verwendet in der regulären Kampagne die abgenommene Darstellung des Piloten. Die 20 Wellen, Wege und Bauplätze stammen aus dem bestehenden Kapitel. Der Projektinhaber hat den veröffentlichten Piloten aus [PR #690](https://github.com/imbaaalanced-dot/a/pull/690) auf Android als bestanden bestätigt. Gerätemodell, RAM und Messwerte wurden in der Bestätigung nicht angegeben.

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

| Einstieg | Darstellung | Spielstand |
| --- | --- | --- |
| [Reguläre Kampagne](http://127.0.0.1:3000/) | Neue Umgebung und neues HUD in Westhofen | Bestehender Spielstand |
| [Vorschau](http://127.0.0.1:3000/?westhofen=pilot) | Gleiche Kampagnendarstellung mit Vorschau-Hinweis beim Speichern | Separater Sitzungsspeicher. Portal-SDKs sind inaktiv. |
| [Klassische Darstellung](http://127.0.0.1:3000/?westhofen=classic) | Bisherige Umgebung und bisheriges HUD | Bestehender Spielstand |

<img src="base-360-build.webp" width="270" alt="Bisherige Bauphase in Westhofen"> <img src="pilot-360-build.webp" width="270" alt="Bauphase mit Reichshofstraße, Hecken und dem Wellenstart am unteren Rand"> <img src="pilot-360-tower.webp" width="270" alt="Frostturm mit Reichweite, Aufwertung und Zielwahl">

[Erste Welle](pilot-360-wave1.webp) · [Kapitelabschluss](pilot-360-success.webp)

## Gestaltung

- Reichshofstraße, Haltestelle, Grünzug und Weggabelung bilden die Orientierung. Die Positionen stammen aus der [bisherigen Westhofen-Karte](../../WESTHOFEN_LEVEL.md). Die neue Haltestelle ist eine Illustration, eine vermessene Rekonstruktion liegt dafür nicht vor.
- Die Hainbuchenhecke wurde mit ImageGen als freigestellte Spielgrafik erzeugt. Das lokale WebP ist 52 kB groß. Der einzelne Baum stammt aus dem vorhandenen Harkortturm-Satz. Hecken und Bäume werden außerhalb der Angriffswege und Bauplätze in den Terrain-Cache gezeichnet.
- In der Bauphase zeigen kleine Pfeile die aktiven Zuläufe. Der Luftzulauf erscheint bei Wellen mit Fluggegnern. Ein kurzer Bodenring unterstreicht kritische Treffer ohne zusätzliche Trefferlogik.
- Im Hochformat sitzt der Wellenstart über den rechten Daumenaktionen. Die Turmtafel zeigt Reichweite, Aufwertung und Zielwahl. Spezialisierungen und Verkauf stecken unter „Weitere Aktionen“. Im Siegdialog erscheint der Hinweis zum Vorschau-Spielstand.

## Prüfung

```sh
node tests/game.test.cjs
TEST_MOBILE=1 node tests/game.test.cjs
python3 tests/assets.test.py
node tests/cache-busting.test.cjs
node tests/westhofen.test.cjs
node tools/verify-westhofen-pilot-browser.cjs
```

Der Browserlauf prüft den klassischen Einstieg, den regulären Einstieg und die isolierte Vorschau. Auf 320, 360 und 412 px prüft er Bau, Turmauswahl, Aufwertung, Wellenstart und Pause im emulierten Android-Hochformat. Er löst den Sieg über die vorhandene Prüfschnittstelle aus, prüft Kirchendes Freischaltung nach dem Neuladen und startet Kirchende mit dessen bisherigem HUD. Im normalen Einstieg landet der Abschluss im regulären Spielstand. Die Vorschau behält ihren separaten Spielstand.

Ein separater Testbot spielte alle 20 Wellen mit Marcel über die reguläre Kampfsimulation. Westhofen endete mit 273 Lebenspunkten am Denkmal und 555 besiegten Gegnern. Kirchende blieb nach dem Neuladen verfügbar und Westhofen ließ sich im Endlosmodus öffnen. Die HTML-Datei startete außerdem offline in Chromium mit englischer Sprachwahl und einer echten ersten Welle.

Die Bildschirmaufnahmen zeigen den visuellen Pilotvergleich in Chromium bei 360 × 800 px. Der reguläre Rollout verwendet dieselbe Darstellung. Vergleichbare FPS- und RAM-Messwerte unter Dauerlast auf einem physischen Android-Gerät stehen noch aus.
