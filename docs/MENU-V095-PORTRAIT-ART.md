# v0.95 portrait main menu

The approved right-hand design is the visual target: portrait Ruhr valley,
buttons and controls separate from the artwork, and game progress from runtime.
The valley is a fictional illustrated setting, not a geographical or historic
reconstruction. The current gameplay chapter order and unlock conditions are
not changed to imitate the mockup. No currency balance, level stars or discovery
percentages from the mockup are presented as actual game data.

- Generated masters: stylized portrait Ruhr valley with trees, bridge and mist;
  isolated six-icon sheet with transparency; slate and green button material
  sheet. Art is shipped as local WebP under `dist/assets/menu/portrait-v095/`.
- Small square chapter crops come from the eight existing, versioned gallery
  illustrations. The original source images are unchanged. The asset exporter
  takes the three originals as input:
  `python3 tools/export-menu-portrait-art.py valley.png icons.png materials.png`.
- Android phones on initial portrait load open the campaign map. The original
  gallery, inventory, chronicle, options and chapter confirmation are reused.
  Desktop keeps the former landing. `?menu-art=095` explicitly enables the
  portrait menu for QA; `?menu-art=legacy` selects the old landing.
- Ansturm is still a separate project. Its tile points to the existing
  transition/saved-game page, not to an embedded copy.
- Public tester metadata carries its actual source SHA, not a v0.95 release
  label. The isolated v0.95 preview remains clearly marked as a preview.
- Chromium QA: `node tools/verify-portrait-menu-browser.cjs`. Physical Android
  visual and performance reviews are distinct from browser emulation.

### Denkmal-Chronik
- Eigenständige Android-Menüseite mit illustriertem Pergament, Kapitelliste, hervorgehobener Erinnerung und echtem Kampagnenfortschritt (`abgeschlossene Kapitel / 8`). Test- und Dev-Zugriff gelten nicht als Fortschritt. Der vorhandene Helden-Dialog bleibt separat.
- Das Pergament wurde als leere, frontale Buchseite generiert (1024×1536), unverändert als Original aufbewahrt und für die Auslieferung als lokales 560×840-WebP exportiert. Kapitelillustrationen werden aus der bestehenden Kartengalerie wiederverwendet; kein CDN und keine neue Speicherung.
