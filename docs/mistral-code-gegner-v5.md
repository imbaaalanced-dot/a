# Arbeitsanweisungen für Mistral Code: Gegner-Art V5 (Flugtypen + echte Strips)

Datum: 09.12.2026. Autor: Marcel Schneider (Freigabe erteilt). Branch: `feature/gegner-v5-flight-strips`.

## Ziel
Die in Vibe produzierten V5-Sprite-Strips (Cloudinary `Td2/Gegner-V5/*`) in `dist/enemy-art-v5.js` einhängen, damit alle 13 Gegner-Klassen mit echter Animation laufen. **Rein kosmetisch**: keine Gameplay-Werte, keine Aenderungen an `enemySpecs` in `dist/game.js` und keine Aenderungen an `dist/flight-enemies.js` (Specs shadowwing/gargoyle/stormwing existieren dort bereits und werden ueber `globalThis.FlightEnemies?.specs` in enemySpecs uebernommen).

## Ist-Zustand (verifiziert am 09.12.2026)
- `dist/enemy-art-v5.js`: `STRIPS` enthaelt nur runner/archer/wraith/brute/guardian/sapper/boss. `MASTERS` enthaelt stoneguard/mistcaller/uprooted als alte Einzel-Master (steinwaechter/waldwyrm/grubenriese) mit procedural Bob. rootrunner nutzt runner-Strips + ROOT_FILTER.
- shadowwing, gargoyle, stormwing fehlen komplett in V5 (fallen zurueck auf FlightEnemies-/Atlas-Renderer).
- `heights` in enemy-art-v5.js: shadowwing:86, gargoyle:100, stormwing:94 fehlen (in `dist/enemy-animations.js` vorhanden).
- Pixelvertrag der V5-Strips: 160px-Zellen, RGBA, Fusslinie am Zellenboden, Pivot [80,157]. Draw-Code rechnet bereits mit `-size*148/CELL`.

## Cloudinary-URLs (CDN-Base `https://res.cloudinary.com/xs5rd7mt/image/upload/`, in enemy-art-v5.js als `CDN + '/' + path`)

Format im STRIPS-Objekt: `action: ['<version>/<public_id>', <frames>]`.

- shadowwing: idle v1796824362/td2-gegner-v5-shadowwing-idle-6f.webp (6), walk v1796824365/...-walk-6f.webp (6), attack v1796824367/...-attack-6f.webp (6), hit v1796824370/...-hit-4f.webp (4), death v1796824373/...-death-8f.webp (8)
- gargoyle: idle v1796824587/td2-gegner-v5-gargoyle-idle-6f.webp (6), walk v1796824590/... (6), attack v1796824593/... (6), hit v1796824596/...-hit-4f.webp (4), death v1796824599/...-death-8f.webp (8)
- stormwing: idle v1796825408/td2-gegner-v5-stormwing-idle-6f.webp (6), walk v1796825411/... (6), attack v1796825414/... (6), hit v1796825417/...-hit-4f.webp (4), **death fehlt noch** (kommt nach Kontingent-Reset 09.12.2026 16:12 MEZ als td2-gegner-v5-stormwing-death-8f.webp)
- rootrunner (echte Strips statt runner-Tint optional): idle v1796674908, walk v1796674910, attack v1796674913, hit v1796674915, death v1796674918 (je -6f/-4f/-8f)
- stoneguard: idle v1796682066, walk v1796682075, attack v1796682077, hit v1796682080, death v1796675937/td2-gegner-v5-stoneguard-death-master (Master! bis death-8f nachgereicht wird)
- mistcaller: idle v1796823823, walk v1796823826, attack v1796823828, hit v1796823831, death v1796824019/td2-gegner-v5-uprooted-death-master (Platzhalter, siehe unten)
- uprooted: idle v1796824011, walk v1796824013, attack v1796824016, hit v1796824029, death v1796824019/td2-gegner-v5-uprooted-death-master (Master, 1 Frame)

Hinweis: public_ids ohne Dateiendung liefern webp; bei den "-master"-Eintraegen ist die Endung .png.

## Aufgaben
1. `STRIPS` in `dist/enemy-art-v5.js` um shadowwing, gargoyle, stormwing, rootrunner, stoneguard, mistcaller, uprooted erweitern (obige URLs). Frame-Anzahlen wie oben.
2. `heights` um shadowwing:86, gargoyle:100, stormwing:94 ergaenzen.
3. `stripFor(e, options)`: death fuer stormwing robust halten, bis der death-8f existiert (Fallback auf idle-Master oder letzte Frames des attack-Strips, NICHT crashen). Sobald das Asset nach 16:12 MEZ hochgeladen ist, death-Eintrag auf `td2-gegner-v5-stormwing-death-8f.webp` (8 Frames) umstellen.
4. MASTERS-Fallback fuer stoneguard/mistcaller/uprooted behalten, bis deren echte Strips geladen sind (draw() soll false zurueckgeben, wenn weder STRIPS[type] noch MASTERS[type] ein Bild liefern, damit die Legacy-Renderer greifen).
5. `filterFor`: ROOT_FILTER nur anwenden, wenn rootrunner NICHT eigene Strips hat (nach Umstellung auf eigene Strips optional entfernen, aber nur wenn die Strips identitaetsgleich sind).
6. Flugtypen: `draw()` hat bereits `airborne` fuer `e.flying` (Schatten + Hoehe). Pruefen, dass shadowwing/gargoyle/stormwing (flying:true) korrekt schweben und der Schatten auf dem Boden bleibt.
7. Test: `tests/style2-enemy-atlas-manifest.test.cjs` NICHT aendern (Legacy-Vertrag). Optional neuen Smoke-Test ergaenzen: STRIPS-Keys muessen alle Typen aus `FlightEnemies.specs` + enemySpecs abdecken (mindestens shadowwing/gargoyle/stormwing/rootrunner/stoneguard/mistcaller/uprooted).
8. Performance (Android, 4 GB): Lazy-Loading, IN_FLIGHT_MAX=3 und BAKE_CAP=24 beibehalten; keine Strips eager laden. Test auf Level 3 (rootrunner/stoneguard/mistcaller + uprooted-Boss) und einem Flug-Level (Goethestrasse, Level 6): FPS und RAM beobachten.
9. PR gegen `main` erstellen mit Beschreibung: "Gegner-Art V5: Flugtypen + echte Strips fuer rootrunner/stoneguard/mistcaller/uprooted (kosmetisch, keine Gameplay-Aenderung)".

## Referenzen
- atlas.json (Google Drive, ID 1RQLrMfJViISTMsDX176DDSQZ6SpaiUMB): 64 Eintraege/13 Klassen, pro Klasse 160px-Zellen, Pivot [80,157], Hitboxen.
- manifest.md (Drive, ID 1fXAmxvn8SOPgdChDtQuARh9pAW7iLyYm): Produktionslog.
- QA-Canvases in Vibe: td2-shadowwing-v5-qa, td2-gargoyle-v5-qa, td2-stormwing-v5-qa, td2-gegner-v5-ingame-check (1x/3x).
- Offen: stormwing death-8f nach 16:12 MEZ (Prompt-Skizze im Vibe-Knowledge).
