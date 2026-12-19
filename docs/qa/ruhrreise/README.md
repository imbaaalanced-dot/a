# Ruhrgebietskarte in v1.00 Alpha

[Startbildschirm 320 × 568](portrait-320.png) · [Karte 412 × 915](portrait-412.png) · [Westhofen mit Frostturm](westhofen-412.png)

Die Aufnahmen stammen aus Chromium mit Touch-Emulation. Der Test in `tools/verify-portrait-menu-browser.cjs` prüft die Karte auch bei 360 × 800. Die fünf Stadtfotos müssen dekodiert sein. Vor dem Laden oder bei fehlenden Bildern zeigen die Marker die ersten beiden Buchstaben der Stadt. Seit PR #653 zeigt die Karte nur Städte mit vorhandenen Leveln. Die Aufnahmen zeigen den vorherigen Stand mit weiteren Ortsmarkern.

Bei 412 × 915 startet Westhofen mit 340 Essenz und 16 Gegnern in Welle 1. Der erste Tipp auf den Platz öffnet acht Optionen. Erst die Wahl des Frostturms baut ihn für 40 Essenz. Nach dem Wellenstart wartet der Test auf mindestens drei erzeugte Gegner. Er löst anschließend den Kapitelabschluss künstlich aus, um den Wechsel nach Kirchende zu prüfen. Das ist kein vollständiger Durchlauf.

## Physische Android-Abnahme

Der Projektinhaber bestätigt den Spielstart, die Lesbarkeit und Auswahl der Städte, das Tutorial und die ersten Wellen in Westhofen als bestanden. Die Bestätigung enthält keine Angaben zu Gerätemodell, RAM, Messwerten oder einem erneuten Fortschrittstest nach einem Sieg. Die automatisierten Prüfungen zu Freischaltungen und früheren Spielständen sind oben beschrieben.
