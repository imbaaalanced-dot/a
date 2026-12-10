# v0.96: Messbasis tatsächlich geladener Menübilder

Basis: main `393d59a` (PR #591), 10.12.2026. Keine offenen PRs oder Issues
beim Arbeitsbeginn. Vorhandenes Bestandsinventar bleibt erhalten.

## Umsetzung und Wiederholung

`node tools/measure-image-startup.cjs` misst drei frische Browserprofile mit
412×915 Pixeln, DPR 1 und Touch-Emulation. CDN bleibt aus, externe HTTPS-Dienste
werden isoliert, lokale Antworten tragen `no-store`. Gemessen werden
Menübereitschaft nach Navigation und Bild-Resource-Timing bis Netzwerkruhe.
Je Anfrage werden Pfad, codierte Body-Bytes, Transfer-Bytes und Dauer protokolliert.
SVG gehört zu diesem Netzwerkbestand. Gleiche Chromium-Version und Maschine
für Vergleiche verwenden; Zeitwerte schwanken mit der CI-Last.

`TD2_IMAGE_ROOT=/absoluter/pfad/dist` wählt einen anderen Checkout;
`TD2_CHROMIUM_EXECUTABLE` optional einen installierten Chromium-Browser.
Die CI-Anbindung ist in Folge-PR #593 als separater Job `Portrait image baseline`
ergänzt (Workflow über die angemeldete GitHub-Weboberfläche gespeichert).
Er führt drei frische Profile aus und bewahrt das JSON als `v096-image-startup`
auf. Die Kurzfassung steht zusätzlich im Job-Log.

Der erste echte CI-Lauf schlug bei drei HTTP-404-Probes der noch nicht
gelieferten v095-Menügrafiken fehl. Das bestehende Asset-Gate bestätigt den
Fallback-Vertrag. Deshalb werden ausschließlich die drei exakten Portrait-
Pfade als optional gemeldet, solange die jeweilige Datei im Checkout fehlt.
Sobald sie existiert, ist auch ihr Ladefehler fatal. Fehlgeschlagene optionale
Probes bleiben in `imageAttempts` und `optionalMissing` sichtbar; die
Summen `encodedBytes` und `transferBytes` zählen nur geladene Bilder.
Unerwartete HTTP-Fehler, JS-Fehler und ein leerer Bildbestand bleiben fatal.

Dies misst weder Bilddekodierung noch RAM oder tatsächliche Android-Leistung.
Es ist ausschließlich die kalte Menü-Messbasis, keine Kampagnenmessung und
kein Nachweis einer Optimierung. Spielstände werden nur im frischen,
anschließend verworfenen Browserprofil erzeugt. Runtime und Assets unverändert.

## Prüfungen und Grenzen

Lokal bestanden: Desktop- und Mobile-Gameplay (`game.test.cjs`),
`assets.test.py`, `asset-cdn-regression-v096.test.cjs`.
Browserlauf lokal blockiert: `/usr/bin/chromium` verweist auf eine fehlende
Binärdatei, Playwright-Download wird vom Netzwerk abgewiesen. Keine lokalen
Browser-Messwerte behauptet; CI-Artefakt nach erfolgreichem Lauf auswerten.

Beim Start fehlgeschlagener Pages-Lauf 48579917601: Build erfolgreich,
Deployment zehn Minuten bei `syncing_files`, anschließend Timeout. Nur
fehlgeschlagene Jobs erneut gestartet; keine Änderung am Deployment-Code.
Veröffentlichung erst nach erfolgreichem Deploy und HTTPS-Prüfung bestätigen.

Nächster Schritt: größten tatsächlich geladenen Bildsatz anhand des JSON
wählen, verlustfrei als neue Ableitung optimieren und unter identischen
Bedingungen vergleichen. Physisches Android und vollständige v0.96-Freigabe offen.
