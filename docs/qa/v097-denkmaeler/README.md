# v0.97 · Kirchende und Ender Dorfkirche

[Vergleich mit 64 px](vergleich-64.png) und [128 px](vergleich-128.png). Links steht der bisherige Export, rechts die neue Variante. Die oberen Bilder zeigen Kirchende, die unteren den Schlafenden Löwen. Die [bisherigen WebP-Dateien](bisher/) stammen unverändert aus 569ddbf.

| Kapitel | Spielaufnahme vorher | Spielaufnahme nachher | WebP vorher | WebP nachher |
| --- | --- | --- | ---: | ---: |
| 3 · Kirchende | [Pfeiler](vor-3.png) | [Pfeiler](nach-3.png) | 38.434 Byte | 40.326 Byte |
| 4 · Dorfkirche | [Löwe](vor-4.png) | [Löwe](nach-4.png) | 78.850 Byte | 84.370 Byte |

Die beiden KI-Illustrationen folgen den bisherigen Sprites und den Fotoprotokollen für [Kirchende](../../LEVEL3_KIRCHENDE_MONUMENT_PHOTO_REFERENCE_20261112.md) und den [Löwen](../../STYLE2_KIRCHENDE_LION_PHOTOS_20261112.md). Der Pfeiler hat hellere Stufenkanten. Auf dem Löwensockel trennen Licht und Schatten Kopf und Pfoten vom Gesims. Der generierte Entwurf enthielt einen falschen Ortsnamen. Im aktiven WebP stammt die Schriftfläche deshalb aus der archivierten Tafel. Feine Schrift bleibt in der Spielansicht nur begrenzt erkennbar.

Die WebP-Exporte behalten 261 × 425 und 512 × 608 Pixel. Der ältere Pfeiler verdeckte bei 235 Welteinheiten Höhe den nördlichen Bauplatz teilweise. Bei 192 Einheiten und gleichem Zeichenanker bleibt der Marker sichtbar. Vergleich der mittleren 60 × 48 Projektionseinheiten je Bauplatz mit den aufrechten Sprites bei Bodentiefe 0,82 und Alpha über 100 von 255. In Kapitel 3 sank die Zahl der Überschneidungen von einer auf null bei zwölf Plätzen. In Kapitel 4 blieben alle 14 frei. Die Prüfung umfasst die beiden Denkmäler und leere Bauplätze.

Chromium mit 412 × 915 CSS-Pixeln, DPR 1 und Touch-Emulation. Im isolierten Entwicklerprofil wurde die Baupause für vergleichbare Kamerapositionen auf 15 Sekunden gesetzt. Vorher mit bisherigem game.js und bisherigen Bildern, danach mit den aktuellen Dateien. Start der Wellen 41 und 61 per Touch und erster Gegner geprüft. Der separate Browserlauf für Desktop und Touch prüfte beide Schauplätze. Die lokalen Pflichtläufe, der WebP-Test für Kirchende sowie Standort-, Cache-, CDN- und Referenztests bestanden. Für diese Änderung liegt noch keine physische Android-Abnahme vor.
