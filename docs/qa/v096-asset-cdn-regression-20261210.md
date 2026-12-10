# v0.96 Regression „Grafikoptimierung und Cloudinary" – erster Abnahmestand

Stand: 2026-12-10. Umfang: konsolidierte Asset-/CDN-Regression gemäß ROADMAP v0.96
(erstes Paket: Duplikate, CDN-Fallbacks, Cache-Keys, Lazy-Load-Verträge, Manifeste).
Nur Leseprüfungen gegen `dist/`; `originals/` unangetastet.

## Ergebnis (Teststufe 1, Node)
- Neu: `node tests/asset-cdn-regression-v096.test.cjs` – bestanden. Prüft:
  - 587 Dateien unter `dist/assets/` ohne byte-identische Duplikate (SHA-256);
  - CDN-Pilot (`dist/cdn-asset-map.js`) ist opt-in (`?td2Cdn=1`), 25 gemappte Keys
    haben jeweils eine lokale Fallback-Datei, CDN-URLs tragen immutable `v…`-Versionen
    und `fallback` zeigt auf den lokalen Pfad; deaktiviert bleibt die Auflösung lokal;
  - alle lokalen script/style-Referenzen in `index.html` existieren und tragen
    Cache-Keys im korrekten Format;
  - Lazy-Load-Module (enemy-animations, enemy-art-v5, flight-enemies, boss-fx-v5)
    geben bei kalter/fehlerhafter Art `false` zurück (Offline-Fallback aktiv);
  - Elemental-/Flight-Manifeste parsen und referenzieren vorhandene Dateien.
- Bestehende Suiten bestanden: `cdn-asset-map`, `heven-cdn-coverage`,
  `cache-busting`, `assets-headers` (Python), `static-404-gate` (Python),
  Pflicht-Tests `game.test.cjs` (desktop + `TEST_MOBILE=1`), `assets.test.py`.

## Befunde
- Keine Duplikate gefunden (0 doppelte SHA-256-Hashes über 587 Dateien).
- Keine Regression; keine Code- oder Asset-Änderungen nötig.

## Offene Punkte (v0.96 gesamt)
- Vorher/Nachher-Messungen (Download-/Decode-Größen, Ladezeiten) stehen noch aus —
  erst nach konkreten Optimierungs changements sinnvoll, keine Zahlen behauptet.
- Stufe 2/3 in der PR-CI dieses PRs; Stufe 4 (physisches Android) nach Auslieferung
  der finalen v095-WebP offen.
- Cloudinary-Spiegelung der v0.95-Menügrafiken (laut docs/v095-menu-genart-20261209.md)
  bleibt beim Inhaber.
