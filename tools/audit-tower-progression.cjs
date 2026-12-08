'use strict';
/* Reproducible tower progression audit for v0.93: five towers, five tiers each,
 * individual stat paths, barracks militia tiers, frost combo and audio tiers.
 * Measures through the real build/upgrade code path; essence is topped up so the
 * audit isolates stats and costs instead of economy pacing. Barracks militia
 * values come from the real DenkmalBarracks.update loop.
 * Run: node tools/audit-tower-progression.cjs [--json] [--out file] */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const make = require('../tests/helpers/game.cjs');

const root = path.resolve(__dirname, '../dist');
const KINDS = ['bow', 'cannon', 'mage', 'rift', 'barracks'];
const DAMAGE_TOWERS = ['bow', 'cannon', 'mage', 'rift'];
const STATS = ['damage', 'range', 'speed'];
const TIERS = [1, 2, 3, 4, 5];
const round = value => Math.round(value * 100) / 100;

function loadBarracks() {
  const scope = { console, Math };
  scope.globalThis = scope;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'barracks.js'), 'utf8'), scope, { filename: 'barracks.js' });
  return scope.DenkmalBarracks;
}

function militiaStrike(barracks, tower, distance) {
  const probe = Object.assign({}, tower, { recruitCd: 0 });
  const enemy = { x: probe.x + distance, y: probe.y, r: 12, hp: 1e9, dead: false };
  const game = { towers: [probe], enemies: [enemy], militia: [] };
  barracks.update(game, 1 / 60, { paths: [] });
  const unit = game.militia[0];
  if (!unit) throw new Error('barracks recruits no militia for tier ' + probe.level);
  Object.assign(unit, { x: probe.x, y: probe.y, rally: { x: probe.x, y: probe.y }, aliveTime: 2, attackCd: 0 });
  let strike = null;
  barracks.update(game, 1 / 60, { paths: [], hurtEnemy: (target, amount) => { strike = { damage: amount, cooldown: unit.attackCd }; } });
  return strike;
}

const CORRIDOR = 82;
function militiaHitDistance(barracks, tower) {
  let low = 1, high = CORRIDOR + 0.5;
  while (high - low > 0.001) {
    const middle = (low + high) / 2;
    if (militiaStrike(barracks, tower, middle)) low = middle; else high = middle;
  }
  return (low + high) / 2;
}

function militiaSquad(barracks, tower) {
  const game = { towers: [Object.assign({}, tower, { recruitCd: 0 })], enemies: [], militia: [] };
  for (let step = 0; step < 7200; step++) barracks.update(game, 1 / 60, { paths: [] });
  return game.militia.length;
}

function militiaStats(barracks, tower) {
  const strike = militiaStrike(barracks, tower, 1);
  if (!strike) throw new Error('militia of tier ' + tower.level + ' never attacks');
  const squad = militiaSquad(barracks, tower);
  const distance = militiaHitDistance(barracks, tower);
  return {
    damage: round(strike.damage),
    cooldown: round(strike.cooldown),
    reach: round(distance),
    corridorCapped: distance >= CORRIDOR - 0.1,
    squad,
    dps: round(strike.damage / strike.cooldown * squad)
  };
}

function towerAudioTiers() {
  const source = fs.readFileSync(path.join(root, 'audio-catalog.js'), 'utf8');
  const block = source.match(/const towerProfiles = \{([\s\S]*?)\n  \};/);
  const rates = {};
  for (const line of block[1].split('\n')) {
    const match = line.match(/(\w+):\s*\[([^\]]+)\]/);
    if (match) rates[match[1]] = match[2].split(',').map(Number);
  }
  return rates;
}

function freshTower(hooks, slots, kind) {
  const game = hooks.game;
  game.towers.length = 0;
  game.selectedTower = kind;
  const slot = slots.find(point => !hooks.placementError(point));
  game.essence = 100000;
  hooks.buildTowerAt(slot);
  const tower = game.towers[game.towers.length - 1];
  if (!tower || tower.kind !== kind) throw new Error('tower ' + kind + ' could not be built');
  return tower;
}

function measure() {
  const { box, t: hooks, saga } = make({});
  hooks.startGame(1);
  if (hooks.state === 'story') saga.continueStory();
  const slots = box.DenkmalLevels.levels[1].slots.slice();
  const specs = hooks.towerSpecs;
  const barracksModule = loadBarracks();
  const barracksLevels = barracksModule.LEVELS;
  const audio = towerAudioTiers();
  const combo = (() => {
    const plain = { type: 'wraith', hp: 1000, r: 12, armor: 0 };
    hooks.hurtEnemy(plain, 100, { fixedDamage: true });
    const slowed = { type: 'wraith', hp: 1000, r: 12, armor: 0, slow: 1 };
    hooks.hurtEnemy(slowed, 100, { fixedDamage: true });
    return { plain: round(1000 - plain.hp), slowed: round(1000 - slowed.hp) };
  })();
  const towers = {};
  for (const kind of KINDS) {
    const tower = freshTower(hooks, slots, kind);
    const tiers = [];
    let spent = specs[kind].cost;
    for (const tier of TIERS) {
      if (tower.level !== tier) throw new Error('unexpected tier for ' + kind);
      const row = {
        tier,
        damage: round(tower.damage),
        range: round(tower.range),
        fireRate: round(tower.fireRate),
        dps: tower.damage > 0 ? round(tower.damage / tower.fireRate) : 0,
        tierCost: tier === 1 ? 0 : round(hooks.tierCost({ ...tower, level: tier - 1 })),
        spent,
        mechanic: ['pierce', 'splash', 'slow', 'chain'].reduce((found, key) => (tower[key] ? { ...found, [key]: tower[key] } : found), {})
      };
      if (kind === 'barracks') {
        const spec = barracksLevels[tier];
        const militia = militiaStats(barracksModule, tower);
        row.mechanic = { militia: spec.name, hp: spec.hp, damage: spec.damage, cooldown: spec.cooldown, reach: spec.reach, max: spec.max };
        row.damage = militia.damage;
        row.range = militia.reach;
        row.fireRate = militia.cooldown;
        row.dps = militia.dps;
        row.squad = militia.squad;
        row.corridorCapped = militia.corridorCapped;
      }
      tiers.push(row);
      if (tier < TIERS.length) {
        hooks.game.essence = 100000;
        hooks.upgradeTower(tower);
        spent += hooks.tierCost({ ...tower, level: tier });
      }
    }
    const base = freshTower(hooks, slots, kind);
    const paths = {};
    const sample = tower => {
      if (kind !== 'barracks') return {
        damage: round(tower.damage),
        range: round(tower.range),
        fireRate: round(tower.fireRate),
        dps: round(tower.damage / tower.fireRate)
      };
      const militia = militiaStats(barracksModule, tower);
      return { damage: militia.damage, range: militia.reach, fireRate: militia.cooldown, dps: militia.dps };
    };
    for (const stat of STATS) {
      const probe = freshTower(hooks, slots, kind);
      const steps = [];
      let previous = sample(probe);
      for (let rank = 1; rank <= 4; rank++) {
        hooks.game.essence = 100000;
        const essenceBefore = hooks.game.essence;
        if (!hooks.upgradeTowerStat(probe, stat)) throw new Error('stat path failed for ' + kind + '/' + stat);
        const current = sample(probe);
        steps.push({
          rank,
          cost: essenceBefore - hooks.game.essence,
          damage: current.damage,
          range: current.range,
          fireRate: current.fireRate,
          dps: current.dps,
          delta: round(current.dps - previous.dps)
        });
        previous = current;
      }
      paths[stat] = steps;
    }
    const finalTier = tiers[tiers.length - 1];
    towers[kind] = {
      name: specs[kind].name,
      buildCost: specs[kind].cost,
      base: { damage: round(base.damage), range: round(base.range), fireRate: round(base.fireRate) },
      finalDps: finalTier.dps,
      dpsPer100: round(finalTier.dps / finalTier.spent * 100),
      tiers,
      paths,
      audio: audio[kind] || null
    };
  }
  return { frostCombo: combo, towers, barracksLevels };
}

function table(report) {
  const lines = [];
  lines.push('# Turm-Audit v0.93', '');
  lines.push('Frost-Kombo: ' + report.frostCombo.plain + ' → ' + report.frostCombo.slowed + ' Schaden (×' + round(report.frostCombo.slowed / report.frostCombo.plain) + ')');
  for (const [kind, tower] of Object.entries(report.towers)) {
    lines.push('', '## ' + tower.name + ' (`' + kind + '`)', '');
    lines.push('Baukosten ' + tower.buildCost + ' · Audio-Stufen ' + (tower.audio ? tower.audio.join(' / ') : 'fehlt') + ' · DPS Stufe V ' + tower.finalDps + ' · ' + tower.dpsPer100 + ' DPS je 100 Essenz', '');
    if (kind === 'barracks') lines.push('Milizwerte aus dem echten Kampfpfad (`DenkmalBarracks.update`): Schaden je Treffer, Truppgröße, Angriffsintervall und größte Trefferdistanz (Mitte zu Mitte) gegen einen stehenden Zieleimer. Die Trefferdistanz endet spätestens am 82-px-Wachkorridor der Miliz.', '');
    lines.push('| Stufe | Schaden | Reichweite | Intervall | DPS | Stufenkosten | Gesamt | Mechanik |');
    lines.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const row of tower.tiers) {
      const range = row.corridorCapped ? row.range + ' (Korridor)' : row.range;
      lines.push('| ' + row.tier + ' | ' + row.damage + ' | ' + range + ' | ' + row.fireRate + ' | ' + row.dps + ' | ' + row.tierCost + ' | ' + row.spent + ' | ' + JSON.stringify(row.mechanic) + ' |');
    }
    for (const stat of STATS) {
      lines.push('', 'Statpfad ' + stat + ': ' + tower.paths[stat].map(step => '+' + step.rank + ' ' + step.dps + ' DPS (' + step.damage + '/' + step.fireRate + ')').join(' · '));
    }
  }
  return lines.join('\n');
}

const args = process.argv.slice(2);
const report = measure();
if (args.includes('--json')) console.log(JSON.stringify(report, null, 2));
else console.log(table(report));
const out = args.includes('--out') ? args[args.indexOf('--out') + 1] : process.env.TD2_TOWER_AUDIT_OUT;
if (out) fs.writeFileSync(out, JSON.stringify(report, null, 2) + '\n');
