# Grafik-Regelwerk Denkmal TD2

**Stand:** 28.12.2026  
**Geltung:** verbindlich für alle Grafiken von Denkmal TD2.  
**Vorrang:** Bei Widerspruch zu älteren Grafikdokumenten gilt dieses Regelwerk. `AGENTS.md` bleibt das Agent-Rollenprofil; dieses Dokument ist die einzige verbindliche Grafikquelle.

Historische Pässe, Style-2-Notizen und abgelöste Spezifikationen liegen unter [`docs/archive/graphics/`](archive/graphics/README.md). Ortsfeste Fakten stehen in den [Level-Briefs](graphics/levels/README.md). QA-Protokolle bleiben Nachweise ihres Datums, keine zweite Regelquelle.

Werte ohne Kennzeichnung sind aus aktuellem Code, Tests oder dem ausgelieferten Bestand abgeleitet. Werte mit **NEUER VORSCHLAG** gelten erst nach Bestätigung durch den Projektinhaber.

Der Projektinhaber hat das letzte Wort zur Kunstrichtung. In der bestehenden Projektdokumentation heißt diese Rolle **Malle**. Die Spielfigur Marcel ist davon zu unterscheiden. Neue Vorschläge in diesem Dokument warten auf diese Bestätigung.

---

## 1. Gemeinsame Regeln

### 1.1 Stil

Denkmal TD2 ist eine **2.5D-Darstellung auf Canvas 2D**, keine echte 3D-Kamera und keine gedrehte Isometrie. Der Look ist **Graphic Dark Fantasy**: handgemalte, realistisch stilisierte Materialien, klare Silhouetten, lesbar im Hochformat.

Verbindliche Materialien: dunkler verwitterter Stein, Schiefer, feuchte Erde, Moos, altes Holz, Bronze, Eisen, dunkelblaue Stoffe. Goldkanten nur zurückhaltend.

Verbündete Akzente: dezentes türkises Runenlicht. Feindliche Tore und feindliche Warnfarben: Rot. Türkis nicht als allgemeine Dekoration verwenden.

Keine Schrift, keine Rasterlinien, keine UI und keine Wasserzeichen in Spielsprites. Historische Inschriften eines realen Denkmals dürfen nur übernommen werden, wenn sie in der Referenz belegt und in der Spielgröße noch als Teil des Denkmals lesbar sind. Unleserliche Kleinschrift nicht erfinden.

Pixel-Art ist kein aktueller Produktionsstil. Der optionale Pixel-Marcel-Atlas bleibt ein vorhandener Sonderbestand, kein Vorbild für neue Grafiken.

### 1.2 Perspektive und Projektion

Quelle: `dist/style2-phase6.js`.

- Welt: `3072 × 3072`, Mittelpunkt `(1536, 1536)`.
- Bodenprojektion: `project = ((x - cx) * z, (y - cy) * z * 0.82)`. Der Tiefenfaktor ist **0,82**.
- Stehende Sprites werden mit `upright()` gegen die Bodenstauchung aufgerichtet. Sie behalten denselben erhöhten Blickwinkel.
- Boden, Wege, Bauplätze und Kontaktschatten liegen in der gestauchten Bodenebene.
- Figuren, Türme, Denkmäler, Bäume und aufrechte Props stehen aufrecht und nutzen einen **Bodenanker**.
- Keine frei erfundene 3D-Isometrie, keine wechselnde Kamerahöhe zwischen Kategorien.

Neue stehende Grafiken werden in derselben erhöhten Dreiviertelansicht angelegt wie der bestehende Style-2-Bestand. Spiegeln ersetzt keine eigens gezeichnete Blickrichtung.

### 1.3 Licht und Palette

- Spielwelt: warmes Licht von **links oben**, satte Schatten, klare Trennung von Weg, Bauplatz und Denkmal.
- Hauptmenü „Herbstwacht“: tiefblaugrauer Abendhimmel, warmes Gold-Seitenlicht von links, Bodennebel, nass-dunkler Schiefer, Bernsteinlaub, türkises Runenlicht nur als Verbündeten- und Fokusakzent.
- Menüpalette: Slate `#0b141a` / `#0e171c`, Bernstein `#d9a45b`, Gold `#f0ce8f`, Bronze `#8a6a3b`, Runen-Türkis `#58c8b0` / `#9ce9ee`.
- Ortslicht darf die gemeinsame Richtung nicht umkehren. Kühlere Abendstimmungen (Westhofen, Harkort) bleiben Varianten derselben Lichtrichtung.

### 1.4 Realistische, wiedererkennbare Denkmäler

Für reale Schauplätze haben Silhouette, Materialien und Lagebeziehungen Vorrang vor freier Fantasy-Ausschmückung.

- Das Denkmal muss am realen Vorbild erkennbar sein.
- Heutiger Bauzustand gilt, sofern ein Brief keinen anderen freigegebenen Zustand nennt.
- Historische Bauzustände nicht mit dem heutigen Zustand vermischen. Hohensyburg zeigt die heutige Pylonanlage, nicht die Dreiturmanlage von 1902.
- Kirchende (Kriegerdenkmal an der Straße) und Ender Dorfkirche mit schlafendem Löwen sind zwei getrennte Orte.
- Heven ist das Ehrenmal mit vier Pfeilern, nicht die Adlersäule an der evangelischen Kirche.
- Spielkarten sind Annäherungen, keine Vermessung. Abweichungen für Laufwege, Bauplätze und Hochformat-Lesbarkeit im PR festhalten.
- Fehlende Schlüsselfotos gezielt mit Motiv und Blickrichtung anfragen.

Fiktive Orte (Einleitung, Labyrinth) brauchen keine historischen Fotos, müssen aber denselben Stil, dieselbe Projektion und dieselbe Lesbarkeit einhalten.

### 1.5 Referenz- und Lizenzworkflow

Jedes neue oder ersetzte Bild erhält ein Quellenprotokoll:

| Feld | Inhalt |
| --- | --- |
| Quelle | URL, Archivsignatur oder „generiert aus Referenzbeschreibung“ |
| Urheber | Name oder „unbekannt“ |
| Datum | Aufnahmedatum oder „unsicher“ |
| Motiv | Objekt und Blickrichtung |
| Zustand | historischer oder heutiger Bauzustand |
| Lizenz | Nutzungsrecht; ohne Recht nur verlinkte Vorlage |
| Freigabe | Referenz-nur oder Asset-freigegeben |
| Sichtung | wer geprüft hat, Datum |

Regeln:

- `originals/` und freigegebene Heldenreferenzen bleiben unverändert.
- Fotos werden nicht als Runtime-Grafik veröffentlicht und nicht bildbearbeitet in Spielassets verwandelt. Denkmaldarstellungen entstehen aus detaillierten, foto-basierten Strukturbeschreibungen.
- Commons-Dateien haben je eigene Lizenz. Fremde Website-Fotos ohne Genehmigung bleiben Vorlagen.
- Nutzerfotos, die nur im Chat liegen, sind keine GitHub-Originale. Datum, EXIF und Rechte bleiben offen, bis sie belegt sind.
- Vorhandene brauchbare Assets zuerst prüfen. Originale nicht überschreiben. Neue Runtime-Dateien versioniert ablegen.
- Quellkennungen bleiben gültig: **R** Code/Doku, **F** externe Quelle, **K** künstlerische Vorgabe, **U** Nutzerfoto, **O** offen. Die frühere Sammelreferenz liegt unter [`docs/archive/graphics/graphics/LEVELDESIGN_REFERENCES_V5.md`](archive/graphics/graphics/LEVELDESIGN_REFERENCES_V5.md).

### 1.6 Statuskette

Jedes Asset durchläuft:

**Generiert → Technisch geprüft → Integriert → Im Spiel geprüft.**

- Technisch geprüft: Format, Maße, Alpha, Pivot, Budget, Ladepfad.
- Integriert: der zuständige Loader lädt genau diese Datei.
- Im Spiel geprüft: Darstellung in der echten Spiel- oder Menüansicht, Hochformat und Desktop.
- Physisches Android mit 4 GB RAM ist eine eigene Stufe. Browser- und Touch-Emulation ersetzen sie nicht.
- Nicht ausgeführte Prüfungen bleiben offen. Ein Merge ist keine Grafikabnahme.

### 1.7 Performance

Zielgerät: Android, 4 GB RAM, Hochformat, Touch. Desktop bleibt unterstützt.

Verbindliche Laufzeitgrenzen aus dem Code:

- Boden-Caches der Ortsrenderer: **1536 × 1536**.
- Keine neue Canvas-Allokation pro Frame nach dem Aufwärmen.
- Bilder lazy laden, außer der Start braucht sie. Gleichzeitige Dekodierung begrenzen; Turmloader: höchstens 4 parallele Decoder.
- CDN nur opt-in (`?td2Cdn=1`), lokaler Fallback bleibt Pflicht.
- Partikel: `MAX_PARTICLES = 240`. Bei niedriger Effektstufe höchstens 60 sichtbare Partikel, bei mittlerer höchstens 120. Schadenszahlen: 24, reduziert 8.
- Touch-Mindestbreite der Darstellung: STANDARD 360 px Portrait / 640 px Querformat, SPARMODUS 300 px. HOCH unverändert.
- Grafikmodi: STANDARD (`auto`), SPARMODUS (`low`), HOCH (`high`). SPARMODUS darf Auflösung und Effekte senken, nicht die Lesbarkeit von Weg, Denkmal und Bauplatz aufgeben.
- Neue Texturen: dekodierte Größe prüfen. Große Atlanten nicht zusätzlich zu bereits geladenen Einzelbildern derselben Figur halten.

Dateibudgets stehen bei der jeweiligen Kategorie. Wo ein Test eine Grenze pinnt, gilt die Testgrenze.

### 1.8 Verbindliche Spielgeometrie

`dist/levels.js` ist maßgeblich für Wege, Tore, Bauplätze, Monumentanker, Kirchenfußpunkt, Terrassen und Save-Keys.

Grafikarbeiten ändern diese Geometrie nicht. Wege entstehen aus den Leveldaten. Bodenkacheln enthalten keine fest eingebrannten Fantasiewege, außer ein bestehender Renderer zeichnet die Route bewusst aus denselben Punkten.

Abstände aus dem Environment-Bestand, weiter gültig für neue Bodendeko:

- mindestens 115 Weltpixel Abstand zu Laufwegen
- mindestens 88 Weltpixel Abstand zu Bauplätzen
- Denkmalnähe freihalten; `placementError` hält 110 Pixel um das Monument

Kamera, Kollision und Save-Formate bleiben unangetastet.

### 1.9 Letztes Wort zur Kunstrichtung

Routineexport, technische Prüfung und Integration gehören zum Auftrag. Neue Stilrichtungen, neue Heldenidentität, Änderung des Denkmalzustands und die hier markierten neuen Vorschläge entscheidet der Projektinhaber.

Heldenidentität:

- Marcel: dunkler Fantasy-Zauberstab mit blauen Runen und Kristallspitze. Kein Schwert, kein Löwenschild, keine Laterne. Maßgeblich: `originals/marcel-der-beschuetzer-reference-20261115.png`. Details: [`docs/art/HERO_REFERENCE_LOCK_20261107.md`](art/HERO_REFERENCE_LOCK_20261107.md).
- Kim: Bogen, blondes Haar mit hohem Pferdeschwanz, dunkle Sonnenbrille, schwarze Ausrüstung. Maßgeblich: `originals/kim-die-bewahrerin-reference-20261107.png`.

Die abgelöste Marcel-Referenz mit Schwert und Schild bleibt nur als Historie liegen.

### 1.10 Dateiformat, Transparenz, Pivot, Naming

**Runtime-Format neuer Spielgrafiken:** WebP.

- Stehende Sprites, Figuren, Türme, Effekte, Icons mit Freistellung: WebP mit Alpha (RGBA).
- Vollflächige Böden, Menühintergründe, Ladebilder, Galeriebilder: WebP ohne Alpha (RGB), sofern keine Freistellung nötig ist.
- PNG nur, wenn ein bestehender Loader oder Test genau diese Datei verlangt. Neue PNG-Runtime-Dateien sind die Ausnahme.
- SVG nur als dokumentierte Konzeptquelle, nicht als neuer Gameplay-Default. Westhofen lädt derzeit `westhofen-memorial-style2-v5.webp`; `?westhofen=classic` behält `westhofen-memorial-style2-v4.webp`. Kirchende lädt derzeit `kirchende-monument-style2-v1.webp`; `?kirchende=classic` behält `monument-style2-pilot.webp`.

**Transparenz:** echte Freistellung. Kein eingebrannter Hintergrund, kein Magenta-Saum, keine schwarze Matte. Prüfungen auf hellem und dunklem Grund.

**Pivot stehender Sprites:** unten mittig am Bodenkontakt, sofern die Kategorie keinen gemessenen Anker nennt. Der Anker bleibt über alle Frames eines Sheets gleich.

**Naming neuer Dateien:** Kleinbuchstaben, Bindestrich, sprechender Stamm, Versionssuffix `-vN` oder datierte Kennung. Bestehende Dateinamen bleiben, solange Loader und Tests sie erwarten. Cache-Busting über `?v=…`, nicht durch stilles Überschreiben.

**Versionierung:** neue Fassung unter neuem Namen. Die vorherige Datei bleibt liegen, bis kein Loader und kein Fallback sie mehr braucht. Ablösen heißt archivieren oder unreferenziert lassen, nicht Originale löschen.

**Speicherorte:**

| Art | Ort |
| --- | --- |
| Runtime | `dist/assets/…` |
| Helden-Originale | `originals/` |
| Weitere Kunstquellen | `source-art/`, `docs/art/originals/` |
| Abgelöste Levelgrafik außerhalb des Builds | `archive/` |
| Konzept-SVG, die Tests lesen | bisheriger Pfad unter `docs/graphics/westhofen-*` |

### 1.11 Layer

Zeichenreihenfolge der Spielansicht, von hinten nach vorn:

1. Boden-Cache des Levels
2. Wege und Wegsäume aus denselben Punkten wie `dist/levels.js`
3. Flache Bodendeko, Kontaktschatten, Bauplatzmarker
4. Aufrechte Objekte, sortiert nach Welt-`y`: Denkmal, Türme, Gegner, Miliz, Todeseffekte, Held
5. Projektile und Kampf-FX in der Bodenebene bzw. am Trefferpunkt
6. Luftkorridor nur in der Baupause
7. HUD und Touch-Steuerung außerhalb des Weltcanvas

Baumkronen dürfen Figuren teilweise verdecken, Wege und Bauplätze müssen erkennbar bleiben. Vegetation blockiert weder Pfad noch Slot.

### 1.12 Gemeinsame Abnahme

Jede neue oder ersetzte Grafik:

1. Datei dekodiert, erwartetes Format und Maß
2. Alpha und Rand, wo Freistellung verlangt ist
3. Pivot / Fußpunkt
4. Dateibudget
5. Ladepfad und Fallback
6. Sichtprüfung bei 64 px und 128 px sowie in der Hochformat-Spielansicht
7. Pflicht-Tests: `node tests/game.test.cjs`, `TEST_MOBILE=1 node tests/game.test.cjs`, `python3 tests/assets.test.py`
8. Desktop- und Touch-Prüfung getrennt ausweisen
9. Physisches Android nur behaupten, wenn es wirklich geprüft wurde

---

## 2. Kategorien

Jede Kategorie nennt Stil, Perspektive, Licht, Palette, Auflösung, Format, Transparenz, Pivot, Layer, Animation, Budget, Naming, Ablage und Abnahme. Gemeinsame Regeln aus Abschnitt 1 gelten zusätzlich.

### 2.1 Level und Umgebungen

- **Stil:** ortstypische Graphic-Dark-Fantasy-Umgebung. Reale Orte folgen dem Brief. Fiktive Orte bleiben klar erfunden.
- **Perspektive:** Boden in 0,82-Projektion, aufrechte Landmarken.
- **Licht/Palette:** Abschnitt 1.3, Ortsvariante laut Brief.
- **Auflösung:** Welt 3072², Boden-Cache 1536². Galerie- und Vorschaubilder der Kapitel: 1280 × 720 RGB WebP.
- **Format:** Umgebung als Cache plus einzelne WebP-Props. Kein neues Vollbild der ganzen Karte als Gameplay-Ersatz, außer ein bestehender Loader genau das erwartet.
- **Transparenz:** Boden opak. Props und Landmarken freigestellt.
- **Pivot:** Landmarken am Bodenanker des Levels, in der Regel Weltmitte `(1536, 1536)`.
- **Layer:** Abschnitt 1.11.
- **Animation:** Umgebung statisch oder im Cache. Keine Daueranimation des ganzen Bodens.
- **Budget:** Ortssets lazy über `DenkmalAssets.levelAssets`. Harkort lädt sechs Dateien vor dem Start. **NEUER VORSCHLAG:** neues Einzel-Umgebungsbild höchstens 350 KiB, außer ein bestehender Test eine andere Grenze setzt.
- **Naming/Ablage:** `dist/assets/<ort>/`.
- **Abnahme:** Brief, Fotoabgleich, Hochformat, freie Wege und Bauplätze, keine Fantasiewege.

Aktuelle Reise-Reihenfolge: siehe Abschnitt 3.

### 2.2 Denkmäler

- **Stil:** wiedererkennbare Illustration des realen bzw. fiktiven Ziels, Style 2.
- **Perspektive:** erhöhte Dreiviertelansicht, aufrecht.
- **Licht/Palette:** warmes Licht links oben, Stein/Bronze des Ortes.
- **Auflösung Ist-Stand der geladenen Hauptsprites:**

| Level-ID | Datei | Maß | Modus |
| --- | --- | --- | --- |
| 1 | `assets/monument-level1-style2.webp` | 288 × 324 | RGBA |
| 3 | `assets/kirchende/kirchende-monument-style2-v1.webp` | 436 × 640 | RGBA |
| 4 | `assets/level4/lion-1879-style2-2x.webp` | 512 × 608 | RGBA |
| 5 | `assets/hohensyburg/kaiser-wilhelm-links.webp` | 512 × 608 | RGBA |
| 6 | `assets/elemental/goethestrasse-memorial-style2.webp` | 768 × 768 | RGBA |
| 7 | `assets/westhofen/westhofen-memorial-style2-v5.webp` | 900 × 600 | RGBA |
| 8 | `assets/witten-heven/denkmal-anlage-v3.webp` | 610 × 788 | RGBA |
| 9 | `assets/harkortberg/harkortturm-v3.webp` | 512 × 864 | RGBA |
| 11 | `assets/blankenstein/burg-user-v3.webp` | 523 × 646 | RGBA |

- **Format:** WebP RGBA. Westhofen behält das Seitenverhältnis 3:2, weil der Renderer 300 × 200 zeichnet.
- **Transparenz:** Ecken und Durchblicke frei. Westhofen: beide Öffnungen unter dem Querbalken durchsichtig, Stein opak. Heven: vier getrennte Pfeiler, Kreuz, Fronttafel, Treppenfuß.
- **Pivot:** Fuß des Denkmals auf dem Levelanker.
- **Layer:** aufrecht, y-sortiert mit den Figuren.
- **Animation:** Denkmäler statisch.
- **Budget:** Westhofen höchstens 122880 Byte. Kirchende-Foto-Fallback `monument-photo-v2.webp` unter 160000 Byte. Kirchende-Default `kirchende-monument-style2-v1.webp` 71004 Byte. **NEUER VORSCHLAG:** neues Denkmal-WebP höchstens 160 KiB, außer der Renderer ein größeres Maß verlangt.
- **Naming:** bestehender Loader-Name bleibt; neue Fassung mit neuem Suffix.
- **Abnahme:** Silhouette gegen Referenz, Alpha, Fußpunkt, Lesbarkeit im Hochformat, Fallback wenn das Bild fehlt.

Kirche und Löwe in Level 4 sind getrennte Objekte. Die Kirche nutzt `assets/church-ende-reference-20261114.webp` (960 × 640).

### 2.3 Boden und Wege

- **Stil:** ruhiges Material ohne eingebrannte Fantasiewege. Die Route kommt aus den Leveldaten.
- **Perspektive:** Bodenprojektion 0,82.
- **Licht:** gleiche Lichtrichtung wie die Umgebung, geringe Kontrastflecken, damit Figuren lesbar bleiben.
- **Auflösung:** Referenzkacheln `dist/assets/reference-ground-v3/` und `style2-pilot-v1/environment/ground/`: **256 × 256 RGB WebP**. Ausnahme: `churchyard_pavement_v4.webp` ist 512 × 512 und wird auf die bestehende 256er-Weltkachel skaliert. Kirchende-Defaultboden `kirchende-forest-floor-v1.webp` ist 256 × 256; der Classic-Boden `ground-style2-v2.webp` und Harkort `see-wiese-v3.webp` sind 1254 × 1254 RGB.
- **Format:** RGB WebP. Pflaster-V4-Export historisch Qualität 86.
- **Transparenz:** Boden opak. Wegsäume dürfen weich auslaufen.
- **Pivot:** Kacheln kacheln über die Welt, kein Figurenpivot.
- **Layer:** unter Wegen, Props und Figuren.
- **Animation:** keine.
- **Budget:** vorhandene 256er-Kacheln liegen etwa zwischen 20 und 32 KiB. Kirchende-Boden `ground-photo-v2.webp` unter 350000 Byte. Kirchende-Defaultkachel `kirchende-forest-floor-v1.webp` 18178 Byte. Harkort-Wiese ist mit 611262 Byte ein Ist-Stand, kein neues Vorbild. **NEUER VORSCHLAG:** neue 256er-Kachel höchstens 40 KiB; neues großes Ortsbodenbild höchstens 350 KiB.
- **Abnahme:** Naht, Lesbarkeit bei 64/128 px, Wege nur auf echten Routen, Cache-Wiederverwendung.

Materialzuordnung bleibt ortsbezogen: Einleitung/Labyrinth eigene Kartenbasis; Kirchende feuchte Erde und Platten; Dorfkirche Kopfstein und Rasen; Hohensyburg Sandstein und Fels; Goethestraße Ziegel, Platten und Asphalt; Westhofen Straße, Kies, Grün; Heven Lichtung und Kies; Harkort Wiese und Terrasse; Blankenstein Pflaster und Burghof.

### 2.4 Vegetation und Props

- **Stil:** Eiche, Buche, Hecke, Farn, Efeu, Rosen, Wurzeln, Bänke, Mauern, Laternen. Keine generischen Fantasy-Bäume anstelle des Ortsbildes.
- **Perspektive:** aufrechte Props mit Bodenanker; flache Laub- und Steinstreuung in der Bodenebene.
- **Licht:** gleiche Richtung, Kontaktschatten am Fuß.
- **Auflösung:** folgt dem vorhandenen Prop. Beispiele Harkort: Baum 320 × 321, Busch 208 × 135, Bank 170 × 128. Heven-Grabgruppe Level 4: `graves-style2-20261114.png` 1024 × 1024, bestehender PNG-Sonderfall.
- **Format:** WebP RGBA für neue Props.
- **Pivot:** Fußpunkt unten mittig.
- **Layer:** flache Streuung im Boden; Büsche und Bäume y-sortiert oder im Ortsrenderer vor/hinter Figuren, ohne Wege zu schließen.
- **Animation:** statisch, außer ein bestehender Effekt es anders verlangt.
- **Budget:** **NEUER VORSCHLAG:** einzelner neuer Prop höchstens 80 KiB.
- **Abnahme:** Fußpunkt, keine Slot- oder Wegblockade, Kronen verdecken die Route im Hochformat nicht vollständig.

### 2.5 Türme

Aktive Kampagnentürme: Bogen, Kanone, Magie, Riftlanze, Kaserne sowie Frost, Blitz und Gift.

- **Stil:** Style 2, Stufen I–V klar unterscheidbar, Silhouette wächst mit der Stufe.
- **Perspektive:** aufrecht, gleicher Blickwinkel.
- **Auflösung:** **512 × 512** RGBA WebP je Stufe.
- **Pivot:** gemeinsamer Fußpunkt. Letzter sichtbarer Bildpunkt auf Zeile **488**. Darstellung **112** Weltpixel. Horizontal zentriert.
- **Layer:** aufrecht auf dem Bauplatz. Sterne, Einheiten und Effekte getrennt.
- **Animation:** Turmkörper statisch; Projektile und Einschläge eigene Sheets.
- **Budget:** Elementtürme v1 zusammen 841684 Byte, v2 zusammen 886902 Byte. Einzelne V5-Türme im Bestand etwa 55–100 KiB. **NEUER VORSCHLAG:** neue Turmstufe höchstens 120 KiB.
- **Ablage:** `dist/assets/towers-v5/`, `dist/assets/element-towers-v1/`, `dist/assets/element-towers-v2/`.
- **Abnahme:** 512², Alpha, Baseline 488, fünf unterscheidbare Stufen, Fallback während des Ladens, 64/128/256-px-Vergleich.

Frost nutzt Serie 2. Blitz und Gift folgen der gewählten Grafikserie. Beide Serien teilen dieselben Spielwerte.

### 2.6 Helden

- **Stil:** Identität laut Referenz-Lock. Style 2 darf anpassen, Gesicht, Kappe/Brille, Kleidung, Waffe und Silhouette bleiben erkennbar.
- **Perspektive:** erhöhter Blick, vier Richtungen, Bodenanker.
- **Marcel-Waffe:** Zauberstab. Runtime-Walk: `assets/hero/v101/marcel-walk-v5b.webp`. Portrait: `assets/menu/v5-avatars/marcel-guardian-v7-edge-clean.webp` (474 × 885).
- **Kim:** `assets/hero/kim-walk-v5b.webp`, Portrait `kim-marksman-v6.webp`.
- **Walk-Sheet:** 768 × 1024, Raster **3 × 4**, Zelle **256**, Reihen unten/oben/links/rechts. Fußpunkt unten mittig. Lauf 9 fps, solange die Figur sich bewegt.
- **Seitenaktionen:** 768 × 768, Raster **6 × 6**, Zelle **128**. Kim kämpft in Blickrichtung links, Marcel in Blickrichtung rechts. Nicht spiegeln.
- **Richtungsaktionen v410:** Helden 768 × 2304, Zelle 192, 4 Spalten × 12 Reihen. Anker und Körperhöhe laut Manifest, für alle Zellen einer Figur gleich.
- **Format:** WebP RGBA.
- **Layer:** aufrecht, y-sortiert.
- **Budget:** Walk-Sheets im Bestand etwa 390–440 KiB. Optionaler Pixel-Atlas unter 250000 Byte. **NEUER VORSCHLAG:** neues Walk-Sheet höchstens 500 KiB.
- **Abnahme:** Identität gegen Original, Zauberstab bzw. Bogen sichtbar, keine fehlenden Gliedmaßen, Alpha, Pivot, 64/128 px, kein Identitätsrückfall ohne Kennzeichnung.

Übergang: ältere Schwert/Schild- oder Laternenfassungen nicht still überschreiben. Neue Kandidaten nur gegen die Zauberstab-Referenz.

### 2.7 Gegner

- **Stil:** dunkle Fantasy-Silhouetten, vom Denkmal und von Türmen unterscheidbar. Boden- und Flugtypen klar getrennt.
- **Perspektive:** gleicher erhöhter Blick, Bodenanker. Flugtypen dürfen schweben, behalten aber einen lesbaren Schatten oder eine klare Luftlage.
- **Walk-Atlas:** `assets/enemies/walk-style2.webp` bzw. Fallback `walk-v1.webp`: 640 × 3360, 84 Zellen à **160 × 160**, 21 Designs × 4 Frames. `walk-v1` unter 2 MiB.
- **Richtungsaktionen:** `assets/directional-v410/enemy-00.webp` bis `enemy-20.webp`, 512 × 1536, Zelle 128.
- **V5-Streifen:** lazy, Zelle 160. Kirchende-Posen: `stoneguard` 160 × 640, `mistcaller` und `uprooted` 384 × 640, vier Reihen, höchstens 60 KiB, Fußbereich frei bis Zeile 148.
- **Format:** WebP RGBA, transparente Zellränder.
- **Pivot:** Fußpunkt der Zelle. Gemessene X-Pivots der V5-Posen bleiben erhalten.
- **Layer:** aufrecht, y-sortiert. SPARMODUS und reduzierte Bewegung halten eine Pose.
- **Budget:** V5-Posen ≤ 60 KiB. **NEUER VORSCHLAG:** neuer Einzelstreifen höchstens 80 KiB.
- **Abnahme:** Zelle, Gutter, Farbe statt schwarzer Silhouette, Fallback, Lesbarkeit in der Welle.

Level-eigene Gegner von Gut Schede und Blankenstein folgen denselben Transparenz- und Pivotregeln, bleiben aber auf ihr Level beschränkt.

### 2.8 Bosse

- **Stil:** größere Silhouette als normale Gegner, eigene Phasen lesbar. Keine erfundenen historischen Personen als Boss.
- **Hauptmann (Westhofen-Motiv):** Streifen unter `dist/assets/bosse/`, 6 Frames, Zelle **160 × 160**, Sheet 960 × 160. Pivot der Figur `[80, 152]`. Bodenwarnung und Telegraph haben eigene Anker laut Manifest.
- **Weitere Bosse:** vorhandene Level- und Atlasgrafik, darunter Heven `boss-pfeilerwaechter-v1.webp`. Neue Bosse brauchen denselben Zell-, Alpha- und Pivotvertrag wie die Gegnerstreifen, plus eigene Phasenbilder.
- **Format:** WebP RGBA.
- **Layer:** aufrecht, y-sortiert. Boss-FX getrennt vom Körper.
- **Budget:** Hauptmann-Streifen im Bestand etwa 39–61 KiB. **NEUER VORSCHLAG:** neuer Boss-Streifen höchstens 80 KiB.
- **Abnahme:** Phasen idle/move/attack/hit/death unterscheidbar, Telegraph lesbar, Fallback, Hochformat.

Das Boss-Manifest vom 25.11.2026 beschreibt nur den damaligen Hauptmann-Stand. Andere Bosse existieren im Spiel und fallen unter diese Kategorie.

### 2.9 Effekte

- **Stil:** kurze, lesbare Treffer, Projektile und Bodenzauber. Magieglanz ist erlaubt. Magenta-Reste und Fremdpixel sind Fehler.
- **Projektile:** Zelle **128**, Flugrichtung folgt der Geschwindigkeit. Elementar: 3 × 1 Zellen, Sheet 384 × 128.
- **Einschläge:** Zelle 128, Elementar 6 × 3, Sheet 768 × 384. Transparenter Rand von 4 px je Zelle.
- **Kim-Pfeil und Einschlag:** `style2-pilot-v1/effects/`.
- **Marcel-Stab-FX:** eigener Effekt, keine Laterne.
- **Format:** WebP RGBA.
- **Layer:** über dem Boden, unter oder mit den Figuren je nach bestehendem Renderer. Keine neue Canvas-Fläche pro Frame.
- **Budget:** Elementar-Sheets unter 450000 Byte. Partikelobergrenze Abschnitt 1.7.
- **Abnahme:** Gutter, Framezahl, Ausrichtung senkrechter Schüsse, SPARMODUS, keine Dauerüberdeckung von Weg und Denkmal.

### 2.10 UI und HUD

- **Stil:** dieselbe Palette wie das Menü. HUD bleibt lesbar über der Karte. Keine Dekoration, die Lebenspunkte, Welle, Essenz oder Bauplatzwahl verdeckt.
- **Touch:** Ziele mindestens 48 CSS-Pixel, Safe Areas in Portrait und Querformat.
- **Grafikmodi:** Beschriftung STANDARD / SPARMODUS / HOCH.
- **Perk-Icons:** SVG unter `dist/assets/ui/perks/`.
- **Ausrüstung:** `equipment-v1.webp` 1024 × 512, `equipment-v2.webp` 512 × 256 RGBA.
- **Format:** UI-Bilder WebP oder SVG. Text bleibt Text, nicht eingebrannt.
- **Layer:** über dem Spielcanvas.
- **Budget:** **NEUER VORSCHLAG:** neues HUD-Einzelicon höchstens 40 KiB.
- **Abnahme:** Portrait 320/360/412, Desktop, Kontrast, keine Überdeckung der Aktionsleiste, Pause lesbar.

### 2.11 Hauptmenü

- **Stil:** Herbstwacht plus aktuelle Reise-/Portraitflächen. Heldenassets des Menüs folgen dem Referenz-Lock.
- **Startflächen v4:** `memorial-yard-v4.webp` 1536 × 1194 RGB, unter 200000 Byte; `memorial-yard-mobile-v4.webp` 768 × 1194 RGB, unter 120000 Byte; `crest-v4.webp` 512 × 512 RGBA, unter 60000 Byte, transparenter Ring.
- **v0.95-Hintergründe:** Quer 1920 × 1080, Hoch 1080 × 1920, sechs Dateien zusammen unter 2,2 MiB. Ablage `dist/assets/menu/v095-gen/`.
- **Portrait-Tal:** `portrait-v095/ruhr-valley.webp` 720 × 1080. Chronikfolie 560 × 840.
- **Galerie:** `level-01` … `level-09` und `level-11`, jeweils 1280 × 720. Gesperrte Karten zeigen keinen vorweggenommenen Ortsnamen, wo die Galerie das so vorsieht.
- **Ladebild:** `assets/loading/kim-marcel-loading-v8.webp` 810 × 1439. Weitere Ladebilder `journey.webp`, `storm.webp`, `gate.webp` 941 × 1672.
- **Layer:** CSS-Schichten; `menu-v4.css` bleibt die Herbstwacht-Überlagerung.
- **Abnahme:** Hoch- und Querformat, Fallback wenn ein Bild fehlt, Cache-Key, Galerie in der Reise-Reihenfolge der Oberfläche.

Die Weltkarte darf geografisch stilisiert sein. Sie ist keine Vermessung und ändert die Level-IDs nicht.

### 2.12 Icons

- **Stil:** eine Strichstärke bzw. eine Materialfamilie je Icon-Satz. Menüicons der Portraitfassung liegen unter `dist/assets/menu/portrait-v095/`.
- **Auflösung:** bestehende UI-Icons 96 × 96; v101-Menüicons etwa 320 px Kantenlänge; Wappen 512 × 512.
- **Format:** WebP RGBA oder SVG.
- **Transparenz:** Icons freigestellt, außer vollflächige Materialkacheln.
- **Pivot:** optische Mitte; in Buttons zentriert.
- **Budget:** Wappen unter 60000 Byte. **NEUER VORSCHLAG:** neues Einzelicon höchstens 40 KiB.
- **Abnahme:** erkennbar bei der kleinsten verwendeten Anzeigegröße, hell und dunkel, kein abgeschnittener Rand.

### 2.13 Marketing- und Vorschaubilder

- **Stil:** echte Spiel- oder freigegebene Menügrafik. Keine erfundenen UI-Werte, keine fremden Screenshots.
- **README-Titelbild:** `dist/assets/loading/kim-marcel-loading-v5.webp` bleibt das eingebundene Titelmotiv, bis ein neues Motiv freigegeben ist. Das Gameplay-Bild `docs/screenshot.png` bleibt ein echter Screenshot.
- **Galerie und Kapitelvorschau:** 1280 × 720, Inhalt muss zum aktuellen Denkmalzustand passen.
- **Store- und Portalbilder:** **NEUER VORSCHLAG:** Quer 1920 × 1080 und Hoch 1080 × 1920, WebP oder PNG, unter 500 KiB, ohne eingebrannte Versionslüge.
- **Abnahme:** Motiv entspricht dem Build, Rechte geklärt, Hochformat-Ausschnitt geprüft.

### 2.14 Weitere Kategorien

**Bauplatz- und Eingangsmarker.** Stein/Bronze, zentriert auf den Slot. Marker ändern keine Platzierungsregel. Reichweitenkreis in Weltkoordinaten, Geist-Turm aufrecht.

**Miliz und Kasernen-Einheiten.** Vorhandene Atlanten unter `dist/assets/barracks/`. Neue Einheiten: RGBA, Bodenanker, unterscheidbar von Gegnern.

**Ladebildschirm.** Siehe 2.11. Fehlendes Bild darf den Start nicht blockieren.

**Weltkarte und Chronik.** Illustration, Fortschritt nur aus dem Spielstand.

**Ansturm.** Siehe Abschnitt 4.

**Entwicklerlevel Gut Schede.** Siehe Abschnitt 4.

**Pixel-Punk-Demo.** Eigener Schalter `TD2PixelPunkDemo`. Kein Stilwechsel der Kampagne.

---

## 3. Level-Reihenfolge und Briefs

Maßgeblich für die Kampagnenreise ist `DenkmalLevels.route` in `dist/levels.js`:

`[7, 3, 4, 5, 6, 8, 9, 11]`

| Reise | Level-ID | Brief |
| --- | --- | --- |
| Kapitel I | 7 Westhofen | [01-westhofen.md](graphics/levels/01-westhofen.md) |
| Kapitel II | 3 Kirchende | [02-kirchende.md](graphics/levels/02-kirchende.md) |
| Kapitel III | 4 Dorfkirche und Löwe | [03-dorfkirche-loewe.md](graphics/levels/03-dorfkirche-loewe.md) |
| Kapitel IV | 5 Hohensyburg | [04-hohensyburg.md](graphics/levels/04-hohensyburg.md) |
| Kapitel V | 6 Goethestraße | [05-goethestrasse.md](graphics/levels/05-goethestrasse.md) |
| Kapitel VI | 8 Heven | [06-heven.md](graphics/levels/06-heven.md) |
| Kapitel VII | 9 Harkortturm | [07-harkortturm.md](graphics/levels/07-harkortturm.md) |
| Kapitel VIII | 11 Burg Blankenstein | [08-blankenstein.md](graphics/levels/08-blankenstein.md) |

Außerhalb der Reise, weiter spielbar bzw. testbar:

| Rolle | Level-ID | Brief |
| --- | --- | --- |
| Prolog / früher Einstieg | 1 Einleitung | [prolog-einleitung.md](graphics/levels/prolog-einleitung.md) |
| Prolog / früher Einstieg | 2 Labyrinth | [prolog-labyrinth.md](graphics/levels/prolog-labyrinth.md) |
| Isolierter Entwicklertest | 12 Gut Schede | [dev-gut-schede.md](graphics/levels/dev-gut-schede.md) |

Level-IDs, Wellenfenster und Saves bleiben an die IDs gebunden. Die Reise-Reihenfolge folgt nicht der numerischen ID. Kapitel 1 der Reise ist Westhofen.

Die nächste Levelüberarbeitung folgt der Tabelle oben, beginnend mit Westhofen. Dieses Regelwerk startet diese Überarbeitung nicht.

Index: [`docs/graphics/levels/README.md`](graphics/levels/README.md).

---

## 4. Modus-Ausnahmen

### 4.1 Ansturm

Ansturm ist ein eigenständiges Spiel, nicht Teil der TD2-Kampagne. Quelle und Laufzeit: https://gitlab.com/imbaaalanced/ansturm . TD2 behält nur Übergang und Spielstand-Export.

Nur für Ansturm, nicht für die Kampagne:

- Denkmal zentral, Gegner von den Kartenrändern
- keine Spawnportale
- keine spielbaren Helden
- eigene Asset-Bäume des Ansturm-Projekts

Kampagnenregeln zu Helden, Toren und Reise-Reihenfolge gelten dort nicht. Stil, Transparenz und Lesbarkeit bleiben verwandt, ersetzen aber keine Ansturm-Abnahme.

### 4.2 Gut Schede

Level 12 ist ein isolierter 20-Wellen-Entwicklertest. Keine reguläre Route, keine Kampagnen-Saves, keine Beute, kein Endlosmodus. Grafik folgt diesem Regelwerk, die Freigabe als Kampagnenkapitel steht aus.

### 4.3 Vorschauen und Opt-out

Query-Schalter wie `?td2GroundV3=0`, `?td2PavementV4=1`, `?elemente=2`, `?menu=classic` ändern nur die Darstellung des jeweiligen Tests. Sie erzeugen keine zweite verbindliche Kunstrichtung.

---

## 5. Neue Vorschläge zur Bestätigung

Diese Werte fehlen als einheitliche Altregel und sind **nicht** bestätigt:

1. WebP-Qualität neuer Runtime-Exporte: **88**, Methode 6, sofern ein Test keine andere Qualität pinnt.
2. Neues Denkmal-WebP höchstens **160 KiB**.
3. Neue 256er-Bodenkachel höchstens **40 KiB**; neues großes Ortsbodenbild höchstens **350 KiB**.
4. Neuer Vegetations- oder Umgebungsprop höchstens **80 KiB**.
5. Neue Turmstufe höchstens **120 KiB**.
6. Neues Helden-Walk-Sheet höchstens **500 KiB**.
7. Neuer Gegner- oder Boss-Streifen höchstens **80 KiB**.
8. Neues HUD- oder Menü-Einzelicon höchstens **40 KiB**.
9. Neues einzelnes Umgebungsbild höchstens **350 KiB**.
10. Marketing-Paar **1920 × 1080** und **1080 × 1920**, höchstens **500 KiB**.
11. Einheitlicher transparenter Sicherheitsrand neuer Einzel-Sprites: **4 px**, außer eine Kategorie bereits einen anderen gemessenen Rand hat.
12. Neue Dateinamen nur Kleinbuchstaben, Ziffern und Bindestrich.

Bis zur Bestätigung gelten für bestehende Dateien weiter die gepinnten Testgrenzen und der Ist-Stand.

---

## 6. Was dieses Regelwerk ablöst

Abgelöst als Regelquelle, Inhalt archiviert:

- `ART-DIRECTION.md` (Grafiksystem v2.7 und Menüregeln; die Datei bleibt als Wegweiser)
- Style-2-Pässe `docs/STYLE2_*.md` und `docs/style2/`
- `docs/superpowers/specs/2026-11-09-style2-quality-pass-design.md` einschließlich der veralteten Marcel-Angabe Schwert/Löwenschild
- `docs/graphics/style2-environment-plan.md` und `docs/graphics/level-environment-audit.md`
- `docs/graphics/LEVELDESIGN_REFERENCES_V5.md` als verbindliche Sammelregel; Ortsfakten sind in die Briefs übernommen

Weiter gültig als Fachquelle, untergeordnet diesem Regelwerk:

- Helden-Referenz-Lock
- Level-Briefs und Foto-/Ortsprotokolle
- QA-Nachweise
- Loader, Tests und `dist/levels.js`

---

## 7. Kurzprüfung vor jeder Grafikänderung

1. Regelwerk und Level-Brief lesen.
2. Geometrie in `dist/levels.js` unverändert lassen.
3. Referenz und Lizenz klären.
4. Vorhandenes Asset wiederverwenden, wenn es trägt.
5. Neue Datei versioniert ablegen, Statuskette führen.
6. Technische Prüfung, Spielansicht, Pflicht-Tests.
7. Offene Android-Prüfung offen nennen.
8. Kunstrichtung und neue Vorschlagswerte dem Projektinhaber vorlegen.
