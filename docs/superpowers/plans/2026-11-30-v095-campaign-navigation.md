# v0.95 Kampagnennavigation – Implementierungsplan

**Ziel:** Herbstwacht mit bestehender regionaler Übersicht, 2×2-Galerie und ausdrücklichem Levelstart verbinden. Vorbereitender v0.95-Branch; keine Versionsfreigabe, kein Merge vor v0.90–v0.94.

**Architektur:** `dist/level-gallery.js` bleibt eine Präsentationsschicht auf den ursprünglichen Kampagnenbuttons. `game.js` behält Spielstarts, Freischaltungen, Entwicklerisolation und Speicherformate. Vorhandene Style-2-WebPs und regionale Layoutpositionen aus WORLDMAP_MENU_V2 werden wiederverwendet; keine neuen historischen Darstellungen.

**Bestand:** main 911d2b7; #108/#394/#396 gemergt, #73 geschlossen ohne Merge. Offener PR #462 betrifft Ansturm, nicht diese Dateien; Issue #474 blockiert v0.90. Das native Hauptmenü ersetzt bereits den alten portrait-home-v1-Decorator. Acht Kapitel, Galerie, opt-in Karte/Details, Heldenwechsel, Inventar mit Vergleich/Seltenheiten, Optionen, Preloader und kompaktes HUD existieren. Nicht neu erfinden.

## Schritte

- [ ] Regressionstest für erreichbare Karte/Galerie-Umschaltung, Details aus beiden Ansichten, Sperrenschutz, Escape/Zurück, vertikale Wischgesten und Bildfehler schreiben und vor Umsetzung scheitern sehen.
- [ ] `dist/level-gallery.js` und `.css`: Karte als Kampagneneinstieg, Umschalter, 2×2-Galerie, Fokus/Rückkehr, explizite Startbestätigung, Stadt-/Abschlussangaben, neutrale Bildfehler. Keine Speicherzugriffe hinzufügen.
- [ ] Betroffene Cache-Keys aktualisieren; Browserwerkzeuge an ausdrückliche Startbestätigung anpassen. Bestehende Navigation, Inventar, Import/Export und Entwicklerisolierung regressionsprüfen.
- [ ] Automatisierte Chromium-Prüfung 320/360/412/480 px + Desktop, Touch/Swipe, Keyboard, Bildausfall und Navigationsintegrität; Vorher/Nachher-Screenshots. Lokal fehlender Browser: CI führt dieselben Prüfungen aus.
- [ ] PR und isolierte HTTPS-Vorschau mit Build-SHA und separatem localStorage-Namensraum erstellen. Pflicht-CI verifizieren. v0.95 und Gesamtauftrag ausdrücklich nicht als abgeschlossen ausweisen.

## Risiken und Prüfgrenzen

- Statusänderungen an Originalbuttons müssen Details sofort schließen; versteckte Denkmalnamen dürfen auch nicht über aria-label durchsickern.
- Vertikales Scrollen darf keine Galerie-Seite wechseln. Fokus darf nicht in versteckten Details landen.
- CSS-Transformationen des v4-Styles dürfen Kartenknoten beim Antippen nicht versetzen.
- Fehlende Grafiken dürfen weder die Navigation blockieren noch Endlosschleifen auslösen.
- Das Live-Spiel und der Ansturm-PR bleiben unverändert. Ansturm-Verlinkung ist separat zu klären, weil der aktuelle Stand die frühere Runtime bewusst abtrennt.
