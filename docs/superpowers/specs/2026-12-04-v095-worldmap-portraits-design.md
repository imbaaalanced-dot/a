# Weltkartenmenü v0.95 – Bildknoten und Auswahlpanel

Ziel: Die illustrierte Mittelvariante der Nutzerreferenz mit Bronze-/Steinelementen der rechten Variante schrittweise auf die vorhandene Kampagnenkarte übertragen. Diese Entscheidung ist ein Arbeitsvorschlag, keine neue Freigabe der Version.

## Erster Patch
- Vorhandene lokale Kapitel-WebP in freien Kartenknoten verwenden. Gesperrte Knoten behalten Symbol und Schloss, keine Freischaltung oder Vorschau-Anfrage.
- Karte bei Auswahl sichtbar lassen, genau einen Knoten per aria-expanded kennzeichnen, Auswahlpanel kompakt unter der Karte.
- Ursprüngliche Startbuttons, Browser-Zurück, Save-/Unlock-Logik und Galerie-Fallback erhalten.
- Keine Cloudinary-Abhängigkeit, keine neuen Save-Keys, keine Änderung an Ansturm.

## Vorgehen und Prüfungen
Die bestehende Karte erweitern statt eine zweite Navigation zu bauen; ein flacher Screenshot wäre nicht interaktiv und ein kompletter Neubau würde die vorhandenen Zustände duplizieren.
- Regression: tests/campaign-navigation.test.cjs (Bilder, Fehlerfallback, Sperren, Auswahlwechsel, Galerie).
- Cache-Versionen in index.html und tests/cache-busting.test.cjs synchronisieren.
- Node-Pflicht-CI, Browser-Smoke und Android-Portrait-Emulation bei 320/360/390px prüfen. In einer isolierten JS-Ausführung mit kompatiblem Testadapter waren die zwei neuen Fälle vor der Änderung rot und danach acht von acht Fällen grün; die reguläre Node-/Browser-Prüfung bleibt offen.
- Nächste Ausbaustufe: echte Landschaftsillustration, permanentes Kampagnen-Home, fünf Dock-Elemente nur bei existierenden Zielen, echte Fortschrittsanzeige statt erfundener Sterne oder Währungen. Kein Eingriff in die v0.90-Release-Reihenfolge.
