'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const game=fs.readFileSync(path.join(root,'dist/game.js'),'utf8');
const html=fs.readFileSync(path.join(root,'dist/index.html'),'utf8');
const journey=fs.readFileSync(path.join(root,'dist/journey.js'),'utf8');
const css=fs.readFileSync(path.join(root,'dist/portrait-patch.css'),'utf8');
const readme=fs.readFileSync(path.join(root,'README.md'),'utf8');
assert.ok(html.includes('content="v1.09"'),'v1.09 metadata');
assert.match(html,/game\.js\?v=hemer-4/,'cache key');
// Spawn telegraphy: total, ground/air, gates
assert.match(game,/GEGNER · \$\{total-air\} BODEN/,'telegraphy ground/air');
assert.match(game,/ZULÄUFE/,'telegraphy gates');
// Tower roles + special + upgrade before/after
assert.match(game,/Spezial: \$\{special\}/,'tower special shown');
assert.match(game,/function towerUpgradePreview/,'upgrade preview helper');
assert.match(game,/Schaden \$\{preview\.before\.damage\} → \$\{preview\.after\.damage\}/,'tier before/after');
assert.match(game,/statPreview\('damage'/,'stat before/after');
// Locked chapter condition on cards
assert.match(journey,/Freischaltung: zuerst/,'unlock condition on card');
// Speed persistent, saves untouched (preference only, old saves valid)
assert.match(game,/savePreference\('speed',speedMultiplier\)/,'speed persisted');
assert.match(game,/\(!\('speed' in p\)/,'old preferences without speed stay valid');
// Portrait rests
assert.match(css,/v1\.09 portrait/,'portrait v1.09 block');
assert.match(readme,/v1\.09 \(Alpha-Test\)/,'README v1.09');
// Balance simulation: essence before boss wave 10 under 100, no starvation
const {simulate}=require('../tools/simulate-v109-essence.cjs');
const rows=simulate();
assert.ok(rows[9].essenceBeforeWave<100,'essence before boss <100: '+rows[9].essenceBeforeWave);
assert.ok(rows.every(r=>r.essenceBeforeWave>=0),'no essence starvation');
assert.ok(!rows[4].comp.archer&&!rows[5].comp.archer,'no archer in chapter I waves 5-6');
console.log('v1.09 transparency/balance passed, essence before boss',rows[9].essenceBeforeWave);
