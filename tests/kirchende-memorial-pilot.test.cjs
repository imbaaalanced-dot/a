/* Level 3 default overhaul monument, classic plaza, photo legacy, lazy loading and fallback. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
(async()=>{
 const source=fs.readFileSync(path.join(__dirname,'../dist/kirchende-art.js'),'utf8');
 function fakeSize(src){
  if(src.includes('kirchende-monument-style2-v1.webp'))return [436,640];
  if(src.includes('monument-style2-pilot.webp'))return [261,425];
  if(src.includes('kirchende-opferplatte-style2-v1.webp'))return [416,209];
  if(src.includes('opferplatte-style2-pilot.webp'))return [470,248];
  if(src.includes('kirchende-surround-decal-v1.webp'))return [528,448];
  if(src.includes('kirchende-fieldstone-wall-v1.webp'))return [316,137];
  if(src.includes('kirchende-steps-v1.webp'))return [237,114];
  if(src.includes('kirchende-bench-v1.webp'))return [223,145];
  return [512,512];
 }
 const loaded=[],siteRects=[];
 class FakeImage {
  constructor(){this.complete=false;this.naturalWidth=0;this.naturalHeight=0;loaded.push(this);}
  ok(){this.complete=true;[this.naturalWidth,this.naturalHeight]=fakeSize(this.src||'');this.onload();}
  fail(){this.complete=true;this.onerror();}
 }
 const context={Image:FakeImage,location:{search:''},Math,
   setTimeout(){return 1;},clearTimeout(){},
   document:{createElement(tag){assert.equal(tag,'canvas');return {width:0,height:0,getContext(){
     const gradient={addColorStop(){}};
     return new Proxy({createRadialGradient(){return gradient;},createLinearGradient(){return gradient;},fillRect(x,y,w,h){siteRects.push([x,y,w,h]);}},{get(target,k){return k in target?target[k]:()=>{};}});
   }};}}};
 vm.createContext(context);vm.runInContext(source,context);
 const art=context.KirchendeArt;
 assert.equal(loaded.length,0,'pilot does not load before Level 3');
 const loading=art.load();
 const monument=loaded.find(i=>i.src?.includes('kirchende-monument-style2-v1.webp'));
 const plaque=loaded.find(i=>i.src?.includes('kirchende-opferplatte-style2-v1.webp'));
 assert.ok(monument,'overhaul monument WebP requested');
 assert.ok(plaque,'lettered Opferplatte sprite requested');
 assert.ok(!loaded.some(i=>i.src?.includes('opferplatte-style2-pilot.webp')),'unapproved candle-bearing plaque sprite must not be requested');
 assert.ok(!loaded.some(i=>i.src?.includes('monument-photo-v2.webp')),'no double preload of original monument');
 loaded.forEach(i=>i.ok());await loading;
 const draws=[],ctx={fillRect(){},strokeRect(){},globalAlpha:1,drawImage(...args){draws.push(args);},save(){},restore(){},translate(){},scale(){}};
 assert.equal(art.draw(ctx,'monument',100,200,235),true);
 art.drawSite(ctx,{x:100,y:200});
 assert.ok(draws.length>=3,'monument, surround and Opferplatte are drawn as separate sprites');
 assert.ok(!siteRects.some(([x,y,w,h])=>x===-44&&y===69&&w===84&&h===35),
   'blank code slab must not remain in the default overhaul');
 assert.equal(art.ready('plaque'),true,'Opferplatte sprite is active');
 const count=loaded.length;await art.load();assert.equal(loaded.length,count,'loaded images reused');

 const classicImages=[],classicRects=[];
 class ClassicImage extends FakeImage{constructor(){super();classicImages.push(this);}}
 const classic={Image:ClassicImage,location:{search:'?kirchende=classic'},Math,setTimeout(){return 1;},clearTimeout(){},
   document:{createElement(tag){assert.equal(tag,'canvas');return {width:0,height:0,getContext(){
     const gradient={addColorStop(){}};
     return new Proxy({createRadialGradient(){return gradient;},createLinearGradient(){return gradient;},fillRect(x,y,w,h){classicRects.push([x,y,w,h]);}},{get(target,k){return k in target?target[k]:()=>{};}});
   }};}}};
 vm.createContext(classic);vm.runInContext(source,classic);
 const classicLoading=classic.KirchendeArt.load();
 assert.ok(classicImages.some(i=>i.src?.includes('monument-style2-pilot.webp')),'classic keeps the previous Style-2 monument');
 assert.ok(!classicImages.some(i=>i.src?.includes('kirchende-monument-style2-v1.webp')),'classic does not load the overhaul monument');
 assert.ok(!classicImages.some(i=>i.src?.includes('kirchende-opferplatte-style2-v1.webp')),'classic keeps the baked unlettered slab');
 classicImages.forEach(i=>i.ok());await classicLoading;
 const classicDraws=[],classicCtx={fillRect(){},strokeRect(){},globalAlpha:1,drawImage(...args){classicDraws.push(args);},save(){},restore(){},translate(){},scale(){}};
 classic.KirchendeArt.draw(classicCtx,'monument',100,200,235);
 classic.KirchendeArt.drawSite(classicCtx,{x:100,y:200});
 assert.equal(classicDraws.length,2,'classic monument and one cached plaza draw, no duplicate plaque image');
 assert.ok(classicRects.some(([x,y,w,h])=>x===-44&&y===69&&w===84&&h===35),
   'classic slab must stay centered in the baked site');

 const normalImages=[];
 class NormalImage extends FakeImage{constructor(){super();normalImages.push(this);}}
 const normal={Image:NormalImage,location:{search:'?td2KirchendeMemorialLegacy=1'},Math,setTimeout(){return 1;},clearTimeout(){}};
 vm.createContext(normal);vm.runInContext(source,normal);
 const normalLoading=normal.KirchendeArt.load();
 assert.ok(normalImages.some(i=>i.src?.includes('monument-photo-v2.webp')),'explicit legacy toggle selects photographic monument');
 assert.ok(!normalImages.some(i=>i.src?.includes('style2-pilot.webp')),'legacy photo mode never loads pilot art');
 assert.ok(!normalImages.some(i=>i.src?.includes('kirchende-monument-style2-v1.webp')),'legacy photo mode never loads the overhaul monument');
 normalImages.forEach(i=>i.ok());await normalLoading;
 // Missing preview asset: return to the known photographic sprite without blocking the level.
 const failedImages=[];
 class FailureImage{
   complete=false;naturalWidth=0;naturalHeight=0;
   constructor(){failedImages.push(this);}
   ok(){this.complete=true;[this.naturalWidth,this.naturalHeight]=fakeSize(this.src||'');this.onload();}
   fail(){this.complete=true;this.onerror();}
 }
 const fallbackCtx={Image:FailureImage,location:{search:''},Math,setTimeout(){return 1;},clearTimeout(){}};
 vm.createContext(fallbackCtx);vm.runInContext(source,fallbackCtx);
 const recovering=fallbackCtx.KirchendeArt.load();
 const broken=failedImages.find(i=>i.src?.includes('kirchende-monument-style2-v1.webp'));
 assert.ok(broken,'fallback test requests overhaul monument first');
 failedImages.filter(i=>i!==broken).forEach(i=>i.ok());broken.fail();
 await new Promise(resolve=>setImmediate(resolve));
 const pilotFallback=failedImages.find(i=>i.src?.includes('monument-style2-pilot.webp'));
 assert.ok(pilotFallback,'failed overhaul monument requests the previous Style-2 sprite');
 pilotFallback.fail();
 await new Promise(resolve=>setImmediate(resolve));
 const original=failedImages.find(i=>i.src?.includes('monument-photo-v2.webp?v=v400a5photo2'));
 assert.ok(original,'failed Style-2 fallback triggers a single original image request with the correct cache key');
 original.ok();
 await recovering;
 assert.equal(fallbackCtx.KirchendeArt.ready('monument'),true,'original monument keeps Level 3 available');
 await fallbackCtx.KirchendeArt.load();
 assert.equal(failedImages.filter(i=>i.src?.includes('monument-photo-v2.webp')).length,1,'recovery does not re-download the original');
 console.log('Kirchende overhaul loading, Opferplatte, classic plaza, photo legacy and missing-monument fallback passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
