'use strict';
/* v0.94 consolidated enemy/boss regression (ROADMAP v0.94: Gegner und Bosskämpfe).
 * Cross-level sweep complementing the focused suites (boss-loot, enemy-animations,
 * enemy-animation-assets, flight-enemies, loot-level7-westhofen, boss-fx-v5,
 * combat-fx, campaign-20-wave-plan): spec validity, art wiring, boss phases,
 * hit feedback, deterministic drops and walk paths over all eight chapters. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const read = f => fs.readFileSync(path.join(dist, f), 'utf8');

function loadModules(files, extra = {}) {
  const box = { console, Math, Date, ...extra };
  box.globalThis = box;
  vm.createContext(box);
  for (const f of files) vm.runInContext(read(f), box);
  return box;
}

// --- 1) Every defined enemy type has valid combat values -------------------
const { t, saga } = require('./helpers/game.cjs')({ developerMode: false, campaign20: true });
const specs = t.enemySpecs;
const expectedTypes = ['rootrunner', 'stoneguard', 'mistcaller', 'uprooted', 'wraith', 'runner', 'brute', 'archer', 'guardian', 'sapper', 'boss', 'shadowwing', 'gargoyle', 'stormwing'];
assert.deepEqual(Object.keys(specs).sort(), expectedTypes.slice().sort(), 'spec table covers all 14 types');
for (const [type, s] of Object.entries(specs)) {
  assert.ok(Number.isFinite(s.hp) && s.hp > 0, type + ' hp');
  assert.ok(Number.isFinite(s.speed) && s.speed > 0, type + ' speed');
  assert.ok(Number.isFinite(s.damage) && s.damage > 0, type + ' damage');
  assert.ok(Number.isFinite(s.r) && s.r > 0 && s.r <= 60, type + ' radius');
  assert.ok(Number.isFinite(s.bounty) && s.bounty > 0, type + ' bounty');
  if (s.attackRange) assert.ok(s.attackCooldown > 0, type + ' attacker needs a cooldown');
  if (s.flying) assert.ok(s.focusMonument, type + ' flies straight at the monument');
}
assert.deepEqual(Object.keys(specs).filter(k => specs[k].flying).sort(), ['gargoyle', 'shadowwing', 'stormwing'], 'exactly the three flight types fly');

// --- 2) Animation/art wiring for every type --------------------------------
const animBox = loadModules(['enemy-animations.js']);
const anim = animBox.DenkmalEnemyAnimations;
const animSrc = read('enemy-animations.js');
const artSrc = read('enemy-art-v5.js');
for (const type of expectedTypes) {
  for (let level = 1; level <= 8; level++) {
    const row = anim.select({ type, visualVariant: 0 }, level);
    assert.ok(Number.isInteger(row) && row >= 0 && row < 21, type + ' has an atlas row at level ' + level);
  }
}
assert.match(animSrc, /VISUAL_SCALE=1\.2/, 'portrait readability scale stays at 1.2');
const v5Covered = ['runner', 'archer', 'wraith', 'brute', 'guardian', 'sapper', 'boss', 'stoneguard', 'mistcaller', 'uprooted'];
for (const type of v5Covered) {
  assert.ok(artSrc.includes(type + ':') || artSrc.includes(type + ':') || new RegExp('\\b' + type + '\\b').test(artSrc), 'v5 art covers ' + type);
}
assert.ok(artSrc.includes("e.type==='rootrunner'?'runner'"), 'rootrunner reuses runner v5 strips');
for (const type of ['shadowwing', 'gargoyle', 'stormwing']) {
  const file = path.join(dist, 'assets/elemental', type + '-style2.webp');
  assert.ok(fs.existsSync(file), type + ' flight sprite exists');
  const header = fs.readFileSync(file);
  assert.equal(header.slice(0, 4).toString(), 'RIFF', type + ' sprite is a webp');
}
assert.ok(fs.existsSync(path.join(dist, 'assets/enemies/walk-style2.webp')), 'fallback walk atlas exists');

// --- 3) Boss phases and boss-FX contract (smoke; full contract in boss-fx-v5.test.cjs) ---
t.startGame(1); saga.continueStory();
t.spawnEnemy('boss');
const boss = t.game.enemies.at(-1);
assert.equal(boss.type, 'boss');
assert.equal(boss.phase, 1, 'boss starts in phase I');
const baseSpeed = boss.speed, baseDamage = boss.damage, baseCd = boss.attackCooldown;
boss.hp = boss.maxHp * 0.5; t.updateEnemyPressure(boss);
assert.equal(boss.phase, 2, 'phase II at <=66% hp');
assert.ok(boss.speed > baseSpeed && boss.damage > baseDamage && boss.attackCooldown < baseCd, 'phase II buffs applied');
boss.hp = boss.maxHp * 0.3; t.updateEnemyPressure(boss);
assert.equal(boss.phase, 3, 'phase III at <=33% hp');
assert.ok(boss.armor >= 0.12, 'phase III armor floor');
assert.deepEqual([t.bossPhaseLabel(1), t.bossPhaseLabel(2), t.bossPhaseLabel(3)], ['I', 'II', 'III']);
t.hurtEnemy(boss, 1e9, { fixedDamage: true });
assert.ok(boss.dead, 'boss dies at zero hp');
t.spawnEnemy('uprooted');
assert.equal(t.game.enemies.at(-1).phase, 1, 'uprooted boss starts in phase I');
t.hurtEnemy(t.game.enemies.at(-1), 1e9, { fixedDamage: true });

const fxBox = loadModules(['boss-fx-v5.js']);
const fxApi = fxBox.DenkmalBossFX;
assert.equal(fxApi.actions().length, 10, 'boss FX exposes the ten strips');
assert.equal(fxApi.draw({ drawImage() {} }, { x: 0, y: 0, velX: 1 }, 0), false, 'cold module falls back');
const html = read('index.html');
const gameSrc = read('game.js');
assert.ok(html.indexOf('boss-fx-v5.js') > -1 && html.indexOf('boss-fx-v5.js') < html.indexOf('game.js?v='), 'boss FX loads before game.js');
assert.ok(gameSrc.includes("game.level===7&&e.type==='boss'&&globalThis.DenkmalBossFX?.draw?.(ctx,e,time,deathProgress)"), 'level 7 boss wired to the module');

// --- 4) Hit feedback for every enemy type ----------------------------------
t.startGame(1); saga.continueStory();
for (const type of expectedTypes) {
  const before = t.game.essence;
  t.spawnEnemy(type);
  const e = t.game.enemies.at(-1);
  assert.equal(e.type, type);
  t.game.particles.length = 0; t.game.damageTexts.length = 0;
  const deathsBefore = t.game.deathFx.length;
  t.hurtEnemy(e, 1, { fixedDamage: true });
  assert.ok(e.hit > 0 && e.hitKick > 0, type + ' hit flash and recoil');
  assert.ok(t.game.damageTexts.length > 0, type + ' damage number');
  assert.ok(t.game.particles.length > 0, type + ' hit sparks');
  assert.ok(!e.dead, type + ' survives a small hit');
  t.hurtEnemy(e, 1e9, { fixedDamage: true });
  assert.ok(e.dead && t.game.deathFx.length > deathsBefore, type + ' death effect');
  assert.ok(t.game.essence >= before + specs[type].bounty, type + ' bounty paid');
}
// Boss kill drops the nine-slot boss loot burst.
const lootBefore = t.game.loot.length;
t.spawnEnemy('boss');
t.hurtEnemy(t.game.enemies.at(-1), 1e9, { fixedDamage: true });
assert.equal(t.game.loot.length - lootBefore, 9, 'boss drops nine loot pickups');

// --- 5) Deterministic drop logic over all maps ------------------------------
const { load, memory } = require('./helpers/equipment.cjs');
const { DenkmalLoot: L, DenkmalEquipmentCatalog: C } = load();
for (let mapId = 1; mapId <= 8; mapId++) {
  const m = L.create({ storage: memory(), rng: () => 0 });
  const bossType = mapId === 3 ? 'uprooted' : 'boss';
  const req = { mapId, wave: 10, bossType, runId: 'r' + mapId, spawnId: '1' };
  const first = m.claimBoss(req);
  assert.equal(first.state, 'granted', 'map ' + mapId + ' boss claim granted');
  assert.ok(C.bossPools[mapId].includes(first.item.templateId), 'map ' + mapId + ' boss pick from its pool');
  assert.equal(m.claimBoss(req).state, 'duplicate', 'map ' + mapId + ' boss claim atomic');
  assert.equal(m.claimBoss({ ...req, mapId: 9 }).state, 'rejected', 'no drops outside defined maps');
  assert.equal(m.claimBoss({ ...req, bossType: bossType === 'boss' ? 'uprooted' : 'boss', spawnId: '2' }).state, 'rejected', 'map ' + mapId + ' rejects the wrong boss type');
}
const dropTypes = ['wraith', 'runner', 'brute', 'archer', 'guardian', 'sapper', 'rootrunner', 'stoneguard', 'mistcaller', 'shadowwing', 'gargoyle', 'stormwing'];
for (const type of dropTypes) {
  const m = L.create({ storage: memory(), rng: () => 0 });
  const req = { mapId: 7, wave: 30, enemyType: type, runId: 'w', spawnId: type };
  assert.equal(m.claimEnemy(req).state, 'granted', type + ' drops deterministically');
  assert.equal(m.claimEnemy(req).state, 'duplicate', type + ' duplicate suppressed');
  assert.equal(m.claimEnemy({ ...req, enemyType: 'unknown', spawnId: 'x' }).state, 'rejected', 'no drops outside the type table');
}

// --- 6) Walk paths: every wave plan routes every type over valid paths ------
const lvlBox = loadModules(['persisted-state.js', 'campaign-20-wave-plan.js', 'levels.js'], {
  localStorage: { getItem: () => null, setItem: () => {} },
});
const levels = lvlBox.DenkmalLevels;
const plan = lvlBox.DenkmalCampaign20;
const center = levels.center;
for (let level = 1; level <= 8; level++) {
  const def = levels.levels[level];
  assert.ok(def && def.gates.length > 0 && def.paths.length === def.gates.length, 'level ' + level + ' gates/paths aligned');
  def.paths.forEach((p, i) => {
    assert.ok(p.length >= 2, 'level ' + level + ' path ' + i + ' has waypoints');
    assert.ok(Math.abs(p[0].x - def.gates[i].x) < 1e-9 && Math.abs(p[0].y - def.gates[i].y) < 1e-9, 'level ' + level + ' path ' + i + ' starts at its gate');
    const last = p[p.length - 1];
    assert.ok(Math.hypot(last.x - center.x, last.y - center.y) < 1e-9, 'level ' + level + ' path ' + i + ' ends at the monument');
    assert.ok(p.every(pt => Number.isFinite(pt.x) && Number.isFinite(pt.y)), 'level ' + level + ' path ' + i + ' finite');
  });
  const c = plan.chapter(level);
  for (let w = c.firstWave; w <= c.lastWave; w++) {
    const gates = levels.getWaveGates(level, w, 'campaign');
    assert.ok(gates.length > 0 && gates.every(g => Number.isInteger(g) && g >= 0 && g < def.paths.length), 'level ' + level + ' wave ' + w + ' uses valid gates');
    const p = plan.describe(level, w);
    for (let i = 0; i < p.count; i++) {
      const type = plan.enemyType(level, w, i, 'campaign');
      assert.ok(specs[type], 'level ' + level + ' wave ' + w + ' spawn ' + i + ' type ' + type + ' is defined');
      if (specs[type].flying) assert.ok(def.airGate, 'level ' + level + ' has an air gate for ' + type);
    }
    if (p.boss) assert.ok(['boss', 'uprooted'].includes(plan.enemyType(level, w, 0, 'campaign')), 'level ' + level + ' boss wave is reachable');
  }
}
for (const level of [5, 6, 7, 8]) assert.ok(levels.levels[level].airGate, 'level ' + level + ' air gate present');
console.log('v0.94 enemy/boss regression: 14 types valid and wired, boss phases + FX contract, hit feedback, deterministic drops, valid paths over 8 chapters passed');
