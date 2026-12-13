/* Style 2 levels 1/2: immutable gameplay layouts, cached painting and road readability. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'../dist');
let allocated=0,draws=0,patterns=0,radials=0,shapes=0,treeCalls=0;
const crowns=[],layers=[],pillars=[],joints=[];
let start, courtSlabs=0, ruinSlabs=0, masonryFaces=0;
function checkRoutes(layout){
  assert.ok(layers.includes(14)&&layers.includes(5));
  assert.equal(layers.filter(w=>w===78).length,layout.paths.length);
  assert.ok(layers.lastIndexOf(5)<layers.indexOf(78),'stone rings stay beneath the paving');
  assert.equal(pillars.length,2*layout.gates.length);
  layout.paths.forEach(([a,b],i)=>{
    for(const p of pillars.slice(i*2,i*2+2)){
      assert.equal(Math.abs((p.x-a.x)*(b.x-a.x)+(p.y-a.y)*(b.y-a.y)),0,'pillars flank the first segment');
      assert.ok(layout.slots.every(s=>Math.hypot(s.x-p.x,s.y-p.y)>60));
    }
  });
  assert.ok(joints.length>100&&joints.every(d=>Math.abs(d-16)<1e-6),'visible paving joints');
  layers.length=pillars.length=joints.length=0;
}
const ctx=new Proxy({
  globalAlpha:1,
  drawImage(){draws++;},
  createPattern(){patterns++;return {tile:true};},
  createRadialGradient(){radials++;return {addColorStop(){}};},
  createLinearGradient(){return {addColorStop(){}};},
  fill(){shapes++;if(['#64685c','#575e57','#6d6c5e','#5e645b'].includes(this.fillStyle))courtSlabs++;if(['#555d4e','#626659','#4e594d','#6d6b58'].includes(this.fillStyle))ruinSlabs++;if(this.fillStyle==='#3c4741')masonryFaces++;},
  fillRect(x,y,w,h){if(w===30&&h===32)pillars.push({x:x+15,y:y+9});},
  moveTo(x,y){start={x,y};},
  lineTo(x,y){
    if(['#d2c7a529','#44494442','#a9a18b3d','#3a424023'].includes(this.strokeStyle))
      joints.push(Math.hypot(x-start.x,y-start.y));
  },
  stroke(){shapes++;layers.push(this.lineWidth);}
},{get(o,k){return k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const sandbox={
  Math,document:{createElement(type){assert.equal(type,'canvas');allocated++;return{width:0,height:0,getContext(){return ctx;}};}},
  localStorage:{getItem(){return null;},setItem(){}},
  DenkmalForest:{drawCrown(_ctx,x,y,r){treeCalls++;crowns.push({x,y,r});return true;}}
};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'persisted-state.js'),'utf8'),sandbox);vm.runInContext(fs.readFileSync(path.join(root,'levels.js'),'utf8'),sandbox);
const levels=sandbox.DenkmalLevels,layoutLevel=i=>({...levels.levels[i],center:levels.center});
const original=JSON.stringify([levels.levels[1],levels.levels[2]]);
vm.runInContext(fs.readFileSync(path.join(root,'style2-maps.js'),'utf8'),sandbox);
const maps=sandbox.Style2Maps;
assert.ok(maps&&maps.draw,'new map module must exist');
assert.equal(allocated,0,'terrain art remains lazy until a map is started');
assert.equal(maps.draw(ctx,1,{x:920,y:960},1800,1550,layoutLevel(1)),true);
checkRoutes(layoutLevel(1));
assert.equal(maps.stats().activeLevel,1);
assert.ok(courtSlabs>=400,'intro uses a continuous paved forecourt');
assert.equal(ruinSlabs,0,'intro does not paint maze foundations');
assert.ok(masonryFaces>0,'intro includes masonry bastions');
const introMasonry=masonryFaces;
assert.equal(maps.stats().canvas.width,1536,'half resolution static terrain bounds mobile memory');
assert.equal(maps.stats().canvas.height,1536);
assert.ok(radials>5,'map includes several baked static lights');
assert.ok(patterns>=1,'terrain tiles reused in the scene');
assert.ok(treeCalls>=8,'style 2 maps use cached forest crowns instead of scattered autumn dots');
assert.ok(crowns.every(tree=>levels.levels[1].paths.every(path=>levels.pathDistance(tree,path)>=tree.r+116)),
  'forest crowns stay clear of every authored lane');
assert.ok(shapes>200,'draws physical road pavers and details');
const warmAllocations=allocated,built=maps.stats().builds,warmTrees=treeCalls;
for(let i=0;i<15;i++)maps.draw(ctx,1,{x:900+i,y:970},1200,900,layoutLevel(1));
assert.equal(allocated,warmAllocations,'same map only draws an already painted bitmap');
assert.equal(maps.stats().builds,built);
assert.equal(treeCalls,warmTrees,'forest crowns are baked once into the cached map');
assert.equal(JSON.stringify([levels.levels[1],levels.levels[2]]),original,'gameplay geometry must never mutate');
assert.equal(maps.draw(ctx,2,{x:900,y:900},1800,1550,layoutLevel(2)),true);
assert.equal(maps.stats().builds,built+1,'one lazy scene build on changing level');
checkRoutes(layoutLevel(2));
assert.equal(maps.stats().activeLevel,2);
assert.ok(ruinSlabs>0,'maze includes irregular ruin foundations');
assert.ok(masonryFaces>introMasonry,'maze includes separate ruined masonry');
const warmTwo=allocated;
for(let i=0;i<10;i++)maps.draw(ctx,2,{x:930,y:940},900,900,layoutLevel(2));
assert.equal(allocated,warmTwo,'maze drawing never allocates a canvas per frame');
assert.equal(JSON.stringify([levels.levels[1],levels.levels[2]]),original,'maze keeps original waypoints and pads');
assert.equal(maps.draw(ctx,3,{x:0,y:0},900,900,layoutLevel(1)),false,'style module does not affect historical maps');
assert.equal(maps.draw(ctx,1,{x:900,y:900},1100,1100,layoutLevel(1)),true);
assert.equal(maps.stats().builds,built+2,'switching back recreates one scene, not a second retained large atlas');
assert.ok(draws>=28,'cached scenes are drawn as single source rectangles');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.match(html,/style2-maps\.js\?v=intro-maze-20261213-v097/);
assert.ok(html.indexOf('style2-maps.js')<html.indexOf('game.js?v='),'map renderer loads before game');
const gameplay=fs.readFileSync(path.join(root,'game.js'),'utf8');
assert.match(gameplay,/Style2Maps\?\.draw/);
assert.match(gameplay,/Style2Maps\)continue/,'painted streets replace generic path strokes');
assert.match(gameplay,/v4-style2-maps\//,'new tester unlocks only the dedicated preview');
console.log('Style 2 maps: cached slate ground, forest edge, hedge maze, static lights, intact layout and render integration passed.');

