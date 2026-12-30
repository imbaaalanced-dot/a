'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8');
const exists=f=>fs.existsSync(path.join(__dirname,'../dist',f));
const gallery=require('../dist/level-gallery.js');
assert.ok(exists('assets/menu/level-gallery/ruhr-ardey-map.webp'),'local Ruhr basemap is shipped');
const css=read('visual-polish.css');
const game=read('game.js');
assert.match(css,/\.world-map[^{}]*\{[^}]*ruhr-ardey-map\.webp/);
assert.match(read('index.html'),/visual-polish\.css\?v=/);
assert.equal(gallery.visibleLevel(8,false).image,undefined,'locked chapter must not fetch its preview');
assert.deepEqual(gallery.worldMapLandmarks.slice(3).map(x=>x[0]),[4,5,6,7,8,9,11,13,14]);
assert.doesNotMatch(read('level-gallery.js'),/🔒/);
const perks=['shield','rune','staff','masonry','fortress','boots'];
for(const id of perks){
  assert.match(game,new RegExp("icon:'"+id+"'"));
  assert.ok(exists('assets/ui/perks/'+id+'.svg'),'missing '+id+' perk icon');
}
assert.match(css,/#perkScreen \.perk-icon\s*\{/);
assert.match(read('style2-maps.js'),/if\(level===1\)roadShoulder\(g,path\)/);
assert.match(game,/TD2TowerArt\?\.drawContact\?\.\(ctx,t\.kind,t\.x,t\.y,t\.level\)/);
assert.match(read('canonical-hero-art-v5.js'),/marcel-guardian-v7-edge-clean\.webp/);
assert.ok(exists('assets/menu/v5-avatars/marcel-guardian-v7.webp'),'original must remain available');
assert.match(css,/@media \(max-width:700px\) and \(orientation:portrait\)/);
console.log('TD2 visual polish asset and integration contracts passed');
