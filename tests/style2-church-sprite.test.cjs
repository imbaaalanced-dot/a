'use strict';
// Photo-derived Ender Dorfkirche sprite: actual WebP bytes, loading, fallback, anchors.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('dist/church-art.js','utf8');
const html=fs.readFileSync('dist/index.html','utf8');
const png=fs.readFileSync('dist/assets/church-ende-reference-20261114.webp');
assert.equal(png.subarray(0,4).toString('ascii'),'RIFF');
assert.equal(png.subarray(8,12).toString('ascii'),'WEBP');
assert.match(html,/church-art\.js\?v=dorfkirche-overhaul-1/);
let canvases=0,draws=[],save=0,loadUrls=[];
const grad=()=>({addColorStop(){}});
const ctx=new Proxy({
  drawImage(...args){draws.push(args);},
  createLinearGradient:grad,createRadialGradient:grad,
  save(){save++;},restore(){save--;}
},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>(o[k]=v,true)});
const document={createElement(tag){
  assert.equal(tag,'canvas');canvases++;
  return {width:0,height:0,getContext:()=>ctx};
}};
let imageInstance=null,graveImage=null;
class ImageMock {
  constructor(){this.naturalWidth=960;this.naturalHeight=640;if(!imageInstance)imageInstance=this;}
  set src(url){
    loadUrls.push(url);
    if(url.includes('graves-style2')){this.naturalWidth=1024;this.naturalHeight=1024;graveImage=this;}
    this.onload?.();
  }
}
const box={Math,document,Image:ImageMock};
vm.createContext(box);vm.runInContext(src,box);
const art=box.DenkmalChurch,center={x:1536,y:1536};
assert.deepEqual(loadUrls,[],'no level 4 scenery on menu startup');
art.requestChurch();
art.requestChurch();
assert.ok(art.churchSpriteReady&&!art.churchSpriteFailed);
assert.equal(loadUrls[0],'assets/church-ende-reference-20261114.webp?v=1');
assert.equal(loadUrls.length,1,'opaque lion placeholder is never requested');
assert.equal(art.lionSpriteReady,false,'unapproved placeholder cannot become live art');
assert.doesNotMatch(src,/sprite\.src\s*=\s*['"]assets\/lion-ende-style2\.webp/,'no placeholder loader');
art.drawBackdrop(ctx,center);
assert.equal(loadUrls[1],'assets/level4/graves-style2-20261114.png?v=1');
assert.ok(art.graveAtlasReady&&!art.graveAtlasFailed,'four-grave atlas decodes at its audited dimensions');
const first=draws.find(a=>a[0]===imageInstance);
assert.ok(first,'the generated church WebP must be drawn, not only loaded');
assert.deepEqual(first.slice(1),[-520,-847,760,507]);
assert.ok(Math.abs(first[3]/first[4]-960/640)<0.01,'preserve the source aspect ratio');
const graveDraws=draws.filter(a=>a[0]===graveImage&&a.length===9);
assert.equal(graveDraws.length,8,'all authored grave positions use atlas sprites');
for(const [i,draw] of graveDraws.entries()){
  const foot=[499,500,441,438][i%4];
  assert.ok(Math.abs(draw[6]+draw[8]*foot/512-5)<1,'visible stone base touches the shadow');
}
assert.deepEqual(graveDraws.slice(0,4).map(a=>a.slice(1,5)),[[0,0,512,512],[512,0,512,512],[0,512,512,512],[512,512,512,512]],'the four grave variants use stable atlas cells');
assert.equal(canvases,0,'loaded asset should bypass procedural church rasterization');
for(let i=0;i<70;i++)art.drawBackdrop(ctx,center);
assert.equal(canvases,0,'no new architecture canvases per frame');
assert.equal(loadUrls.length,2,'no duplicate requests when drawing after preload');
const monument={...center,hp:500,maxHp:500};
art.drawLion(ctx,monument);
const lionPaint=draws.find(a=>a[1]===center.x-106&&a[2]===center.y-239&&a[3]===212&&a[4]===250);
assert.ok(lionPaint,'lion fallback uses the revised visual scale at the original monument contact point');
assert.equal(canvases,1,'the transparent lion illustration is rasterized once');
for(let i=0;i<70;i++)art.drawLion(ctx,monument);
assert.equal(canvases,1,'cached lion bitmap is reused without per-frame allocations');
assert.equal(save,0,'canvas transforms restored');
const fb={Math,document};
vm.createContext(fb);vm.runInContext(src,fb);
draws=[];
fb.DenkmalChurch.drawBackdrop(ctx,center);
assert.ok(canvases===2,'procedural church fallback remains when Image is absent');
assert.ok(draws.some(a=>a[1]===-500&&a[2]===-810&&a[4]===640),'fallback top clears HUD at the same ground anchor');
console.log('Level 4 church generated WebP, loading, alignment and fallback verified.');
