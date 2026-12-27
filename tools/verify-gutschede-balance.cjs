'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createRenderSandbox } = require('../tests/helpers/render-sandbox.cjs');
const { read } = require('../tests/helpers/simulation.cjs');

const ref = process.env.TD2_BALANCE_REF;
const levels = ('12').split(',').map(Number);
const seeds = (process.env.TD2_BALANCE_SEEDS || '23,451').split(',').map(Number);
const loadouts = {
  mixed: ['bow', 'mage', 'cannon', 'rift', 'barracks'],
  ranged: ['bow', 'mage', 'cannon', 'rift'],
  garrison: ['bow', 'barracks', 'mage', 'rift', 'barracks'],
  'air-cover': ['bow', 'rift', 'mage', 'bow', 'cannon']
};
const placement = process.env.TD2_BALANCE_PLACEMENT || 'near-monument';
assert.ok(['near-monument','lanes','active-routes'].includes(placement), 'invalid placement policy');
const scenarios = (process.env.TD2_BALANCE_LOADOUTS || 'mixed,ranged,garrison').split(',');
assert.ok(levels.every(level => Number.isInteger(level) && level >= 1 && level === 12), 'invalid chapter');
assert.ok(seeds.every(Number.isSafeInteger) && scenarios.every(name=>Object.hasOwn(loadouts,name)), 'invalid seed or loadout');
const distance = (a,b) => Math.hypot(a.x - b.x, a.y - b.y);
const step = 1 / 60;

function buildSource() {
  const sources = ['campaign-20-wave-plan.js','barracks.js','witten-heven.js','gutschede-waves.js','game.js'];
  const source = sources.map(file => read('dist/' + file, ref)).join('\n');
  return source.replace(/\}\)\(\);\s*$/, `globalThis.balance = {
    begin(level,character) { chooseCharacter(character); reset(level, 'campaign'); state = 'playing'; },
    move(x, y) { touch = joystickVector(x, y, 100); },
    canWalk(x, y) { return !churchBlocks(x, y, game.hero.r); },
    buildTowerAt, dodge, tierCost: tower => typeof tierCost === 'function' ? tierCost(tower) : [0,20,35,55,80][tower.level],
    upgradeTower, upgradeTowerStat, towerSpecs,
    offeredPerks() {
      return Array.from(ui.perkGrid.children, button => ({
        name:button.innerHTML.split('<h3>')[1].split('</h3>')[0],
        select:() => button.onclick()
      }));
    }
  };})();`);
}

const gameSource = buildSource();
const directions = Array.from({length: 16}, (_, index) => {
  const angle = index * Math.PI / 8;
  return {x:Math.cos(angle), y:Math.sin(angle)};
});
const DEFENSE_RADIUS = 320;

function choosePosition(hero, monument, enemies, canWalk) {
  if (!enemies.length) return hero;
  const threats = enemies.map(enemy => ({enemy, fromMonument:distance(enemy,monument)}))
    .sort((a,b) => a.fromMonument - b.fromMonument).slice(0, 18);
  let target = {x:hero.x,y:hero.y}, best = -Infinity;
  for (const radius of [0, 84, 175, 280]) for (const direction of radius ? directions : [directions[0]]) {
    const point = {x:hero.x + radius*direction.x, y:hero.y + radius*direction.y};
    if (!canWalk(point.x,point.y) || !canWalk((hero.x+point.x)/2,(hero.y+point.y)/2)) continue;
    const fromMonument = distance(point,monument);
    if (fromMonument > DEFENSE_RADIUS) continue;
    let score = -(radius * .016 + Math.abs(fromMonument - 180) * .013);
    for (const {enemy, fromMonument:pressure} of threats) {
      const d = distance(point, enemy);
      const reach = enemy.attackRange || enemy.r + hero.r;
      const weight = pressure < 245 ? 5 : 2;
      if (d < hero.range - 12) score += weight;
      if (d < reach + 57 && !enemy.flying && !enemy.focusMonument)
        score -= 20 + .22*(reach + 57 - d);
    }
    if (score > best) { best = score; target = point; }
  }
  return target;
}

function samplePaths(paths, spacing) {
  return paths.flatMap(path=>path.slice(1).flatMap((point,index)=>{
    const start=path[index],count=Math.max(1,Math.round(distance(start,point)/spacing));
    return Array.from({length:count},(_,i)=>({
      x:start.x+(point.x-start.x)*(i+.5)/count,
      y:start.y+(point.y-start.y)*(i+.5)/count
    }));
  }));
}
function lanePlacement(map, monument) {
  const ground = samplePaths(map.paths,55);
  const air = map.airGate ? Array.from({length:19},(_,i)=>({
    x:monument.x+(map.airGate.x-monument.x)*i/18,
    y:monument.y+(map.airGate.y-monument.y)*i/18
  })) : [];
  return function choose(slots,towers,kind,towerRange) {
    const points = ['bow','mage','rift'].includes(kind) ? [...ground,...air,...air] : ground;
    const range = kind==='barracks' ? 155 : towerRange;
    let best, highest=-Infinity;
    for (const slot of slots) {
      let score=0;
      for (const point of points) if (distance(slot,point)<range && distance(point,monument)<820)
        score+=1/(1+towers.filter(tower=>distance(tower,point)<tower.range).length);
      if (score>highest) { best=slot; highest=score; }
    }
    return best;
  };
}

function activeRoutePlacement(map, monument, gatesForWave, airThreat, hitsAir) {
  const ground = map.paths.map(path => samplePaths([path], 55)
    .filter(point => distance(point, monument) < 820));
  const air = map.airGate ? samplePaths([[map.airGate, monument]], 55)
    .filter(point => distance(point, monument) < 820) : [];
  const reach = (kind, range) => kind === 'barracks' ? 155 : range;
  return function choose(slots, towers, kind, range, wave) {
    const active = gatesForWave(wave).map(index => ({points: ground[index], flying: false, weight: 1}));
    if (hitsAir(kind) && air.length && airThreat(wave)) active.push({points: air, flying: true, weight: 1.5});
    const samples = active.flatMap(({points, flying, weight}) => points.map(point => {
      const coverage = towers.filter(tower => (!flying || hitsAir(tower.kind)) &&
        distance(tower, point) < reach(tower.kind, tower.range)).length;
      return {point, priority: weight / (points.length * (1 + coverage) ** 2)};
    }));
    let best, highest = -1;
    for (const slot of slots) {
      const score = samples.reduce((sum, {point, priority}) =>
        sum + (distance(slot, point) < reach(kind, range) ? priority : 0), 0);
      if (score > highest) { best = slot; highest = score; }
    }
    return best;
  };
}

function simulate(level, name, seed, character) {
  const math = Object.create(Math);
  let state = seed;
  math.random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2**32;
  };
  const h = createRenderSandbox({countOps:false, sourceOverrides:{'game.js':gameSource}, math, reducedMotion:true, initialStorage:{'td2-developer-mode-v2':'enabled'}});
  const {sandbox, test:t} = h;
  const {balance:b, DenkmalTestHooks:hooks, HeroSaga:saga, DenkmalCampaign20:plan, DenkmalLevels:maps, FlightEnemies:flight} = sandbox;
  b.begin(level,character);
  const g = t.getGame(), {hero,monument} = g, chapter = {firstWave:1,lastWave:20};
  assert.equal(g.wave, chapter.firstWave);
  assert.equal(g.developerRun, true); assert.equal(hero.character,character);
  assert.equal(hooks.getSpeedMultiplier(), 1);
  const startEssence = g.essence, roster = loadouts[name], bosses = new Set(), placements = new Set();
  const slots = maps.levels[level].slots.slice().sort((a,z) => distance(a,monument) - distance(z,monument));
  const map = maps.levels[level];
  let chooseSlot = slots => slots[0];
  if (placement === 'lanes') chooseSlot = lanePlacement(map, monument);
  if (placement === 'active-routes') {
    const airWaves = new Set();
    if (map.airGate) for (let wave = chapter.firstWave; wave <= chapter.lastWave; wave++) {
      const count = 0;
      for (let i = 0; i < count; i++) {
        if (flight.specs[plan.enemyType(level, wave, i)]) {
          airWaves.add(wave);
          break;
        }
      }
    }
    chooseSlot = activeRoutePlacement(map, monument, wave => sandbox.DenkmalGutSchede.gates(wave),
      wave => airWaves.has(wave) || airWaves.has(wave + 1), kind => flight.canHit({kind}, {flying: true}));
  }
  let buildTicks=0;
  let traveled = 0, dodges = 0, abilities = 0, ranked = 0, steps = 0, target;

  function invest() {
    // Mix support and damage early, then invest in the active shared economy.
    const buildLimit = Math.min(g.maxTowers, 3 + Math.floor((g.wave-chapter.firstWave)/2));
    if (g.towers.length < buildLimit) {
      const kind = roster[g.towers.length % roster.length];
      const open = slots.filter(point => !placements.has(point) && !g.towers.some(tower => distance(tower,point)<62));
      const slot = chooseSlot(open,g.towers,kind,b.towerSpecs[kind].range,g.wave);
      if (slot && g.essence >= b.towerSpecs[kind].cost) {
        placements.add(slot);
        t.selectTower(kind);
        b.buildTowerAt(slot);
        return;
      }
    }
    const priority = [...g.towers].sort((a,z) => a.level-z.level || distance(a,monument)-distance(z,monument));
    const upgrade = priority.find(tower => tower.level < 5 && b.tierCost(tower) <= g.essence);
    if (upgrade) { b.upgradeTower(upgrade); return; }
    const specialist = priority.find(tower => tower.level >= 4 &&
      ['damage','speed','range'].some(stat => !tower.upgrades?.[stat]));
    if (specialist && g.essence >= 18) {
      const stat = ['damage','speed','range'].find(key => !specialist.upgrades?.[key]);
      if (b.upgradeTowerStat(specialist,stat)) ranked++;
    }
  }

  for (; steps < 60 * 1500; steps++) {
    const playing = hooks.getState();
    if (['gameover','levelcomplete'].includes(playing)) break;
    if (playing === 'story') { saga.continueStory(); continue; }
    if (playing === 'perk') {
      const perks = b.offeredPerks();
      assert.equal(perks.length,3,'all three offered perks rendered');
      const names = [monument.hp < monument.maxHp * .75 ? 'Steinmetzsegen' : 'Runenmeister',
        'Kraft des Stabes','Eiserner Eid','Festungsplan','Runenmeister','Marschtritt','Steinmetzsegen'];
      const choice = names.map(title => perks.find(perk => perk.name === title)).find(Boolean) || perks[0];
      choice.select();
      continue;
    }
    assert.equal(playing,'playing');
    if(g.intermission>0){if(++buildTicks>=180){t.launchWave();buildTicks=0;}}else buildTicks=0;
    if (steps % 12 === 0) {
      invest();
      target = choosePosition(hero,monument,g.enemies,b.canWalk);
      const near = g.enemies.filter(enemy => distance(enemy,hero) < 225).length;
      if (hero.soul >= 100 && near >= 3 && saga.unleash()) abilities++;
      for (const e of g.enemies) if (e.phase) bosses.add(g.wave - chapter.firstWave + 1);
    }
    const dx = target ? target.x - hero.x : 0, dy = target ? target.y - hero.y : 0;
    const d = Math.hypot(dx,dy);
    b.move(d < 15 ? 0 : dx/d*100, d < 15 ? 0 : dy/d*100);
    if (steps % 12 === 1 && d > 65 && hero.dodgeCd <= 0 && g.enemies.some(e =>
      !e.flying && !e.focusMonument && distance(e,hero) < (e.attackRange || e.r + hero.r) + 26)) {
      b.dodge();
      dodges++;
    }
    const before = {x:hero.x,y:hero.y};
    t.update(step);
    traveled += distance(hero,before);
  }
  assert.ok(['gameover','levelcomplete'].includes(hooks.getState()), 'scenario ends within 25 in-game minutes');
  assert.ok(traveled > 100, 'hero moved via joystick input');
  assert.ok(Number.isFinite(hero.hp) && Number.isFinite(monument.hp) && g.essence >= 0);
  return {level,character,seed,loadout:name,startEssence,wave:g.wave-chapter.firstWave+1,result:hooks.getState(),
    kills:g.kills,heroHp:Math.round(hero.hp),monumentHp:Math.round(monument.hp),traveled:Math.round(traveled),
    dodges,abilities,ranked,bosses:[...bosses],spent:g.towers.reduce((sum,tower)=>sum+tower.spent,0),
    towers:g.towers.map(tower=>({kind:tower.kind,level:tower.level,x:tower.x,y:tower.y}))};
}

const results = [];
for (const level of levels) for (const seed of seeds) for (const name of scenarios) for (const character of ['marcel','kim']) {
  try {
    const result = simulate(level,name,seed,character);
    results.push(result);
    console.error(`Kapitel ${level}, Seed ${seed}, ${name}, ${character} · Welle ${result.wave} · ${result.result}`);
  } catch (error) {
    if (!ref) throw error;
    results.push({level,seed,loadout:name,error:error.message});
    console.error(`Kapitel ${level}, Seed ${seed}, ${name}, ${character} · ${error.message}`);
  }
}
const output = {ref:ref ?? 'working tree', placement, policy:'scripted regular joystick input, dodge and soul call; authored chapter starts, fresh inventory, earned essence and normal perk offers; map access only initialized in a VM', results};
if (process.env.TD2_BALANCE_OUT) fs.writeFileSync(process.env.TD2_BALANCE_OUT,JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify({scenarios:results.length,completions:results.filter(x=>x.result==='levelcomplete').length,
  finalWave:results.filter(x=>x.wave===20).length, errors:results.filter(x=>x.error).length, maxWaveByLevel:Object.fromEntries(levels.map(level=>[level,Math.max(0,...results.filter(x=>x.level===level&&!x.error).map(x=>x.wave))]))}));
