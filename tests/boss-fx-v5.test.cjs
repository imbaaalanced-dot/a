'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const read = file => fs.readFileSync(path.join(dist, file), 'utf8');

// 1) Atlas contract: ten strips, 6 frames, 160x160 cells, ground pivot [80,152].
const atlas = JSON.parse(fs.readFileSync(path.join(dist, 'assets/bosse/bosse-atlas-v5.json'), 'utf8'));
assert.equal(atlas.version, 'v5', 'atlas names the v5 boss inventory');
assert.equal(atlas.assets.length, 10, 'ten boss strips');
const expectedActions = ['idle', 'move', 'attack_a', 'attack_b', 'special', 'hit', 'phase_transition', 'death', 'telegraph', 'bodenwarnung'];
for (const entry of atlas.assets) {
  const kind = entry.action || entry.effect;
  assert.ok(kind && expectedActions.includes(kind.replace(/-/g, '_')), 'known action ' + kind);
  assert.equal(entry.frames, 6, kind + ' has six frames');
  assert.equal(entry.cellPx, 160, kind + ' cell size 160');
  assert.deepEqual(entry.pivot, kind === 'telegraph' || kind === 'bodenwarnung' ? [80.0, 80] : [80.0, 152], kind + ' pivot');
  const webp = path.join(dist, 'assets/bosse', entry.file);
  assert.ok(fs.existsSync(webp), entry.file + ' exists');
  const header = fs.readFileSync(webp);
  assert.ok(header.length > 1000, entry.file + ' is a real webp payload');
  assert.equal(header.slice(0, 4).toString(), 'RIFF', entry.file + ' webp container');
}

// 2) Runtime module only claims known strips and falls back cleanly.
const source = read('boss-fx-v5.js');
assert.ok(source.includes("assets/bosse/'"), 'module loads from the bosse asset directory');
const context = {
  globalThis: {},
  console,
  setTimeout,
};
context.globalThis = context;
vm.runInNewContext(source, context);
const api = context.DenkmalBossFX;
assert.ok(api && typeof api.draw === 'function', 'module exports DenkmalBossFX.draw');
assert.equal(api.actions().sort().join(','), expectedActions.slice().sort().join(','), 'module action list matches the atlas');
const noAsset = api.draw({ drawImage() {} }, { x: 10, y: 10, velX: 1 }, 0.25);
assert.equal(noAsset, false, 'draw returns false (fallback chain intact) before assets decoded');

// 3) With a decoded strip the module draws a 160x160 cell at the ground pivot.
class FakeImage {
  constructor() { this.naturalWidth = 960; this.naturalHeight = 160; this.complete = true; this.decoding = ''; }
  set src(value) { this._src = value; }
  get src() { return this._src; }
}
const context2 = { Image: FakeImage, console, setTimeout };
context2.globalThis = context2;
vm.runInNewContext(source, context2);
const api2 = context2.DenkmalBossFX;
assert.ok(api2 && typeof api2.draw === 'function', 'module exports draw in the image realm');
const calls = [];
const ctx = { drawImage(...args) { calls.push(args); } };
const enemy = { x: 500, y: 700, velX: 1.2 };
const drawn = api2.draw(ctx, enemy, 0.5);
assert.equal(drawn, true, 'draw succeeds once the strip is decoded');
assert.equal(calls.length, 1, 'one draw call');
const [img, sx, sy, sw, sh, dx, dy, dw, dh] = calls[0];
assert.equal(sx, 640, 'fifth frame (floor(0.5*8) % 6) of the move strip');
assert.equal(sw, 160, 'source cell width');
assert.equal(sh, 160, 'source cell height');
assert.ok(Math.abs(dx - (500 - 80 * 176 / 160)) < 1e-9, 'dest anchored at the ground pivot x');
assert.ok(Math.abs(dy - (700 - 152 * 176 / 160)) < 1e-9, 'dest anchored at the ground pivot y');

// 4) Game wiring: level 7 boss prefers the module before the level 8 painter.
const game = read('game.js');
assert.ok(game.includes("game.level===7&&e.type==='boss'&&globalThis.DenkmalBossFX?.draw?.(ctx,e,time,deathProgress)"),
  'game.js wires the boss FX module for the Westhofen level 7 boss');
assert.ok(game.includes("globalThis.DenkmalWittenHevenArt?.drawBoss?.(ctx,e,time)"),
  'game.js keeps the established level 8 boss painter');
assert.ok(game.indexOf('DenkmalBossFX?.draw') < game.indexOf('DenkmalWittenHevenArt?.drawBoss'),
  'boss FX runs before the level 8 term so its false return falls through');

// 5) index.html loads the module before game.js with a cache key.
const html = read('index.html');
const bossTag = html.match(/<script src="boss-fx-v5\.js\?v=([a-z0-9-]+)"><\/script>/);
assert.ok(bossTag, 'index.html references boss-fx-v5.js with a cache key');
assert.ok(/^[a-z0-9-]+$/.test(bossTag[1]), 'cache key format');
assert.ok(html.indexOf('boss-fx-v5.js') < html.indexOf('game.js?v='), 'module loads before game.js');
console.log('v0.94 boss FX: atlas contract, lazy fallback, pivot draw and game wiring verified.');

for(const [state,progress,strip,frame] of [
  [{phase:1,attackAnim:.22},null,'attack_a',0],
  [{phase:2,attackAnim:.11},null,'attack_b',3],
  [{phase:3,attackAnim:.01},null,'special',5],
  [{hit:.05,hitKick:.3,attackAnim:.1},null,'hit',3],
  [{hit:0,hitKick:.2},null,'move',0],
  [{hit:.05},0,'death',0],
  [{},.5,'death',3],
  [{},1,'death',5]
]){
  api2.draw(ctx,{...enemy,...state},3,progress);
  const [image,x]=calls.at(-1);
  assert.ok(image.src.includes('hauptmann_'+strip+'_6f.webp'),strip);
  assert.equal(x,frame*160,strip+' frame');
}
