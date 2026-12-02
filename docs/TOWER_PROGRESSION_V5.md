# Türme: fünf Stufen und lokale Grafiken

Die fünf baubaren Familien (Bogen, Kanone, Magie/Frost, Riftlanze, Kaserne) haben je fünf eigene WebP-Gebäude. Das Hauptspiel und die Bauvorschau verwenden ausschließlich `assets/towers-v5/`. Die Bilder stammen aus dem am 02.12.2026 gelieferten Paket `Denkmal-TD2-Turmupgrade-v5.zip`; die Prüfsummen stehen im Asset-Manifest. Die 512 × 512 px großen Bilder haben Alpha und einen gemeinsamen Fußpunkt bei [256, 488]. Sterne werden separat für alle fünf Stufen gezeichnet.

Die Bilder werden bei Bedarf relativ zur Spielseite geladen, mit höchstens vier laufenden Downloads. Bis zum Laden erscheint die neutrale Canvas-Silhouette, nie eine alte Gebäudegrafik. Der alte Bumerang bleibt für historische Spielstände mechanisch lesbar, ist nicht kaufbar und hat keine alte Gebäudegrafik mehr. Projektile, Treffer-Effekte und Soldatenatlanten bleiben. Rekruten der Kaserne IV/V nutzen weiterhin die Werte und Animationen der Miliz-Stufe III.

Prüfung: `node tests/tower-art-v5.test.cjs`, `node tests/barracks.test.cjs`, `node tests/game.test.cjs`, `TEST_MOBILE=1 node tests/game.test.cjs`, `python3 tests/assets-headers.test.py` und `node tools/verify-canonical-style2-browser.cjs`.
