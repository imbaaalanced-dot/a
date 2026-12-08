'use strict';
/* Reproducible tower progression audit for v0.93: five towers, five tiers each,
 * individual stat paths, barracks militia tiers, frost combo and audio tiers.
 * Measures through the real build/upgrade code path; essence is topped up so the
 * audit isolates stats and costs instead of economy pacing.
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

function readBarracks() {
  const scope = { console, Math };
  scope.globalThis = scope;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'barracks.js'), 'utf8'), scope, { filename: 'barracks.js' });
  return scope.DenkmalBarracks.LEVELS;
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
  const barracksLevels = readBarracks();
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
        const militia = barracksLevels[tier];
        row.mechanic = { militia: militia.name, hp: militia.hp, damage: militia.damage, cooldown: militia.cooldown, reach: militia.reach, max: militia.max };
        row.dps = round(militia.damage / militia.cooldown * militia.max);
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
    for (const stat of STATS) {
      const probe = freshTower(hooks, slots, kind);
      const steps = [];
      for (let rank = 1; rank <= 4; rank++) {
        hooks.game.essence = 100000;
        const before = { damage: probe.damage, range: probe.range, fireRate: probe.fireRate };
        const essenceBefore = hooks.game.essence;
        if (!hooks.upgradeTowerStat(probe, stat)) throw new Error('stat path failed for ' + kind + '/' + stat);
        steps.push({
          rank,
          cost: essenceBefore - hooks.game.essence,
          damage: round(probe.damage),
          range: round(probe.range),
          fireRate: round(probe.fireRate),
          dps: probe.damage > 0 ? round(probe.damage / probe.fireRate) : 0,
          delta: round((probe.damage > 0 ? probe.damage / probe.fireRate : 0) - (before.damage > 0 ? before.damage / before.fireRate : 0))
        });
      }
      paths[stat] = steps;
    }
    towers[kind] = {
      name: specs[kind].name,
      buildCost: specs[kind].cost,
      base: { damage: round(base.damage), range: round(base.range), fireRate: round(base.fireRate) },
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
    lines.push('Baukosten ' + tower.buildCost + ' · Audio-Stufen ' + (tower.audio ? tower.audio.join(' / ') : 'fehlt'), '');
    lines.push('| Stufe | Schaden | Reichweite | Intervall | DPS | Stufenkosten | Gesamt | Mechanik |');
    lines.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const row of tower.tiers) {
      lines.push('| ' + row.tier + ' | ' + row.damage + ' | ' + row.range + ' | ' + row.fireRate + ' | ' + row.dps + ' | ' + row.tierCost + ' | ' + row.spent + ' | ' + JSON.stringify(row.mechanic) + ' |');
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
