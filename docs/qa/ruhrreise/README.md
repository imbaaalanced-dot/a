# Ruhrgebietskarte in v1.00 Alpha

[Startbildschirm 320 × 568](portrait-320.png) · [Karte 412 × 915](portrait-412.png) · [Westhofen mit Frostturm](westhofen-412.png)

Die Aufnahmen stammen aus Chromium mit Touch-Emulation. Der Test in `tools/verify-portrait-menu-browser.cjs` prüft die Karte auch bei 360 × 800. Die fünf Stadtfotos müssen dekodiert sein. Vor dem Laden oder bei fehlenden Bildern zeigen die Marker die ersten beiden Buchstaben der Stadt. Fünf weitere Orte sind als geplant markiert.

Bei 412 × 915 startet Westhofen mit 340 Essenz und 16 Gegnern in Welle 1. Der erste Tipp auf den Platz öffnet acht Optionen. Erst die Wahl des Frostturms baut ihn für 40 Essenz. Nach dem Wellenstart wartet der Test auf mindestens drei erzeugte Gegner. Er löst anschließend den Kapitelabschluss künstlich aus, um den Wechsel nach Kirchende zu prüfen. Das ist kein vollständiger Durchlauf.

## Noch auf dem Gerät prüfen

Auf einem Android-Gerät mit 4 GB RAM mit einem separaten Browserprofil starten. Lesbarkeit und Touchflächen der Ortsnamen, Tutorial und erste Wellen in Westhofen beurteilen. Nach einem Sieg und Neuladen sollte Kirchende offen und Heven bei einem neuen Profil gesperrt bleiben. Bei einem früheren Westhofen-Sieg bleibt der alte Zugang zu Heven erhalten.
