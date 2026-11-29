# Heven-Integration auf GitHub

Grundlage sind die GitLab-Referenzänderungen !8, !17 und !22. Der aktuelle GitHub-Stand enthält zusätzliche Heven-Umgebungsassets und ein neueres Bodenmaterial; der Renderer wurde deshalb gegen diesen Stand abgeglichen. Die bisherigen Dateien bleiben erhalten. Die Innenhofdarstellung ersetzt einige frühere Mauer- und Treppen-Overlays durch neue, im Boden-Cache gezeichnete Architektur und bereits vorhandene Dekor-Sprites.

Kapitel VIII verwendet den Kampagnenplan für die globalen Wellen 141–160. Beim Start der Kampagne werden die angepassten Wege und 17 Bauplätze aktiviert. Ein neu gestarteter Endloslauf verwendet die bisherigen Wege und 13 Plätze. Bei direkter Fortsetzung nach Kampagnenende bleiben die gebauten Türme und die aktive Karte erhalten; die Endloszählung beginnt wieder bei Welle 33. Speicherformate werden nicht geändert.

Der Heven-CDN-Pilot ist nur mit `?td2Cdn=1` aktiv; die skalierten Einzelbilder erfordern zusätzlich `&td2HevenCompact=1`. Nicht zugeordnete Bilder bleiben lokal, ebenso der Standard ohne Parameter. Bei einem CDN- oder Dekodierungsfehler versucht der Assetmanager das lokale Original. Die 19 bekannten CDN-Originale sind über SHA-256 in `tests/heven-cdn-coverage.test.cjs` mit den lokalen Dateien abgeglichen. Zusätzliche GitHub-Sprites sind nicht Teil dieser 19 Zuordnungen.

Die Tests und Browseremulation belegen keine physische Android-Abnahme, reale FPS- oder Speichereinsparung und keine vollständige Netzwerk- oder Offline-Abnahme. Die historische Vorlage und künstlerische Interpretation bleiben unter `docs/WITTEN_HEVEN_PHOTO_REFERENCE_20261126.md` dokumentiert.
