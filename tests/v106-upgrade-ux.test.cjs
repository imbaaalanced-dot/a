/* Denkmal TD2 v1.06 "Upgrade-UX" regressions.
   Run: node tests/v106-upgrade-ux.test.cjs
   Covers the five P0 points from the 26./27.12. campaign sessions:
   1. build/upgrade while paused, 2. no auto wave start after level-up,
   3. manual campaign build phase (endless keeps its countdown),
   4. tower tap during a wave opens the panel without auto-walk,
   5. panel heading names tower + level. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../dist');
const gameSource=fs.readFileSync(path.join(root,'game.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const touchContext=fs.readFileSync(path.join(root,'touch-context-hud.js'),'utf8');
assert.ok(html.includes('<meta name="application-version" content="v1.06"'),'v1.06 metadata');
assert.match(html,/id="pauseBuildBtn"/,'pause screen offers build/upgrade mode');
// The exact game.js cache key is audited centrally by cache-busting.test.cjs.
assert.match(html,/game\.js\?v=[a-z0-9-]+/,'game.js has a cache key');
// 1. Pause build mode wiring.
assert.match(gameSource,/function buildActionsAllowed\(\)\{return state==='playing'\|\|\(state==='paused'&&pauseBuildMode\);\}/,'build actions allowed while paused');
assert.match(gameSource,/function enterPauseBuild\(\)/,'pause build entry exists');
assert.match(gameSource,/\$\('pauseBuildBtn'\)\.onclick=enterPauseBuild/,'pause build button wired');
// 3. Manual campaign build phase, endless unchanged.
assert.match(gameSource,/function manualBuildPhase\(\)\{return !!game&&game\.mode==='campaign';\}/,'campaign build phase is manual on every wave');
// 4. Tower tap during a wave: panel in place, hero walk is explicit only.
assert.match(gameSource,/if\(tower\)\{if\(pauseBuildMode\|\|game\.intermission<=0\|\|dist\(game\.hero,tower\)<=92\)openTouchTowerContext\(tower\);else startAutoWalk/,'wave tap opens panel, build phase keeps auto-walk');
assert.match(gameSource,/label:'HELD HERHOLEN'/,'explicit hero recall entry in the panel');
// 5. Panel heading with tower name + level.
assert.match(gameSource,/function towerPanelHeading\(tower\)\{return `\$\{towerSpecs\[tower\.kind\]\.name\} · STUFE \$\{towerLevelLabel\(tower\)\}`;\}/,'panel heading names tower and level');
assert.match(touchContext,/layout\?\.heading\|\|'TURM VERWALTEN'/,'touch panel renders the heading');

const original=fs.readFileSync(path.join(__dirname,'game.test.cjs'),'utf8');
const cut=original.indexOf("if(process.env.TEST_MOBILE==='1'){");
assert.ok(cut>0,'game VM bootstrap available');
let setup=original.slice(0,cut);
const hook="vm.runInContext(fs.readFileSync(path.join(root,'levels.js'),'utf8'),sandbox);";
assert.ok(setup.includes(hook),'planner loads before levels');
setup=setup.replace(hook,"vm.runInContext(fs.readFileSync(path.join(root,'campaign-20-wave-plan.js'),'utf8'),sandbox);"+hook);
setup=setup.replace('vm.runInContext(source,sandbox);',"source=source.replace('get state(){return state}', 'get state(){return state},set state(v){state=v}');vm.runInContext(source,sandbox);");
const checks=String.raw`
const T=sandbox.test, hooks=sandbox.DenkmalTestHooks;
assert.ok(hooks.enterPauseBuild&&hooks.buildActionsAllowed&&hooks.towerPanelHeading,'v1.06 hooks exported');

// 3. Later campaign wave: build phase waits for the player.
hooks.resetGame(7,'campaign');T.state='playing';
let g=hooks.getGame();
g.wave=130;g.intermission=6;g.waveSpawned=0;
assert.equal(hooks.manualBuildPhase(),true,'wave 10 build phase is manual');
T.update(10);
assert.equal(g.intermission,6,'no countdown forcing the boss wave start');
assert.equal(g.waveSpawned,0,'nothing spawns before the player starts');
hooks.launchWave();T.update(.6);
assert.ok(g.waveSpawned>=1,'manual start still launches the wave');

// 3b. Endless keeps its finite countdown (AFK runs keep flowing).
hooks.resetGame(7,'endless');T.state='playing';g=hooks.getGame();
g.intermission=5;
assert.equal(hooks.manualBuildPhase(),false,'endless is not manual');
T.update(2);
assert.equal(g.intermission,3,'endless build pause still counts down');

// 2. Level-up/perk choice lands in a manual build phase, no auto-start.
hooks.resetGame(7,'campaign');T.state='playing';g=hooks.getGame();
g.heroProgress.xp=8; // exactly the level 1 -> 2 cost
hooks.endWave();
assert.equal(hooks.getState(),'perk','level-up offers a perk choice');
hooks.selectPerk(hooks.getPerks()[0]);
assert.equal(hooks.getState(),'playing','perk choice returns to play');
assert.ok(g.intermission>0,'build phase after the perk choice');
const intermissionAfterPerk=g.intermission;
T.update(10);
assert.equal(g.intermission,intermissionAfterPerk,'wave does not auto-start after level-up');
assert.equal(g.waveSpawned,0,'no spawns until the player starts the wave');

// 1. Pause stops combat, not building/upgrading.
hooks.resetGame(7,'campaign');T.state='playing';g=hooks.getGame();
g.essence=500;
const slot=sandbox.DenkmalLevels.levels[7].slots.find(s=>hooks.placementError(s)==='');
assert.ok(slot,'a legal build pad exists');
hooks.buildTowerAt(slot);
assert.equal(g.towers.length,1,'tower built before pausing');
const tower=g.towers[0], essenceBefore=g.essence;
hooks.pauseGame();
assert.equal(hooks.getState(),'paused','pause active');
assert.equal(hooks.buildActionsAllowed(),false,'plain pause screen still blocks actions');
assert.equal(hooks.enterPauseBuild(),true,'pause build mode entered');
assert.equal(hooks.getPauseBuildMode(),true,'pause build flag set');
assert.equal(hooks.buildActionsAllowed(),true,'build actions allowed in pause');
hooks.upgradeTower(tower);
assert.equal(tower.level,2,'upgrade executed while paused');
assert.ok(g.essence<essenceBefore,'essence spent while paused');
const slot2=sandbox.DenkmalLevels.levels[7].slots.find(s=>s!==slot&&hooks.placementError(s)==='');
assert.ok(slot2,'a second legal build pad exists');
hooks.buildTowerAt(slot2);
assert.equal(g.towers.length,2,'tower built while paused');
hooks.resumeGame();
assert.equal(hooks.getState(),'playing','resume returns to play');
assert.equal(hooks.getPauseBuildMode(),false,'pause build flag cleared on resume');

// 5. Panel heading identifies the exact tower and level.
assert.match(hooks.towerPanelHeading(tower),/· STUFE II$/,'heading shows name and roman level');
console.log('TD2 v1.06 upgrade-UX checks passed');
`;
vm.runInNewContext(setup+checks,{require,process,console,__dirname,setTimeout,clearTimeout},{filename:'v106-upgrade-ux.test.cjs',timeout:20000});
