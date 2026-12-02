'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const root=path.join(__dirname,'..','dist');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html');
assert.match(html,/<script src="tower-art-v5\.js\?v=[^"]+"><\/script>[\s\S]*?<script src="game\.js\?/,'main entry point must load new canonical art before the game');
assert.match(html,/style2-user-towers-v4\.js/,'legacy projectile family remains available');
assert.match(read('game.js'),/TD2TowerArt\?\.drawTower\(ctx,t\.kind,t\.x,t\.y,t\.level\)/);
const kinds=['bow','cannon','mage','rift','barracks'];
const dir=path.join(root,'assets','towers-v5');
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json')));
assert.equal(Object.keys(manifest.assets).length,25);
const draws=[],requests=[];
class Image {
  set src(url){requests.push(url);this.url=url;this.naturalWidth=512;this.naturalHeight=512;this.onload();}
}
const s={Image};
vm.runInNewContext(read('tower-art-v5.js'),s);
const ctx={save(){},restore(){},drawImage(...args){draws.push(args);}};
assert.equal(requests.length,0,'art must load lazily');
for(const kind of kinds)for(let tier=1;tier<=5;tier++){
  const name=kind+'-'+tier+'.webp',url=s.TD2TowerArt.urlFor(kind,tier);
  assert.match(url,new RegExp('^assets/towers-v5/'+kind+'-'+tier+'\\.webp\\?v='));
  const entry=Object.values(manifest.assets).find(a=>a.file===name);
  assert(entry,name+' missing from manifest');
  const bytes=fs.readFileSync(path.join(dir,name));
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),entry.sha256,name);
  assert(s.TD2TowerArt.drawTower(ctx,kind,100,100,tier));
  assert.equal(draws.at(-1)[0].url,url);
  assert.equal(draws.at(-1)[1],44);
  assert.equal(draws.at(-1)[2],113-112*488/512);
}
assert.equal(new Set(requests).size,25);
assert.equal(s.TD2TowerArt.urlFor('mage',99),s.TD2TowerArt.urlFor('mage',5));
assert.equal(s.TD2TowerArt.urlFor('boomerang',1),null);
let stars=0;
const starCtx={save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){stars++;},stroke(){}};
vm.runInNewContext(read('terrain-polish.js'),s);
for(let tier=1;tier<=5;tier++){
  stars=0;s.DenkmalTerrain.drawStars(starCtx,0,0,tier);
  assert.equal(stars,tier,'stars remain separate from the artwork');
}
console.log('PASS: 25 unique verified local sprites, matching draw calls, stable pivot and separate 1–5 stars.');
