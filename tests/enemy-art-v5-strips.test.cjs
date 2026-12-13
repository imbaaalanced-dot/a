'use strict';
/* Exercise both V5 and the local flight/failed-image path in the real renderer chain. */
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

function loadArt(imageClass, assets) {
  const box = { Math, Date, console, Image: imageClass, document: { createElement: () => ({ width: 0, height: 0, getContext: () => ({ filter: '', drawImage() {} }) }) } };
  box.globalThis = box;
  box.DenkmalAssets = assets;
  vm.createContext(box);
  const instrumented = src.replace('globalThis.DenkmalEnemyArtV5={draw,', 'globalThis.DenkmalEnemyArtV5={draw,STRIPS,POSES,heights,stripFor,filterFor,');
  assert.notEqual(instrumented, src, 'instrumentation hook present');
  vm.runInContext(instrumented, box);
  vm.runInContext(fs.readFileSync(path.join(dist, 'enemy-animations.js'), 'utf8'), box);
  return { ...box.DenkmalEnemyArtV5, chain: box.DenkmalEnemyAnimations.draw };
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

const local = ['stoneguard','uprooted','mistcaller'];
const walk = { naturalWidth: 640, naturalHeight: 3360 };
const retained = new Map();
const assets = {
  status: url => retained.has(url) ? 'ready' : 'unrequested',
  retain(group, [url]) { retained.set(url, group); },
  ready: url => url.includes('walk-style2') ? walk : url.includes('stormwing-style2') ? {src:url,naturalWidth:512,naturalHeight:512} : {
    naturalWidth: url.includes('stoneguard') ? 160 : 384, naturalHeight: 640, src: url
  }
};
const art = loadArt(OkImage, assets);
const ACTIONS = ['idle', 'walk', 'attack', 'hit', 'death'];
for (const type of allTypes) {
  if (flightTypes.includes(type)) {
    assert.equal(art.STRIPS[type], undefined, 'no dead CDN requests');
    continue;
  }
  if (local.includes(type)) {
    assert.ok(art.POSES[type].url.includes('/' + type + '-poses-v5.webp'));
    continue;
  }
  const set = art.STRIPS[type];
  assert.ok(set, 'STRIPS has ' + type);
  for (const a of ACTIONS) {
    assert.ok(Array.isArray(set[a]), type + '.' + a + ' entry');
    assert.match(set[a][0], /v\d+\/td2-.*\.(webp|png)$/, type + '.' + a + ' cloudinary path');
    assert.ok(Number.isInteger(set[a][1]) && set[a][1] >= 1, type + '.' + a + ' frame count');
  }
  assert.ok(art.heights[type] > 0, 'heights has ' + type);
}
assert.equal(art.heights.shadowwing, 86);
assert.equal(art.heights.gargoyle, 100);
assert.equal(art.heights.stormwing, 94);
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
    assert.equal(art.chain(ctx, e, 1, 1, { level: 3, ...opt }), true, type + ' draws ' + label);
    if (local.includes(type)) {
      const [img, , sy] = ctx.calls.drawImage[0];
      assert.equal(img.src, art.POSES[type].url);
      assert.equal(sy, { idle:0, walk:160, attack:320, hit:0, death:480 }[label]);
    }
    if (type === 'stormwing') assert.match(ctx.calls.drawImage[0][0].src,/stormwing-style2/);
    else if (flightTypes.includes(type)) assert.equal(ctx.calls.drawImage[0][0], walk);
    assert.ok(ctx.calls.drawImage.length === 1, type + ' ' + label + ' draws exactly one image');
  }
}
for (const type of ['runner','archer','brute','guardian','sapper','rootrunner']) {
  const ctx=makeCtx();
  art.chain(ctx,{type,x:0,y:0,velX:1});
  assert.equal(ctx.calls.drawImage[0][0],walk,type+' prefers clean local art');
  const fallback=loadArt(OkImage);
  assert.equal(fallback.chain(makeCtx(),{type,x:0,y:0,velX:1}),false,type+' delegates to the game on atlas loss');
  assert.equal(fallback.stats().images,0,type+' avoids defective strips while loading');
}
const w1 = makeCtx(), w2 = makeCtx();
const flyer = { type: 'shadowwing', flying: true, x: 100, y: 100, r: 13, velX: 5, velY: 0 };
art.chain(w1, flyer, 1, 0, {});
art.chain(w2, flyer, 1, 0.5, {});
assert.equal(w1.calls.drawImage[0][1], 0);
assert.equal(w2.calls.drawImage[0][1], 3 * 160);
assert.ok(w1.calls.translate[0][1] < 100, 'flying type is raised (airborne), shadow stays on ground');
const ground = makeCtx();
art.draw(ground, { type: 'runner', x: 100, y: 100, r: 10, velX: 5 }, 1, 0, {});
assert.equal(ground.calls.translate[0][1], 100, 'ground type stays at foot line');
assert.equal(retained.size, 4);
assert.deepEqual([...new Set(retained.values())], ['level:3']);
const death = makeCtx();
art.draw(death, {type:'runner',x:0,y:0}, 1, 0, {deathProgress:.5});
assert.equal(death.calls.drawImage[0][1], 4 * 160);
class ColdImage { constructor() { this.complete = false; this.naturalWidth = 0; } }
const cold = loadArt(ColdImage);
assert.equal(cold.draw(makeCtx(), { type: 'runner' }), false);
assert.equal(cold.draw(makeCtx(), { type: 'unknown-type' }), false);
for (const replacement of [null, {naturalWidth:160,naturalHeight:159}]) {
  const failed = loadArt(ColdImage, { ...assets, ready:url => url.includes('walk-style2') ? walk : replacement });
  for (const type of [...local, 'stormwing']) {
    const ctx = makeCtx(), enemy = {type,x:0,y:0};
    assert.equal(failed.draw(ctx, enemy), false);
    assert.equal(failed.chain(ctx, enemy), true);
    assert.equal(ctx.calls.drawImage[0][0], walk);
  }
}
const started = [];
class PendingImage { set src(url) { started.push(this); } }
const queued = loadArt(PendingImage);
for (const type of ["runner","archer","wraith","boss","brute"]) queued.draw(makeCtx(), {type});
assert.equal(started.length,3,"limit simultaneous requests");
started[0].onload();
assert.equal(started.length,4,"resume queue after decode");
started[1].onerror();
assert.equal(started.length,5,"resume queue after error");
assert.ok(art.stats().images > 0);
console.log('enemy-art-v5 strips: ' + allTypes.length + ' classes covered, all actions render, frame advance + airborne + fallbacks verified');
