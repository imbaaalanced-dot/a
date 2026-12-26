# DENKMAL TD2 – Hauptmenü 2.0

Klickbarer Entwurf für die Designfreigabe auf Basis von v1.05. Das Startmenü unter `dist/` bleibt für diesen Schritt unverändert. [Bildvergleich und Prüfergebnisse](../../docs/qa/menue-2-0/README.md)

## Vorschau

Im Repository mit Node 22 ausführen. Für den Browsertest werden Playwright und Chromium benötigt.

```sh
node prototypes/menu/build.cjs .menu-preview/index.html
TD2_MENU_SCREENSHOTS=.menu-captures node prototypes/menu/verify.cjs .menu-preview/index.html
python3 -m http.server 3000 --directory .menu-preview
```

Die erzeugte HTML-Datei enthält die Schriften, Original-WebPs und benötigten Skripte. Sie kann auch einzeln im Browser geöffnet werden. Für den Test mit einem bestehenden Spielstand muss der Browser dieselbe Origin verwenden. Der Browser trennt lokale Dateien und unterschiedliche Hosts. Der Test legt deshalb zusätzlich ein vorhandenes Profil in einem eigenen Browserkontext an.

- **Reise** zeigt das nächste offene Denkmal. Die Fortschrittszeile öffnet die Kapitelreise. Ein erneuter Tipp auf die aktive Reise öffnet sie ebenfalls. Nach dem letzten Sieg steht Westhofen zum Wiederholen bereit.
- **Wacht beginnen** zeigt in diesem Entwurf den Übergabepunkt zum Kampf. Mit **Sieg simulieren** lässt sich die nächste Freischaltung testen. Endlos- und Entwicklerläufe haben diese Aktion nie. Denkmal-Ansturm bleibt ein separates Spiel.
- **Atlas** zeigt die fünf spielbaren Städte. Die Stadtansicht bündelt die historischen Kurztexte und Kapitel. Auch gesperrte Orte lassen sich ansehen.
- **Helden** zeigt die Ausrüstung im Bild, das Kampfprofil und die persönliche Vorstellung aus `hero-saga.js`. Die **Rüstkammer** bedient das vorhandene Beutemodell. Die Schmiede respektiert dessen Voraussetzungen.
- **Optionen** demonstriert die Einstellungen. Der Spielstandbereich erklärt die isolierte Sitzung und kann sie zurücksetzen. Audio, Renderer, tatsächlicher Spielstart und Import/Export des Spiels bleiben bis zur Integration im bestehenden Spiel.

## Daten und Grenzen

`build.cjs` übernimmt für den isolierten Test die privaten Hilfsfunktionen für Einstellungen, Freischaltungen, Restaurierung und Siegesflags aus `game.js`. Die Quellgrenzen werden beim Bauen geprüft. Diese temporäre Brücke entfällt bei der Integration in den Menücontroller. Die Route kommt aus `levels.js`, die Wellen aus `campaign-20-wave-plan.js` beziehungsweise den Leveldaten und die Ortsnamen aus `level-gallery.js`. Reise und Atlas verwenden dieselbe Ansicht des Fortschritts.

`sandbox.js` liest über die vorhandenen Spielmodule und fängt deren Schreibzugriffe im Arbeitsspeicher ab. Nur beim Sprachwechsel werden Änderungen über den Reload des vorhandenen i18n-Schalters in `sessionStorage` weitergereicht und gleich wieder entfernt. Nur `td2-language` wird durch das originale `i18n.js` dauerhaft gesetzt. Ein gewöhnliches Neuladen verwirft die Simulation. Die Kampagne speichert keine Zwischenwelle je Kapitel. Die Karten zeigen den Abschluss und die echte Restaurierungsstufe.

Die Karte verwendet angenäherte Stadtzentren, eine nordorientierte Projektion mit Breitenkorrektur und eine vereinfachte Ruhr von Schwerte bis Witten. Die Umgebung der Denkmäler ist eine atmosphärische Illustration. Der Atlas ist keine Vermessung.

### Bild- und Textquellen

- Westhofen und Heven verwenden die freigestellten [Spielmotive](../../docs/qa/v098-westhofen-heven/README.md). [Westhofen](../../docs/WESTHOFEN_LEVEL.md) und [Heven](../../docs/WITTEN_HEVEN_PHOTO_REFERENCE_20261126.md) belegen Widmung und Inschriften.
- [Kirchende](../../docs/LEVEL3_KIRCHENDE_MONUMENT_PHOTO_REFERENCE_20261112.md) und [Dorfkirche](../../docs/LEVEL4_ENDER_DORFKIRCHE.md) unterscheiden das Ehrenmal von 1927 vom Löwen von 1879. Für den Löwen dient die bestehende Galeriegrafik.
- [Hohensyburg](../../docs/LEVEL5_HOHENSYBURG.md), [Goethestraße](../../docs/GOETHESTRASSE_LEVEL.md) und [Harkortturm](../../docs/HARKORTBERG_LEVEL.md) verwenden die lokalen Spielgrafiken. Weitere Ortsvergleiche finden sich im [Fotoprotokoll](../../docs/qa/v096-orte/README.md).
- Heldenporträts gemäß `canonical-hero-art-v5.js`. Schriften aus `@fontsource-variable/cinzel` und `@fontsource-variable/inter`, jeweils 6.0.0, Latin, WOFF2. Die SIL-OFL-Lizenzen liegen in [fonts](fonts/) und in der HTML-Datei.
