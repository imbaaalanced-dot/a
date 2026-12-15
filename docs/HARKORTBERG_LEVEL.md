# Level 9: Kaiser-Wilhelm-Turm Harkortberg (Wetter, Ruhr)

Kapitel IX der Kampagne, freigeschaltet nach Level 8 (Heven). Der weiße
Aussichtsturm mit rotem Zinnenband steht auf einem runden Steinhof über dem
Harkortsee; zwei Waldwege nähern sich von Westen und Osten, eine breite
Treppe führt von Süden herauf, und ab Welle 34 greifen Flugwesen aus dem
Norden an.

## Referenz

- Referenzfotos vom 14.12.2026 (Uploads 20143-20154, Google Drive "Denk-mal
  Branding"): Frontalansicht Turm mit Umgang und vier Ecktürmchen, Treppenaufgang
  Süd, Geländer und Mauerwerk, Waldlichtung.
- Level-Preview: `denkmal-td2-wetter-harkortberg-kaiserturm-level-preview-1920x1080.png`
  (Drive-ID 1AH7MlI005aTS4h20DTk3bWzQjNUE3P9_).
- Layout ist eine spielerische Annäherung (approximate), keine Vermessung.

## Layout (dist/levels.js)

- Runde Plaza r=170 um den Turm, Treppenzone Süd (x=0, y=300..560, Breite 170).
- Drei Pfade: WALDWEG WEST, WALDWEG OST, TREPPENZUGANG SÜD; Lufttor Norden
  (airGate 0,-1040). Gate-Regel: Welle 35 nur West/Ost, sonst alle drei.
- 18 Turm-Slots mit Abstand zu Plaza (>=215), Treppe, Pfaden (>=90) und
  untereinander (>115). startEssence 380, maxTowers 12, Wellen 33-36.

## Wellen (dist/harkortberg.js)

- 33 NEBEL ÜBER DEM HARKORTSEE (44/.56), 34 DIE VIER WEGE (52/.46, +5% Rüstung),
  35 STURM VOM BERG (58/.40, x1.06 Tempo), 36 DIE LETZTE WACHT AM TURM
  (64/.36, x1.08 Schaden, Boss bei Index 0). Luft ab Welle 34.
- Endless: Boss alle 4 Wellen, Luft alle 6 bei Index%6===3.

## Art (dist/harkortberg-art.js)

Boden wird in einen gecachten Canvas gebacken (Wiese, Lichtung, Steinhof,
Treppe, Trampelpfade, Waldring). Turm-, Treppen-, Mauer- und Baum-Sprites
liegen als lokale WebP-Dateien unter `dist/assets/harkortberg/` (kein CDN):

- `harkortberg-turm-style2-v1.webp` (Monument, asset-manager levelAssets[9])
- `treppe-harkortberg-v1.webp` (in den Boden gebacken)
- `mauer-harkortberg-v1.webp` (Mauersegmente auf der Nordseite des Hofs)
- `baum-harkortberg-v1.webp` (Waldring)
- Galerie-Karte `dist/assets/menu/level-gallery/level-09-harkortberg.webp`

## Menü

- level-gallery.js: levelMeta-Eintrag {id:9, city:'Wetter', name:'Harkortberg'},
  Weltkarte 9:[14,30] (Landmarke 'keep'), Portrait-Grid 9:[24,30], eigener
  Cache-Key harkortberg-art-20261215.
- index.html: level9Btn (gesperrt bis Heven), Skripte harkortberg.js /
  harkortberg-art.js mit Versionsparametern (gepinnt in
  tests/cache-busting.test.cjs).

## Binär-Assets im Repo

Die WebP-Dateien werden nicht direkt committed (Text-Push verfälscht Bytes
>=0x80), sondern als base64-Payloads unter `.payloads/harkortberg/` gepusht;
der Workflow `.github/workflows/decode-harkortberg-assets-20261215.yml`
dekodiert sie nach `dist/assets/...`, prüft die MD5-Summen und entfernt sich
 danach samt Payloads selbst.

## Tests

- node tests/game.test.cjs und TEST_MOBILE=1 node tests/game.test.cjs
- tests/cache-busting.test.cjs, tests/level-gallery.test.cjs,
  tests/level-reference-inventory.test.cjs, python3 tests/assets.test.py

## Deployment

Die dekodierten WebP-Dateien liegen auf dem Branch in `dist/assets/harkortberg/` (Turm, Treppe, Mauer, Baum) und `dist/assets/menu/level-gallery/level-09-harkortberg.webp`. Base64-Payloads und Decode-Workflow wurden nach dem erfolgreichen, MD5-geprüften Lauf entfernt.
