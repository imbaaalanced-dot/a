# v0.96 – Runtime-Bildbestand: Größeninventar

Stand: 10.12.2026, Branch-Basis `main` = `71513af`. Das Inventar umfasst alle
Rasterdateien unter `dist/assets/`, einschließlich Quellen und nicht aktiv
referenzierter Altbestände. Es ist eine Obergrenze des Repository-Bestands,
keine Messung der tatsächlich geladenen Spielbilder.

Erzeugt mit `node tools/audit-runtime-image-payload.cjs`. Das Werkzeug liest nur
Dateimetadaten und Bildmaße (ImageMagick `identify`); es ändert keine Dateien.
Der Selbsttest `node tools/audit-runtime-image-payload.cjs --self-test` wurde
ausgeführt.

| Format | Dateien | Codierte Bytes | Rechnerische RGBA-Bytes |
| --- | ---: | ---: | ---: |
| WebP | 358 | 45,234,874 | 613,862,060 |
| PNG | 84 | 8,604,379 | 53,227,024 |
| **Gesamt** | **442** | **53,839,253** | **667,089,084** |

Die RGBA-Werte ergeben sich aus `Breite × Höhe × 4` je Datei. Sie sind keine
RAM-Messung: Browser-Ladeverhalten, Mehrfachreferenzen, Canvas-Kopien,
Kompression im Decoder und gleichzeitig geladene Szenen sind nicht abgebildet.

Größte codierte Dateien im Bestand:

| Datei | Bytes | Pixel |
| --- | ---: | ---: |
| `assets/stone-terrain-v27.png` | 3,388,067 | 1254×1254 |
| `assets/asset-atlas.webp` | 2,006,862 | 1536×1024 |
| `assets/enemies/walk-style2.webp` | 1,996,594 | 640×3360 |
| `assets/enemies/walk-v1.webp` | 1,792,224 | 640×3360 |
| `assets/elemental/enemies-walk-style2.webp` | 1,361,762 | 1152×1152 |

Ein Vorher-Nachher-Vergleich ist noch nicht möglich, weil dieser Patch keine
Bilddateien optimiert. Die vorherige [Startup-Größenbasis vom
03.12.2026](../PERFORMANCE_STARTUP_BASELINE_20261203.md) misst JS/CSS-Quellgrößen
und ist kein Bildvergleich. Als Nächstes muss ein klar abgegrenzter, aktiver
Bildsatz optimiert und mit demselben Werkzeug erneut gemessen werden. Danach
folgen Browser-Ladezeit/Decode-Messungen und gegebenenfalls die Geräteprüfung.
