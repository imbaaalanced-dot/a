# DENKMAL TD2 – Kapitelreise und Ruhrgebiet-Atlas

Vergleich des Hauptmenüs von [v1.05 auf Main](https://github.com/imbaaalanced-dot/a/commit/c718551ec39945ff070f9b52320ce378c1f68cf1) mit der integrierten Fassung. Die Aufnahmen zeigen das Spiel mit frischem Profil nach Wahl der deutschen Sprache. Chromium emulierte Touch im Android-Hochformat mit einem CSS-Pixel pro Bildpunkt. Die externe Schriftquelle der Ausgangsversion war in der Testumgebung nicht erreichbar. Die neue Fassung lädt beide Schriften lokal.

| Ansicht | Vorher | Nachher |
| --- | --- | --- |
| 320 × 568 | [Main](before-320.webp) | [Reise](after-320.webp) |
| 360 × 800 | [Main](before-360.webp) | [Reise](after-360.webp) |
| 412 × 915 | [Main](before-412.webp) | [Reise](after-412.webp) |
| 1366 × 800 | [Main](before-1366.webp) | [Reise](after-1366.webp) |

<img src="before-360.webp" width="320" alt="Bisheriger Start mit Karte"> <img src="after-360.webp" width="320" alt="Neue Reise mit Westhofen, Marcel und Wacht beginnen">

[Erster Start](lang-360.webp) · [English](english-360.webp) · [Bestehender Spielstand](mixed-360.webp) · [Gesperrtes Kapitel](locked-360.webp) · [Atlas](atlas-360.webp) · [Herdecke](herdecke-360.webp) · [Helden](heroes-360.webp) · [Rüstkammer](armory-360.webp) · [Optionen](options-360.webp)

## Prüfung am Spiel

`python3 -m http.server 3000 --directory dist` startet den statischen Build. Die [Reise](http://localhost:3000/) ist das Standardmenü. Die bestehende klassische Ansicht ist für die bisherigen Browserprüfungen unter `?menu=classic` erreichbar. Der [freigegebene Prototyp](https://github.com/imbaaalanced-dot/a/tree/c5c1032655658b692ee1acc4bb1137c0cc83ddda/prototypes/menu) bleibt im ersten Commit.

```sh
node tests/game.test.cjs
TEST_MOBILE=1 node tests/game.test.cjs
python3 tests/assets.test.py
node tests/cache-busting.test.cjs
TD2_MENU_SCREENSHOTS=/tmp/td2-menu node tools/verify-journey-browser.cjs
node tools/verify-chapter-transfer-browser.cjs
node tools/verify-portrait-menu-browser.cjs
node tools/verify-game-cold-start-browser.cjs
node tools/measure-image-startup.cjs
```

- Der neue Chromium-Test bedient die fünf Bereiche, prüft Sprache, Ziele ab 44 × 44 CSS-Pixeln, Karten, Bilddekodierung, Heldenwechsel, Inventar, Optionen, Zurück und die Sichtbarkeit des Starts. Er benutzt je Größe einen eigenen Browserkontext.
- Ein echter Start in Westhofen mit Kim führt über den vorhandenen Testzugang zur letzten Welle. Die reguläre Sieglogik schaltet Kirchende frei. Für die weiteren Karten und abgeschlossenen Zustände setzt der Test die vorhandenen Fortschrittsfunktionen ein. Das ist kein kompletter Spieldurchlauf über sieben Kapitel.
- Der Importtest bestätigt die Übernahme im Spiel und kontrolliert Beute, Entwicklerstatus und Kapitelzugang. Die bisherige Browserprüfung läuft zusätzlich am klassischen Menü und prüft unter anderem den Turmbau mit Touch. Die Pflichtbefehle für Gameplay und Mobile meldeten je 107 bestandene Prüfungen. Physisches Android und lange Spielsitzungen bleiben offen.

## Ausgangsfehler getrennt vom Menü

Auf `c718551` bestanden lokal 34 von 37 aufgerufenen Befehlen im ersten Durchlauf. Der Testjob im [Workflow des Prototyps](https://github.com/imbaaalanced-dot/a/actions/runs/51957735436) scheiterte ebenfalls beim bisherigen Menütest. Der Prototyp hatte `dist/` noch nicht geändert.

1. `ui-menu-regression-v095.test.cjs` erwartete v1.04. Die Metadaten tragen v1.05.
2. `touch-build.test.cjs` ruft `v104-first10.test.cjs` auf. Die alte Prüfung für das Abbrechen des automatischen Laufens berücksichtigte das gleichzeitige Ausblenden des Hinweises nicht. Im anschließenden `v105-ui-portrait.test.cjs` benötigte der strikte Arrayvergleich eine Kopie aus dem VM-Kontext. Beide Prüfungen bleiben aktiv.
3. Der lokale Kaltstart mit System-Chromium 156 überschritt beim Klick auf `#tutorialSkip` das Zeitlimit. Auf demselben Main-Stand bestand die Wiederholung im Chromium Headless Shell 159 mit vier Starts, Harkortturm und Westhofen. Die ursprüngliche Zeitgrenze bleibt unverändert.

## Entscheidungen

Der nächste Einsatz ist das erste offene, noch nicht abgeschlossene Kapitel in `DenkmalLevels.route`. Sind alle abgeschlossen, bietet die Reise Westhofen zum Wiederholen an. Die Kapitelnummer ist die Position in der Reise. Die internen IDs bleiben 7, 3, 4, 5, 6, 8, 9. Die Karten verwenden die gespeicherte Restaurierung, da der Spielstand keine Zwischenwelle je Kapitel enthält. Persönliche Erinnerungen folgen dem Journal des jeweiligen Laufs. Alle regulären und alten Freischaltungen kommen aus `campaignState()`.

[Ansturm](https://gitlab.com/imbaaalanced/ansturm) ist laut [Trennungsprotokoll](../../ANSTURM-SEPARATION-FINAL.md) ein eigenes Spiel. Das Menü verlinkt auf das Projekt und die vorhandene Exportseite für alte Spielstände. Der Export braucht denselben Browser und die ursprüngliche Adresse.

Die Karte zeigt angenäherte Stadtzentren in nordorientierter Projektion mit Breitenkorrektur. Der Verlauf der Ruhr von Schwerte bis Witten ist vereinfacht. Der Landschaftshintergrund ist eine Illustration.

### Bild- und Textquellen

- Westhofen und Heven verwenden die freigestellten [Spielmotive](../../qa/v098-westhofen-heven/README.md). [Westhofen](../../WESTHOFEN_LEVEL.md) und [Heven](../../WITTEN_HEVEN_PHOTO_REFERENCE_20261126.md) belegen Widmung und Inschriften.
- [Kirchende](../../LEVEL3_KIRCHENDE_MONUMENT_PHOTO_REFERENCE_20261112.md) und [Dorfkirche](../../LEVEL4_ENDER_DORFKIRCHE.md) unterscheiden das Ehrenmal von 1927 vom Löwen von 1879. Für den Löwen dient die bestehende Galeriegrafik.
- [Hohensyburg](../../LEVEL5_HOHENSYBURG.md), [Goethestraße](../../GOETHESTRASSE_LEVEL.md) und [Harkortturm](../../HARKORTBERG_LEVEL.md) verwenden die lokalen Spielgrafiken. Weitere Ortsvergleiche finden sich im [Fotoprotokoll](../../qa/v096-orte/README.md).
- Heldenporträts gemäß `canonical-hero-art-v5.js`. Schriften aus `@fontsource-variable/cinzel` und `@fontsource-variable/inter`, jeweils 6.0.0, Latin, WOFF2. Die SIL-OFL-Lizenzen liegen in [fonts](../../../dist/assets/menu/fonts/).
