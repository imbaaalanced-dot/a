'use strict';
/* Smoke test for dist/enemy-art-v5.js (Gegner-Art V5): STRIPS must cover every
 * type from FlightEnemies.specs + enemySpecs, heights/MASTERS stay intact, and
 * draw() must render idle/walk/attack/hit/death with correct frame advance,
 * falling back to MASTERS or false (legacy renderers) when strips are cold. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dist = path.resolve(__dirname, '..', 'dist');
const src = fs.readFileSync(path.join(dist, 'enemy-art-v5.js'), 'utf8');

// Spec universe: flight types plus the full enemySpecs table from game.js.
const fbox = { Math };
vm.createContext(fbox);
vm.runInContext(fs.readFileSync(path.join(dist, 'flight-enemies.js'), 'utf8'), fbox);
const flightTypes = Object.keys(fbox.FlightEnemies.specs);
const { t } = require('./helpers/game.cjs')({ developerMode: false, campaign20: true });
const allTypes = Object.keys(t.enemySpecs).sort();
assert.deepEqual(allTypes, [...flightTypes, 'archer', 'boss', 'brute', 'guardian', 'mistcaller', 'rootrunner', 'runner', 'sapper', 'stoneguard', 'uprooted', 'wraith'].sort(), '13 classes + boss');

function loadArt(imageClass) {
  const box = { Math, Date, console, Image: imageClass, document: { createElement: () => ({ width: 0, height: 0, getContext: () => ({ filter: '', drawImage() {} }) }) } };
  box.globalThis = box;
  vm.createContext(box);
  const instrumented = src.replace('globalThis.DenkmalEnemyArtV5={draw,', 'globalThis.DenkmalEnemyArtV5={draw,STRIPS,MASTERS,heights,stripFor,filterFor,');
  assert.notEqual(instrumented, src, 'instrumentation hook present');
  vm.runInContext(instrumented, box);
  return box.DenkmalEnemyArtV5;
}
function makeCtx() {
  const calls = { drawImage: [], translate: [] };
  return { calls, filter: 'none', save() {}, restore() {}, scale() {},
    translate(x, y) { calls.translate.push([x, y]); }, drawImage(...a) { calls.drawImage.push(a); } };
}
class OkImage {
  constructor() { this.complete = false; this.naturalWidth = 0; this.naturalHeight = 160; }
  set src(v) { this._src = v; this.complete = true; this.naturalWidth = 960; if (this.onload) this.onload(); }
  get src() { return this._src; }
}

// --- 1) STRIPS covers every spec type with all five actions ------------------
const art = loadArt(OkImage);
const ACTIONS = ['idle', 'walk', 'attack', 'hit', 'death'];
for (const type of allTypes) {
  const set = art.STRIPS[type];
  assert.ok(set, 'STRIPS has ' + type);
  for (const a of ACTIONS) {
    assert.ok(Array.isArray(set[a]), type + '.' + a + ' entry');
    assert.match(set[a][0], /v\d+\/td2-.*\.(webp|png)$/, type + '.' + a + ' cloudinary path');
    assert.ok(Number.isInteger(set[a][1]) && set[a][1] >= 1, type + '.' + a + ' frame count');
  }
  assert.ok(art.heights[type] > 0, 'heights has ' + type);
}
assert.equal(art.STRIPS.stormwing.death[0], 'v1796853636/td2-gegner-v5-stormwing-death-8f.webp', 'stormwing death-8f path');
assert.equal(art.STRIPS.stormwing.death[1], 8, 'stormwing death-8f frames');
assert.equal(art.heights.shadowwing, 86);
assert.equal(art.heights.gargoyle, 100);
assert.equal(art.heights.stormwing, 94);
for (const m of ['stoneguard', 'mistcaller', 'uprooted']) assert.ok(art.MASTERS[m], 'MASTERS fallback kept for ' + m);
assert.equal(art.filterFor({ type: 'rootrunner' }, {}), '', 'rootrunner uses own strips, no ROOT_FILTER');
assert.ok(art.filterFor({ type: 'boss' }, { level: 2 }).length > 0, 'boss variant filter intact');
assert.match(src, /IN_FLIGHT_MAX=3/, 'IN_FLIGHT_MAX=3');
assert.match(src, /BAKE_CAP=24/, 'BAKE_CAP=24');

// --- 2) draw(): all classes render all actions, frame advance works ----------
for (const type of allTypes) {
  for (const [label, e, opt] of [
    ['idle', { type, x: 100, y: 100, r: 12 }, {}],
    ['walk', { type, x: 100, y: 100, r: 12, velX: 5, velY: 0 }, {}],
    ['attack', { type, x: 100, y: 100, r: 12, attackAnim: 0.1 }, {}],
    ['hit', { type, x: 100, y: 100, r: 12, hit: 0.05 }, {}],
    ['death', { type, x: 100, y: 100, r: 12 }, { deathProgress: 0.5 }]
  ]) {
    const ctx = makeCtx();
    assert.equal(art.draw(ctx, e, 1, 1, { level: 1, ...opt }), true, type + ' draws ' + label);
    assert.ok(ctx.calls.drawImage.length === 1, type + ' ' + label + ' draws exactly one image');
  }
}
const w1 = makeCtx(), w2 = makeCtx();
const flyer = { type: 'shadowwing', flying: true, x: 100, y: 100, r: 13, velX: 5, velY: 0 };
art.draw(w1, flyer, 1, 0, {});
art.draw(w2, flyer, 1, 0.5, {});
assert.equal(w1.calls.drawImage[0][1], 0, 'walk starts at frame 0');
assert.equal(w2.calls.drawImage[0][1], 3 * 160, 'walk advances frames with time');
assert.ok(w1.calls.translate[0][1] < 100, 'flying type is raised (airborne), shadow stays on ground');
const ground = makeCtx();
art.draw(ground, { type: 'runner', x: 100, y: 100, r: 10, velX: 5 }, 1, 0, {});
assert.equal(ground.calls.translate[0][1], 100, 'ground type stays at foot line');
const sgDeath = makeCtx();
art.draw(sgDeath, { type: 'stoneguard', x: 100, y: 100, r: 20 }, 1, 0, { deathProgress: 0.5 });
assert.equal(sgDeath.calls.drawImage[0].length, 5, '1-frame death master drawn whole, not cropped to a cell');
const swDeath = makeCtx();
art.draw(swDeath, { type: 'stormwing', flying: true, x: 100, y: 100, r: 16 }, 1, 0, { deathProgress: 0.5 });
assert.equal(swDeath.calls.drawImage[0][1], 4 * 160, 'stormwing death strip frame from deathProgress');

// --- 3) Cold/failed art: false for legacy renderers, MASTERS fallback --------
class ColdImage { constructor() { this.complete = false; this.naturalWidth = 0; } set src(v) { this._src = v; } get src() { return this._src; } }
const cold = loadArt(ColdImage);
assert.equal(cold.draw(makeCtx(), { type: 'stormwing', flying: true, x: 0, y: 0, r: 16 }, 1, 0, {}), false, 'cold strip returns false');
assert.equal(cold.draw(makeCtx(), { type: 'unknown-type', x: 0, y: 0 }, 1, 0, {}), false, 'unknown type returns false');
class StripFailImage { constructor() { this.complete = false; this.naturalWidth = 0; this.naturalHeight = 160; } set src(v) { this._src = v; if (v.includes('-master')) { this.complete = true; this.naturalWidth = 512; if (this.onload) this.onload(); } else if (this.onerror) this.onerror(); } get src() { return this._src; } }
const fbArt = loadArt(StripFailImage);
const fbCtx = makeCtx();
assert.equal(fbArt.draw(fbCtx, { type: 'stoneguard', x: 100, y: 100, r: 20 }, 1, 0, {}), true, 'MASTERS fallback draws when strip failed');
assert.equal(fbCtx.calls.drawImage[0].length, 5, 'fallback uses whole master image');
class FailImage { constructor() { this.complete = false; this.naturalWidth = 0; } set src(v) { this._src = v; if (this.onerror) this.onerror(); } get src() { return this._src; } }
const failArt = loadArt(FailImage);
assert.equal(failArt.draw(makeCtx(), { type: 'stoneguard', x: 100, y: 100, r: 20 }, 1, 0, {}), false, 'false when neither STRIPS nor MASTERS deliver');
assert.ok(art.stats().images > 0, 'lazy cache populated on demand only');
console.log('enemy-art-v5 strips: ' + allTypes.length + ' classes covered, all actions render, frame advance + airborne + fallbacks verified');
