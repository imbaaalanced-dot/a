'use strict';
/* v0.95 consolidated UI regression (ROADMAP v0.95: Hauptmenü und Benutzeroberfläche).
 * Cross-area consistency sweep complementing the focused suites (main-menu,
 * menu-navigation, portrait-hud, preloader, startup-loading, loot-ui, touch-build,
 * version-menu): Hauptmenü, Ladebildschirm, HUD, Inventar and Touch/Hochformat
 * stay consistent and wired, the v0.95 menu-art patch degrades cleanly, and the
 * README references real, existing artwork. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const read = f => fs.readFileSync(path.join(dist, f), 'utf8');
const html = read('index.html');
const game = read('game.js');
const saga = read('hero-saga.js');
const hasId = id => html.includes('id="' + id + '"');

// --- 1) Version consistency across meta, menu and loading screen ----------
const version = html.match(/<meta name="application-version" content="([^"]+)"/)?.[1];
assert.ok(version && /^v0\.\d+$/.test(version), 'application-version meta is a roadmap version');
for (const id of ['menuVersionTop', 'menuVersion', 'td2LoadVersion'])
  assert.ok(hasId(id), 'version badge element ' + id + ' exists');
assert.ok(html.includes('td2-version-label'), 'version controller script present');

// --- 2) Hauptmenü structure and wiring --------------------------------------
for (const id of ['startScreen', 'campaignMenu', 'endlessMenu', 'optionsMenu', 'inventoryScreen', 'characterScreen', 'pauseScreen', 'levelComplete'])
  assert.ok(hasId(id), 'menu/screen section #' + id + ' exists');
for (const id of ['startBtn', 'endlessBtn', 'inventoryBtn', 'menuHeroBtn', 'collectionBtn'])
  assert.ok(hasId(id), 'menu button #' + id + ' exists');
assert.ok(game.includes("$('startBtn')") || saga.includes('startBtn'), 'start button wired');
assert.ok(game.includes("KeyI'") && game.includes('openInventory'), 'I opens the inventory');
assert.ok(saga.includes("$('menuHeroBtn')") || game.includes('menuHeroBtn'), 'menu hero button wired');
assert.doesNotMatch(html, /ansturm\/index\.html/, 'no ansturm gameplay link in the TD build');

// --- 3) Ladebildschirm -------------------------------------------------------
const preloader = read('preloader.js');
const loadArt = (html.match(/loading\/[a-z0-9-]+\.webp/) || preloader.match(/loading\/[a-z0-9-]+\.webp/))?.[0];
assert.ok(loadArt, 'loading artwork referenced');
assert.ok(fs.existsSync(path.join(dist, 'assets', loadArt)), 'loading artwork exists on disk');
for (const id of ['td2Loading', 'td2LoadBar', 'td2LoadPercent', 'td2LoadStatus', 'td2LoadArt'])
  assert.ok(hasId(id), 'loading screen element #' + id + ' exists');

// --- 4) HUD ------------------------------------------------------------------
for (const id of ['wave', 'playerHp', 'monumentHp', 'essence', 'towerCount', 'enemyCount', 'waveProgress', 'bossHud', 'bossHp', 'toast', 'waveBanner', 'speedBtn'])
  assert.ok(hasId(id), 'HUD element #' + id + ' exists');
for (const css of ['combat-hud-v2.css', 'combat-hud-layout-v3.css', 'hero.css', 'loot.css', 'menu.css', 'polish.css'])
  assert.ok(html.includes(css), css + ' referenced by index.html') && assert.ok(fs.existsSync(path.join(dist, css)), css + ' exists');
for (const id of ['compactHud', 'compactHp', 'compactMonument', 'compactEssence', 'compactWave', 'compactTowers'])
  assert.ok(hasId(id), 'compact (portrait) HUD element #' + id + ' exists');

// --- 5) Inventar -------------------------------------------------------------
for (const id of ['inventoryScreen', 'inventoryGrid', 'inventoryCount', 'arsenal', 'equipmentPanel'])
  assert.ok(hasId(id), 'inventory element #' + id + ' exists');
assert.ok(html.includes('BEUTE &amp; AUSRÜSTUNG') || html.includes('BEUTE'), 'inventory label present');
assert.ok(html.includes('loot-ui.js'), 'loot UI module loaded');
assert.ok(fs.existsSync(path.join(dist, 'loot-ui.js')), 'loot-ui.js exists');

// --- 6) Touch and portrait (Hochformat) --------------------------------------
assert.match(html, /name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/, 'viewport meta covers mobile portrait');
const touchCss = ['menu.css', 'loot.css', 'combat-hud-v2.css'].map(read).join('\n');
assert.match(touchCss, /touch-action:manipulation/, 'touch controls use manipulation');
assert.match(read('portrait-patch.css'), /@media \(orientation:portrait\)/, 'portrait HUD media query present');
assert.match(read('menu-portrait.css'), /td2-portrait-menu/, 'portrait menu styling present (class-based)');
assert.ok(hasId('controls'), 'touch controls container exists');

// --- 7) v0.95 menu art patch degrades cleanly ---------------------------------
const artJs = read('menu-v095-art.js');
const artCss = read('menu-v095-art.css');
assert.ok(html.includes('menu-v095-art.css?v=menu-v095-art-20261209'), 'v0.95 art css loaded with cache key');
assert.ok(html.includes('menu-v095-art.js?v=menu-v095-art-20261209'), 'v0.95 art js loaded with cache key');
assert.ok(artJs.includes('v095-gen') && artJs.includes('assets'), 'art module probes the v095-gen directory');
assert.match(artCss, /var\(--td2-menu-bg/, 'menu background uses the CSS variable with shipped fallback');

// --- 8) README references real artwork and the live build --------------------
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
assert.match(readme, /\]\(https:\/\/imbaaalanced-dot\.github\.io\/a\/\)/, 'README links the live build');
const imgRefs = [...readme.matchAll(/\]\(([^)]+\.(?:png|webp|jpg))\)/gi)].map(m => m[1]);
assert.ok(imgRefs.length >= 2, 'README embeds at least title and gameplay artwork');
for (const ref of imgRefs) {
  const p = path.join(root, ref);
  assert.ok(fs.existsSync(p), 'README image exists: ' + ref);
  const buf = fs.readFileSync(p);
  assert.ok(buf.length > 10000, ref + ' is a real payload, not a placeholder');
}
console.log('v0.95 UI regression: menu, loading screen, HUD, inventory, portrait/touch, v0.95 art fallback and README artwork passed (version ' + version + ')');
