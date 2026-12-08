'use strict';
/* v0.93 tower contract: five towers, five tiers each, individual stat paths,
 * barracks militia tiers, frost combo and per-tier audio. Measured through the
 * real build/upgrade path; essence is topped up so costs are isolated. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const make = require('./helpers/game.cjs');

const root = path.resolve(__dirname, '../dist');
const KINDS = ['bow', 'cannon', 'mage', 'rift', 'barracks'];
const DAMAGE_TOWERS = ['bow', 'cannon', 'mage', 'rift'];
const STAT_COSTS = [18, 28, 42, 60];

function loadBarracks() {
  const scope = { console, Math };
  scope.globalThis = scope;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'barracks.js'), 'utf8'), scope, { filename: 'barracks.js' });
  return scope.DenkmalBarracks;
}

const BARRACKS = loadBarracks();
const CORRIDOR = 82;

function militiaStrike(tower, distance) {
  const probe = Object.assign({}, tower, { recruitCd: 0 });
  const game = { towers: [probe], enemies: [{ x: probe.x + distance, y: probe.y, r: 12, hp: 1e9, dead: false }], militia: [] };
  BARRACKS.update(game, 1 / 60, { paths: [] });
  const unit = game.militia[0];
  assert.ok(unit, 'barracks tier ' + probe.level + ' recruits militia');
  Object.assign(unit, { x: probe.x, y: probe.y, rally: { x: probe.x, y: probe.y }, aliveTime: 2, attackCd: 0 });
  let strike = null;
  BARRACKS.update(game, 1 / 60, { paths: [], hurtEnemy: (target, amount) => { strike = { damage: amount, cooldown: unit.attackCd }; } });
  return strike;
}

function militiaSquad(tower) {
  const game = { towers: [Object.assign({}, tower, { recruitCd: 0 })], enemies: [], militia: [] };
  for (let step = 0; step < 7200; step++) BARRACKS.update(game, 1 / 60, { paths: [] });
  return game.militia.length;
}

function militiaHitDistance(tower) {
  let low = 1, high = CORRIDOR + 0.5;
  while (high - low > 0.001) {
    const middle = (low + high) / 2;
    if (militiaStrike(tower, middle)) low = middle; else high = middle;
  }
  return (low + high) / 2;
}

function audioProfiles() {
  const source = fs.readFileSync(path.join(root, 'audio-catalog.js'), 'utf8');
  const block = source.match(/const towerProfiles = \{([\s\S]*?)\n  \};/)[1];
  const rates = {};
  for (const line of block.split('\n')) {
    const match = line.match(/(\w+):\s*\[([^\]]+)\]/);
    if (match) rates[match[1]] = match[2].split(',').map(Number);
  }
  return rates;
}

const { t: hooks, box, saga } = make({});
hooks.startGame(1);
if (hooks.state === 'story') saga.continueStory();
const slots = box.DenkmalLevels.levels[1].slots.slice();

function build(kind) {
  hooks.game.towers.length = 0;
  hooks.game.essence = 1e6;
  hooks.game.selectedTower = kind;
  hooks.buildTowerAt(slots.find(point => !hooks.placementError(point)));
  const tower = hooks.game.towers[hooks.game.towers.length - 1];
  assert.equal(tower.kind, kind, kind + ' builds through the real placement path');
  return tower;
}

function tierLadder(kind) {
  const tower = build(kind);
  const ladder = [];
  for (let level = 1; level <= 5; level++) {
    assert.equal(tower.level, level, kind + ' tier ' + level + ' reached');
    ladder.push({
      level,
      damage: tower.damage,
      range: tower.range,
      fireRate: tower.fireRate,
      dps: tower.damage / tower.fireRate,
      cost: level === 1 ? 0 : hooks.tierCost({ ...tower, level: level - 1 }),
      mechanic: ['pierce', 'splash', 'slow', 'chain'].filter(key => tower[key])
    });
    if (level < 5) {
      hooks.game.essence = 1e6;
      hooks.upgradeTower(tower);
    }
  }
  return ladder;
}

const ladders = {};
for (const kind of KINDS) ladders[kind] = tierLadder(kind);

for (const kind of DAMAGE_TOWERS) {
  const ladder = ladders[kind];
  assert.equal(ladder.length, 5, kind + ' has five tiers');
  for (let index = 1; index < ladder.length; index++) {
    const previous = ladder[index - 1], current = ladder[index];
    assert.ok(current.damage > previous.damage, kind + ' tier ' + current.level + ' raises damage');
    assert.ok(current.range > previous.range, kind + ' tier ' + current.level + ' raises range');
    assert.ok(current.fireRate < previous.fireRate, kind + ' tier ' + current.level + ' attacks faster');
    assert.ok(current.dps > previous.dps, kind + ' tier ' + current.level + ' raises DPS');
    assert.ok(current.cost > previous.cost, kind + ' tier ' + current.level + ' costs more than the previous tier');
    assert.equal(current.mechanic.length, 1, kind + ' tier ' + current.level + ' keeps exactly one tier mechanic');
  }
  const mechanics = new Set(ladder.map(row => row.mechanic[0]));
  assert.equal(mechanics.size, 1, kind + ' keeps the same mechanic family across tiers');
}

assert.deepEqual(ladders.bow.map(row => row.cost), [0, 20, 35, 55, 80]);
assert.deepEqual(ladders.cannon.map(row => row.cost), [0, 20, 35, 60, 88]);
assert.deepEqual(ladders.mage.map(row => row.cost), [0, 20, 35, 55, 80]);
assert.deepEqual(ladders.rift.map(row => row.cost), [0, 20, 35, 62, 92]);
assert.deepEqual(ladders.barracks.map(row => row.cost), [0, 20, 35, 50, 73]);

for (const kind of DAMAGE_TOWERS) {
  const base = build(kind);
  const baseRange = base.range, baseDps = base.damage / base.fireRate;
  const probes = { damage: [], range: [], speed: [] };
  for (const stat of Object.keys(probes)) {
    const probe = build(kind);
    for (let rank = 1; rank <= 4; rank++) {
      hooks.game.essence = 1e6;
      const before = hooks.game.essence;
      assert.equal(hooks.upgradeTowerStat(probe, stat), true, kind + '/' + stat + ' rank ' + rank + ' is purchasable');
      const cost = before - hooks.game.essence;
      probes[stat].push({ rank, cost, damage: probe.damage, range: probe.range, fireRate: probe.fireRate, dps: probe.damage / probe.fireRate });
    }
    const probe5 = build(kind);
    hooks.upgradeTowerStat(probe5, stat);
    hooks.upgradeTowerStat(probe5, stat);
    hooks.upgradeTowerStat(probe5, stat);
    hooks.upgradeTowerStat(probe5, stat);
    assert.equal(hooks.upgradeTowerStat(probe5, stat), false, kind + '/' + stat + ' stops after four ranks');
  }
  probes.damage.forEach((step, index) => {
    assert.equal(step.cost, STAT_COSTS[index], kind + ' damage rank ' + step.rank + ' costs the shared stat price');
    assert.ok(step.dps > baseDps, kind + ' damage rank ' + step.rank + ' beats the base DPS');
    if (index) assert.ok(step.dps > probes.damage[index - 1].dps, kind + ' damage rank ' + step.rank + ' keeps climbing');
  });
  probes.speed.forEach((step, index) => {
    assert.equal(step.cost, STAT_COSTS[index], kind + ' speed rank ' + step.rank + ' costs the shared stat price');
    assert.ok(step.dps > baseDps, kind + ' speed rank ' + step.rank + ' raises DPS');
    if (index) assert.ok(step.fireRate < probes.speed[index - 1].fireRate, kind + ' speed rank ' + step.rank + ' attacks faster');
  });
  probes.range.forEach((step, index) => {
    assert.equal(step.cost, STAT_COSTS[index], kind + ' range rank ' + step.rank + ' costs the shared stat price');
    assert.ok(step.range > baseRange, kind + ' range rank ' + step.rank + ' reaches further');
    assert.ok(Math.abs(step.dps - baseDps) < 1e-9, kind + ' range rank ' + step.rank + ' leaves DPS untouched');
    if (index) assert.ok(step.range > probes.range[index - 1].range, kind + ' range rank ' + step.rank + ' keeps climbing');
  });
}

const slowKinds = new Set();
for (const kind of DAMAGE_TOWERS) {
  const tower = build(kind);
  for (let level = 1; level <= 5; level++) {
    if (tower.slow) slowKinds.add(kind);
    if (level < 5) { hooks.game.essence = 1e6; hooks.upgradeTower(tower); }
  }
}
assert.deepEqual([...slowKinds], ['mage'], 'only the mage tower slows; its tiers carry the frost combo');

const plain = { type: 'wraith', hp: 1e6, r: 12, armor: 0 };
hooks.hurtEnemy(plain, 100, { fixedDamage: true });
assert.equal(1e6 - plain.hp, 100, 'an unslowed target takes the base damage');
const chilled = { type: 'wraith', hp: 1e6, r: 12, armor: 0, slow: 0.5 };
hooks.hurtEnemy(chilled, 100, { fixedDamage: true });
assert.equal(1e6 - chilled.hp, 125, 'a slowed target takes the 25 % frost combo');

const militia = BARRACKS.LEVELS;
assert.deepEqual(Object.keys(militia).map(Number), [1, 2, 3, 4, 5], 'five militia tiers');
for (let tier = 2; tier <= 5; tier++) {
  assert.ok(militia[tier].hp > militia[tier - 1].hp, 'militia tier ' + tier + ' is tougher');
  assert.ok(militia[tier].damage / militia[tier].cooldown > militia[tier - 1].damage / militia[tier - 1].cooldown,
    'militia tier ' + tier + ' hits harder');
  assert.ok(militia[tier].reach >= militia[tier - 1].reach, 'militia tier ' + tier + ' keeps its leash');
}
assert.deepEqual([1, 2, 3, 4, 5].map(tier => militia[tier].max), [1, 2, 2, 2, 2], 'militia squad sizes');
assert.deepEqual(ladders.barracks.map(row => row.mechanic.length), [0, 0, 0, 0, 0], 'the barracks tiers carry no tower projectile mechanic');

const CLOSE = 1e-9;
const barracksTower = build('barracks');
for (let level = 1; level <= 5; level++) {
  const spec = militia[level];
  assert.equal(barracksTower.level, level, 'barracks tier ' + level + ' reached');
  const strike = militiaStrike(barracksTower, 1);
  assert.ok(strike, 'barracks tier ' + level + ' militia lands a hit');
  assert.equal(strike.damage, spec.damage, 'tier ' + level + ' militia damage follows the tier table');
  assert.equal(strike.cooldown, spec.cooldown, 'tier ' + level + ' militia cooldown follows the tier table');
  assert.equal(militiaSquad(barracksTower), spec.max, 'tier ' + level + ' militia squad size is enforced by the recruit loop');
  const distance = militiaHitDistance(barracksTower);
  const expected = Math.min(spec.reach + 12, CORRIDOR);
  assert.ok(Math.abs(distance - expected) < 0.01, 'tier ' + level + ' militia engages at ' + expected + ' px, measured ' + distance);
  if (level < 5) { hooks.game.essence = 1e6; hooks.upgradeTower(barracksTower); }
}

const baseMilitia = militia[1];
for (const stat of ['damage', 'range', 'speed']) {
  const tower = build('barracks');
  const baseStrike = militiaStrike(tower, 1);
  let previousDps = baseStrike.damage / baseStrike.cooldown;
  for (let rank = 1; rank <= 4; rank++) {
    hooks.game.essence = 1e6;
    const essenceBefore = hooks.game.essence;
    assert.equal(hooks.upgradeTowerStat(tower, stat), true, 'barracks/' + stat + ' rank ' + rank + ' is purchasable');
    assert.equal(essenceBefore - hooks.game.essence, STAT_COSTS[rank - 1], 'barracks/' + stat + ' rank ' + rank + ' costs the shared stat price');
    const strike = militiaStrike(tower, 1);
    const dps = strike.damage / strike.cooldown;
    if (stat === 'damage') {
      assert.ok(Math.abs(strike.damage - baseMilitia.damage * (1 + 0.12 * rank)) < CLOSE, 'barracks damage rank ' + rank + ' lifts the militia hit by 12 %');
      assert.ok(Math.abs(strike.cooldown - baseMilitia.cooldown) < CLOSE, 'barracks damage rank ' + rank + ' leaves the militia cooldown untouched');
      assert.ok(dps > previousDps, 'barracks damage rank ' + rank + ' raises the militia DPS');
    } else if (stat === 'speed') {
      assert.ok(Math.abs(strike.cooldown - baseMilitia.cooldown * Math.pow(0.94, rank)) < CLOSE, 'barracks speed rank ' + rank + ' shortens the militia cooldown by 6 %');
      assert.ok(Math.abs(strike.damage - baseMilitia.damage) < CLOSE, 'barracks speed rank ' + rank + ' leaves the militia hit untouched');
      assert.ok(dps > previousDps, 'barracks speed rank ' + rank + ' raises the militia DPS');
    } else {
      assert.ok(Math.abs(strike.damage - baseMilitia.damage) < CLOSE, 'barracks range rank ' + rank + ' leaves the militia hit untouched');
      assert.ok(Math.abs(strike.cooldown - baseMilitia.cooldown) < CLOSE, 'barracks range rank ' + rank + ' leaves the militia cooldown untouched');
      assert.ok(Math.abs(dps - previousDps) < CLOSE, 'barracks range rank ' + rank + ' leaves the militia DPS untouched');
    }
    previousDps = dps;
  }
  if (stat === 'range') {
    const distance = militiaHitDistance(tower);
    const expected = Math.min(baseMilitia.reach * (1 + 0.06 * 4) + 12, CORRIDOR);
    assert.ok(Math.abs(distance - expected) < 0.01, 'four range ranks extend the militia engagement to ' + expected + ' px, measured ' + distance);
  }
  assert.equal(hooks.upgradeTowerStat(tower, stat), false, 'barracks/' + stat + ' stops after four ranks');
}

const audio = audioProfiles();
for (const kind of KINDS) {
  const rates = audio[kind];
  assert.ok(Array.isArray(rates) && rates.length === 5, kind + ' has five tower audio tiers');
  assert.ok(rates.every(rate => Number.isFinite(rate) && rate > 0), kind + ' audio tiers are usable playback rates');
}

console.log('Tower progression v0.93: five towers, 25 tiers, stat paths, frost combo and audio tiers verified.');
