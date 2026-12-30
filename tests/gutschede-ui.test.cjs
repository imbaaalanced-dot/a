'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dist = path.resolve(__dirname, '../dist');
const source = fs.readFileSync(path.join(dist, 'game.js'), 'utf8');
const extract = (start, end) => {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first);
  assert.ok(first >= 0 && last > first, `missing game functions: ${start}`);
  return source.slice(first, last);
};
const labels = [];
const markers = [];
let spawnIndex = 0;
const context = vm.createContext({
  ctx: {
    save() {}, restore() {}, beginPath() {}, arc() {}, stroke() {},
    fillText(label) { labels.push(label); }
  },
  game: { level: 12, wave: 1, mode: 'campaign', intermission: 0, waveSpawned: 0, waveTotal: 8, towers: [] },
  campaign: {
    center: { x: 0, y: 0 },
    levels: {
      12: {
        slots: [], gates: [{ x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }],
        paths: [[{}, {}], [{}, {}], [{}, {}]],
        gateLabels: ['WEST', 'SÜD', 'OBERER WALDWEG']
      },
      2: { slots: [], gates: [{ x: 1, y: 1 }], paths: [[{}, {}]] }
    },
    getWaveGates(level, wave) { return level === 12 ? context.DenkmalGutSchede.gates(wave) : [0]; }
  },
  visible: () => true,
  nextWaveSpawnIndex: () => spawnIndex,
  Style2Markers: { drawGate(_ctx, point, _direction, active) { markers.push([point.x, active]); return true; } },
  DenkmalArt: { draw: () => true },
  waveComposition: () => ({ wraith: 8, boss: 1 }),
  enemyLabels: { wraith: 'GEIST', boss: 'BOSS' },
  time: 0
});
vm.runInContext(fs.readFileSync(path.join(dist, 'gutschede-waves.js'), 'utf8'), context);
vm.runInContext(extract('function drawLevel(cachedRoads){', '// Hot path'), context);
vm.runInContext(extract('function wavePreview(wave){', 'function applyWavePlan('), context);

context.drawLevel(true);
assert.deepEqual(labels, ['WEST', 'SÜD', 'OBERER WALDWEG']);
assert.deepEqual(markers, [[1, true], [2, false], [3, false]]);
assert.equal(context.wavePreview(1), '8× ASCHELING');
assert.equal(context.wavePreview(10), '1× GEISTERHIRSCH · 8× ASCHELING · 2× GLOCKLING');
assert.equal(context.wavePreview(20), '1× WALDWYRM · 10× ASCHELING · 3× KETTLING · 3× GLOCKLING');

labels.length = 0;
markers.length = 0;
context.game.wave = 9;
spawnIndex = 2;
context.drawLevel(true);
assert.deepEqual(markers, [[1, false], [2, false], [3, true]], 'third approach becomes active in wave 9');

labels.length = 0;
context.game.level = 2;
context.game.wave = 1;
spawnIndex = 0;
context.drawLevel(true);
assert.ok(labels.includes('MAZE-EINGANG'), 'the separate maze level retains its own gate label');
assert.equal(context.wavePreview(1), '9 GEGNER · 9 BODEN · 8× GEIST · 1× BOSS · ZULÄUFE 1', 'other levels show v1.09 spawn telegraphy');
console.log('Gut Schede gate labels, activation, wave names and legacy level UI verified');
