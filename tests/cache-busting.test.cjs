/* TD2 release label and static asset cache regression. Run: node tests/cache-busting.test.cjs */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dist = path.resolve(__dirname, '../dist');
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

assert.ok(!html.includes('class="release-badge"'), 'main menu must not show a patch badge');
assert.ok(html.includes('<meta name="application-version" content="v1.09"'), 'v1.09 version remains available as metadata');
assert.match(html, /id="td2-version-label"/, 'menu version labels use the canonical metadata');

// Asset versions are intentionally per-file, not one global version.
// A changed JS/CSS file must have its own cache key bumped in index.html
// and the expected key updated here; unchanged files keep their existing keys.
const expectedVersions = new Map([
  ['westhofen-pilot.js','westhofen-kampagne-1'],
  ['westhofen-pilot.css','westhofen-pilot-1'],
  ['journey.js','gutschede-preview-3'],
  ['journey.css','ui-overhaul-1'],
  ['canonical-hero-art-v5.js', 'alpha101b'],
  ['cdn-asset-map.js', 'heven-cdn-20261129'],
  ['directional-assets-v410.js','v410a2'],
  ['directional-actions-v410.js','alpha101b'],
  ['map-polish-v410.js','kirchende-cache-1'],
  ['styles.css', 'journey-1'],
  ['hero.css', 'v400a4merge1'],
  ['polish.css', 'android-20261215'],
  ['loot.css', 'alpha101b'],
  ['menu.css', 'menu-v4base-20261211'],
  ['level-gallery.css', 'v095-genart-20261209'],
  ['menu-v4.css', 'menu-v4a1'],
  ['visual-polish.css','visual-polish-20261202'],
  ['portrait-avatars-v5.css', 'duo-v5a1'],
  ['combat-hud-v2.css','harkort-burg-1'],
  ['style2-v5-ui-refinement.css', 'blankenstein-2'],
  ['combat-hud-layout-v3.css','td2hud-layout-20261113a'],
  ['level4-options-menu-compact.css','level4menu-20261114a'],
  ['portrait-avatars-v5.js', 'portrait-v7-wand-20261122'],
  ['level-gallery.js', 'hemer-2'],
  ['deilinghofen.js', 'hemer-1'],
  ['deilinghofen-art.js', 'hemer-1'],
  ['westig.js', 'hemer-1'],
  ['westig-art.js', 'hemer-1']
  ,['city-campaign.js', 'hemer-1']
  ,['city-campaign.css', 'alpha101b'],
  ['menu-portrait.js', 'burg-campaign-1'],
  ['menu-portrait.css', 'v095-genart-20261209'],
  ['menu-v095-art.css', 'menu-startup-20261211'],
  ['menu-v095-art.js', 'menu-startup-20261211'],
  ['preloader.css', 'alpha101b'],
  ['portrait-patch.css', 'v109-1'],
  ['asset-manager.js', 'westhofen-overhaul-1'],
  ['preloader.js', 'alpha101b'],
  ['persisted-state.js', 'save1'],
  ['campaign-20-wave-plan.js', 'v109-1'],
  ['levels.js', 'hemer-1'],
  ['visuals.js', 'defer-scene-20261212'],
  ['equipment-catalog.js', 'hemer-1'],
  ['loot.js', 'hemer-1'],
  ['loot-ui.js', 'journey-1'],
  ['v2-expansion-data.js', 'expansion2'],
  ['v2-expansion.js', 'map-preload-1'],
  ['hero-saga.js', 'journey-1'],
  ['directional-hero-assets-v5.js','v5-alpha-repair-20261116'],
  ['combat-fx.js', 'alpha101b'],
  ['style2-impact-atlas.js', 'fx-v3-refresh-20261122'],
  ['style2-impact-atlas-v4.js', 'map-preload-1'],
  ['style2-user-towers-v4.js', 'map-preload-1'],
  ['enemy-art-v5.js', 'alpha101b'],
  ['enemy-animations.js', 'blankenstein-2'],
  ['style2-markers.js', 'alpha101b'],
  ['ground-v3.js','map-preload-1'],
  ['style2-maps.js','level-overhaul-1'],
  ['flight-enemies.js', 'reise-balance-1'],
  ['goethestrasse.js', 'goethe2'],
  ['goethestrasse-art.js','level-overhaul-1'],
  ['westhofen.js', 'westhofen2'],
  ['westhofen-art.js','westhofen-overhaul-5'],
  ['witten-heven.js','witten-heven-20261127'],
  ['witten-heven-art.js','heven-birch-frame-20261230'],
  ['harkortberg.js','harkort-burg-1'],
  ['harkortberg-art.js','harkort-burg-1'],
  ['gutschede-waves.js','1'],
  ['gutschede-waterways.js','1'],
  ['gutschede-art.js','2'],
  ['blankenstein.js','blankenstein-3'],
  ['blankenstein-art.js','level-overhaul-1'],
  ['audio-options.css','audio-095'],
  ['audio-manager.js','audio-app-return-20261211'],
  ['audio-media-compat.js','media-voice-level-20261206'],
  ['audio-catalog.js','audio-099'],
  ['rift-shot-art.js','map-preload-1'],
  ['tower-art-v5.js','alpha101b'],
  ['frame-report.js','android-20261215'],
  ['element-towers.js', 'element-standard-1'],
  ['game.js', 'hemer-1'],
  ['v105-ui.css', 'v105-ui-2'],
  ['ui-overhaul.css', 'ui-overhaul-2'],
  ['boss-fx-v5.js', 'alpha101b'],
  ['level-intro.js', 'ruhrreise-20261218'],
  ['level-intro.css', 'levelintro1'],

  ['barracks.js','audio2-militia-20261202'],
  ['touch-context-hud.js','v106-1'],
  ['portal-run.js','save2'],
  ['portal-perks.js','portal1'],
  ['campaign-balance.js','portal1'],
  ['portal-ui.css','expansion2'],
  ['hohensyburg.js', 'syburg-balance2'],
  ['hohensyburg-art.js','level-overhaul-1'],
  ['style2-ambience.js', 'alpha9a5-vegetation-20261123'],
  ['vegetation.js', 'vegetation-pass-20261123'],
  ['size-grid.js', 'sizegrid-20261123'],
  ['traffic.js', 'traffic-proto-20261122'],
  ['style2-ui-polish.css', 'ui-gold2'],
  ['style2-phase6.js', 'save-restore-20261117'],
  ['kirchende-combat.js', 'v400a5combined1'],
  ['kirchende-art.js', 'kirchende-overhaul-1'],
  ['style2-environment-palette.js','v5-style2a1'],
  ['terrain-polish.js','dorfkirche-overhaul-2'],
  ['forest-crowns.js', 'style2-forest6b'],
  ['church-art.js','dorfkirche-overhaul-2'],
  ['style2-level4-reference.js', 'kirchende-cache-1'],
  ['i18n.js', 'hemer-1'],
  ['language.css', 'journey-1'],
  ['crazygames-sdk.js', 'westhofen-kampagne-1'],
  ['gamemonetize-sdk.js', 'westhofen-kampagne-1'],
  ['playgama-sdk.js', 'westhofen-kampagne-1'],
]);

const resources = [
  ...[...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(match => match[1]),
  ...[...html.matchAll(/<link\b(?=[^>]*\brel="stylesheet")[^>]*\bhref="([^"]+)"/g)].map(match => match[1]),
];
assert.equal(resources.length, expectedVersions.size, 'all static JS/CSS entries must be audited');
const seen = new Set();
for (const resource of resources) {
  const url = new URL(resource, 'https://td2.invalid/');
  assert.equal(url.origin, 'https://td2.invalid', 'external static resource is not audited');
  const file = decodeURIComponent(url.pathname.slice(1));
  assert.ok(expectedVersions.has(file), 'unexpected static asset ' + file);
  assert.ok(!seen.has(file), 'duplicate static asset ' + file);
  seen.add(file);
  assert.deepEqual([...url.searchParams.keys()], ['v'], file + ' needs exactly one cache key');
  assert.equal(url.searchParams.get('v'), expectedVersions.get(file), file + ' has a stale/unreviewed cache key');
  const absolute = path.resolve(dist, file);
  assert.equal(path.dirname(absolute), dist, 'unexpected resource path ' + file);
  assert.ok(fs.statSync(absolute).isFile(), 'referenced asset missing: ' + file);
}
for (const file of expectedVersions.keys()) {
  assert.ok(seen.has(file), 'required static asset not included: ' + file);
}
const heroSagaSource=fs.readFileSync(path.join(dist,'hero-saga.js'),'utf8');
assert.match(heroSagaSource,/walk\.naturalWidth%3===0/,'Hero action uses only valid 3-column walk sheets');
const gameSource=fs.readFileSync(path.join(dist,'game.js'),'utf8');
assert.match(gameSource,/asset-atlas-style2\.webp\?v=style2a1/,'game must use a valid versioned Style-2 atlas');
for(const filename of expectedVersions.keys()){
  if(!filename.endsWith('.js'))continue;
  assert.doesNotMatch(fs.readFileSync(path.join(dist,filename),'utf8'),/\.(?:webp|png|jpg|jpeg|svg)assets\/v=/,
    filename+' contains an invalid image asset version separator');
}
assert.match(gameSource,/mobileRender&&graphicsMode!=='high'\?1000\/60:0/,'mobile LOW and AUTO both target 60 FPS, HIGH remains uncapped');
assert.match(gameSource,/qualityTier==='medium'\?\(mobileRender\?\.85:1\.25\):mobileRender\?\.70:\.85/,'mobile renderer uses conservative DPR caps');
assert.match(gameSource,/qualityTier==='high'\?1400000:qualityTier==='medium'\?750000:520000/,'v1.05 mobile pixel budgets with render floor');
assert.match(gameSource,/for\(let s=0;s<steps;s\+\+\)update\(FIXED_STEP\)/,'simulation stays on the fixed 60 Hz path');
console.log('TD2 V6 preview metadata and ' + resources.length + ' static JS/CSS cache references verified.');

