# Grafikpass nach Spieltest · 2. Dezember 2026

Sichtprüfung: Kapitel 1 bis Welle 3, Browser-Hochformat und Desktop. Dieser Patch
ändert keine Kampagnenfreischaltungen, Wegpunkte, Trefferflächen, Turmwerte oder
kanonischen Turmsprites. Die Kapitelvorschau und Galerie behalten ihre lokalen
WebP-Szenen; gesperrte Galerieeinträge laden keine Kapitelbilder.

- Die Kartenillustration ist eine eigens gestaltete, **nicht maßstabsgetreue**
  Skizze. Die Reihenfolge Kemnader See, Harkortsee, Hengsteysee von Westen nach
  Osten folgt [Ruhrverband, Ruhrgütebericht 2024, Abb. 7.1](https://ruhrverband.de/fileadmin/user_upload/Service/Publikationen_und_Downloads/Ruhrguetebericht_2024.pdf#page=60).
  Ortsnamen, Sperre und Kapitelreihenfolge bleiben bedienbare Elemente.
- Vermächtnisse erhalten sechs separate SVG-Piktogramme; Texte und Effekte
  ändern sich nicht. Die Dekoration läuft ohne externe Ressourcen.
- Die organischen Wegränder werden einmalig im vorhandenen Level-1-Cache
  gezeichnet. Kanonische Türme bekommen einen flachen Bodenkontakt, keine neue
  Textur. Originale bleiben unverändert.
- Das Marcel-Porträt wurde vom freigegebenen v7 abgeleitet. Nur grüner Farbstich
  nahe den Stiefeln wird korrigiert, Transparenz und Identität bleiben erhalten.
  Reproduktion: `python3 tools/make-visual-polish-assets.py` (Pillow).
- Im Hochformat hat der Wellenkasten den Startknopf neben dem Status; bei
  schmaler Mausansicht bleiben Arsenal und Turmaktionen in festen Reihen.
  Touch bleibt bei kontextbezogenen Aktionen und getrennten großen Tasten.
