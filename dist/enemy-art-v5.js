/* Campaign enemy art. Three Kirchende actors use local pose sheets.
 * Shadowwing and gargoyle use the local directional and walk paths.
 * Stormwing has its own blue sprite so it cannot be confused with either.
 * The old single-extension CDN URLs returned 404 for all 15 actions.
 * Other V5 strips load lazily. Cold art falls through to the local renderer. */
(()=>{'use strict';
const CDN='https://res.cloudinary.com/xs5rd7mt/image/upload',CELL=160,RETRY_MS=5000,IN_FLIGHT_MAX=3;
const STRIPS={
 runner:{
  idle:['v1795726915/td2-gegner-v5-runner-idle-6f.webp',6],
  walk:['v1795726914/td2-gegner-v5-runner-walk-6f.webp',6],
  attack:['v1795726906/td2-gegner-v5-runner-attack-6f.webp',6],
  hit:['v1795726935/td2-gegner-v5-runner-hit-4f.webp',4],
  death:['v1795726904/td2-gegner-v5-runner-death-8f.webp',8]},
 archer:{
  idle:['v1795726938/td2-gegner-v5-archer-idle-6f.webp',6],
  walk:['v1795726938/td2-gegner-v5-archer-walk-6f.webp',6],
  attack:['v1795726934/td2-gegner-v5-archer-attack-6f.webp',6],
  hit:['v1795726932/td2-gegner-v5-archer-hit-4f.webp',4],
  death:['v1795726941/td2-gegner-v5-archer-death-8f.webp',8]},
 wraith:{
  idle:['v1795726925/td2-gegner-v5-wraith-idle-6f.webp',6],
  walk:['v1795726940/td2-gegner-v5-wraith-walk-6f.webp',6],
  attack:['v1795726895/td2-gegner-v5-wraith-attack-6f.webp',6],
  hit:['v1795726938/td2-gegner-v5-wraith-hit-4f.webp',4],
  death:['v1795726927/td2-gegner-v5-wraith-death-8f.webp',8]},
 brute:{
  idle:['v1795726928/td2-gegner-v5-brute-idle-6f.webp',6],
  walk:['v1795726921/td2-gegner-v5-brute-walk-6f.webp',6],
  attack:['v1795726920/td2-gegner-v5-brute-attack-6f.webp',6],
  hit:['v1795726899/td2-gegner-v5-brute-hit-4f.webp',4],
  death:['v1795726920/td2-gegner-v5-brute-death-8f.webp',8]},
 guardian:{
  idle:['v1795726893/td2-gegner-v5-guardian-idle-6f.webp',6],
  walk:['v1795726928/td2-gegner-v5-guardian-walk-6f.webp',6],
  attack:['v1795726933/td2-gegner-v5-guardian-attack-6f.webp',6],
  hit:['v1795726894/td2-gegner-v5-guardian-hit-4f.webp',4],
  death:['v1795726923/td2-gegner-v5-guardian-death-8f.webp',8]},
 sapper:{
  idle:['v1795726910/td2-gegner-v5-sapper-idle-6f.webp',6],
  walk:['v1795726929/td2-gegner-v5-sapper-walk-6f.webp',6],
  attack:['v1795726911/td2-gegner-v5-sapper-attack-6f.webp',6],
  hit:['v1795726900/td2-gegner-v5-sapper-hit-4f.webp',4],
  death:['v1795726918/td2-gegner-v5-sapper-death-8f.webp',8]},
 boss:{
  idle:['v1795726934/td2-boss-v5-hauptmann-idle-6f.webp',6],
  walk:['f_webp/q_auto/v1795726918/td2-boss-v5-hauptmann-move-6f.webp',6],
  attack:['v1795726934/td2-boss-v5-hauptmann-attack-a-6f.webp',6],
  attackB:['v1795726931/td2-boss-v5-hauptmann-attack-b-6f.webp',6],
  special:['v1795726916/td2-boss-v5-hauptmann-special-6f.webp',6],
  hit:['f_webp/q_auto/v1795726925/td2-boss-v5-hauptmann-hit-6f.webp',6],
  death:['v1795726939/td2-boss-v5-hauptmann-death-6f.webp',6]},
 rootrunner:{
  idle:['v1796674908/td2-gegner-v5-rootrunner-idle-6f.webp',6],
  walk:['v1796674910/td2-gegner-v5-rootrunner-walk-6f.webp',6],
  attack:['v1796674913/td2-gegner-v5-rootrunner-attack-6f.webp',6],
  hit:['v1796674915/td2-gegner-v5-rootrunner-hit-4f.webp',4],
  death:['v1796674918/td2-gegner-v5-rootrunner-death-8f.webp',8]},
};
// Four 160 px rows per Kirchende actor, pivot X measured at the feet for each pose.
// Keep extended staves and magic trails outside the body without shrinking it.
const POSES={
 stoneguard:{url:'assets/enemies/stoneguard-poses-v5.webp?v=20261211',width:160,x:[80,80,76,80]},
 mistcaller:{url:'assets/enemies/mistcaller-poses-v5.webp?v=20261211',width:384,x:[190,242,134,124]},
 uprooted:{url:'assets/enemies/uprooted-poses-v5.webp?v=20261211',width:384,x:[185,186,128,192]},
 stormwing:{url:'assets/elemental/stormwing-style2.webp?v=style2a1',single:true}
};
function drawPose(ctx,e,pose,size,clock,reduced,options){
 const assets=globalThis.DenkmalAssets;
 if(!assets?.status||!assets.retain||!assets.ready)return false;
 if(assets.status(pose.url)==='unrequested')assets.retain('level:'+options.level,[pose.url]);
 const img=assets.ready(pose.url);
 if(pose.single){
  if(img?.naturalWidth!==512||img.naturalHeight!==512)return false;
  const side=size*136/CELL;
  ctx.drawImage(img,-side/2,-side*.92,side,side);
  return true;
 }
 if(!img||img.naturalWidth!==pose.width||img.naturalHeight!==4*CELL)return false;
 const moving=Math.hypot(e.velX||0,e.velY||0)>.5;
 const row=options.deathProgress!=null?3:e.hit>0?0:e.attackAnim>0?2:moving?1:0;
 // Hit flash, recoil, attack and death transforms come from the shared draw path.
 const step=clock*(e.type==='uprooted'?4:6)+variant(e);
 const lift=row===1&&!reduced?Math.abs(Math.sin(step))*(e.type==='mistcaller'?5:2):0;
 const scale=size/CELL;
 ctx.drawImage(img,0,row*CELL,pose.width,CELL,-pose.x[row]*scale,-(148+lift)*scale,pose.width*scale,size);
 return true;
}
/* rootrunner: runner V5 art with an earthy root tint instead of new art. */
const ROOT_FILTER='hue-rotate(55deg) saturate(1.25) brightness(.92)';
/* Boss "Der Belagerer": Hauptmann in 4 color variants across the levels. */
const BOSS_VARIANTS=['','hue-rotate(115deg) saturate(1.05)','hue-rotate(215deg) saturate(1.05)','hue-rotate(300deg) saturate(1.1) brightness(1.05)'];
const LEVEL_VARIANT={1:0,2:1,3:2,4:3,5:2,6:1};
/* Identical silhouettes to the legacy renderer: same heights, same 1.2 scale. */
const heights={wraith:62,runner:54,brute:80,archer:62,guardian:80,sapper:64,
 rootrunner:60,stoneguard:86,mistcaller:72,boss:116,uprooted:140,
 shadowwing:86,gargoyle:100,stormwing:94};
const VISUAL_SCALE=1.2;
const cache=new Map();let loading=0;const queue=[];
function warm(url){
 if(typeof Image==='undefined')return null;
 let entry=cache.get(url);
 if(entry){
  if(entry.failed&&Date.now()>=entry.retryAt){cache.delete(url);entry=null;}
  else return entry;
 }
 if(!entry){
  entry={img:new Image(),failed:false,retryAt:0,started:false};entry.img.crossOrigin='anonymous';cache.set(url,entry);
  entry.loaded=new Promise(resolve=>{entry.finish=resolve;});
  queue.push(url);pump();
 }
 return entry;
}
function pump(){
 while(loading<IN_FLIGHT_MAX&&queue.length){
  const url=queue.shift(),entry=cache.get(url);
  if(!entry||entry.started)continue;
  entry.started=true;loading++;
  entry.img.decoding='async';
  entry.img.onload=()=>{
   loading--;pump();
   Promise.resolve(entry.img.decode?.()).then(()=>{entry.decoded=true;entry.finish(true);},()=>entry.finish(false));
  };
  entry.img.onerror=()=>{entry.finish(false);entry.failed=true;entry.retryAt=Date.now()+RETRY_MS;loading--;pump();};
  entry.img.src=CDN+'/'+url;
 }
}
function ready(url){const entry=warm(url);return entry&&!entry.failed&&entry.img.complete&&entry.img.naturalWidth>0?entry.img:null;}
/* Strip baking for color variants and live canvas filters (frost tint etc.),
 * same LRU discipline as the legacy module. */
const bakeCache=new Map(),BAKE_CAP=24;
function bake(img,frames,filter){
 if(typeof document==='undefined'||!document.createElement)return null;
 const key=img.src+'|'+filter;
 if(bakeCache.has(key))return bakeCache.get(key);
 try{
  const c=document.createElement('canvas');c.width=CELL*frames;c.height=CELL;
  const g=c.getContext('2d');g.filter=filter;g.drawImage(img,0,0);g.filter='none';
  if(bakeCache.size>=BAKE_CAP){const oldest=bakeCache.keys().next().value;bakeCache.delete(oldest);}
  bakeCache.set(key,c);return c;
 }catch{return null;}
}
const clamp=(v,min,max)=>Math.max(min,Math.min(1,v));
function variant(e){return Math.abs(Math.floor(Number(e.visualVariant)||0));}
function stripFor(e,options){
 const type=STRIPS[e.type]?e.type:(e.type==='rootrunner'?'runner':e.type);
 const set=STRIPS[type];
 if(!set)return null;
 if(options.deathProgress!=null)return set.death;
 if(e.hit>0)return set.hit;
 if(e.attackAnim>0){
  if(type==='boss')return (e.phase>=3)?set.special:(e.phase>=2)?set.attackB:set.attack;
  return set.attack;
 }
 const moving=Math.hypot(e.velX||0,e.velY||0)>.5;
 return moving?set.walk:set.idle;
}
function filterFor(e,options){
 if(e.type==='rootrunner'&&!STRIPS.rootrunner)return ROOT_FILTER;
 if(e.type==='boss')return BOSS_VARIANTS[LEVEL_VARIANT[options.level]??0]||'';
 return '';
}
function draw(ctx,e,face=1,time=0,options={}){
 if(!e)return false;
 const type=e.type;
 if(!STRIPS[type]&&!POSES[type])return false;
 const reduced=!!options.reduced;
 const clock=Number.isFinite(time)?Math.max(0,time):0;
 const attack=clamp(options.attack||0,0,1),hit=clamp(options.hitKick||0,0,1);
 const size=(heights[type]||62)*VISUAL_SCALE*CELL/136;
 const airborne=globalThis.DenkmalEnemyAnimations?.flightHeight?.(e,clock,reduced,options.deathProgress)??(e.flying?12+(e.r||13)*.35:0);
 const pose=POSES[type];
 // Feature detection for canvas methods (test compatibility)
 const hasSave=typeof ctx.save==='function';
 const hasRestore=typeof ctx.restore==='function';
 const hasTranslate=typeof ctx.translate==='function';
 const hasScale=typeof ctx.scale==='function';
 if(hasSave)ctx.save();try{
  if(hasTranslate)ctx.translate(e.x,e.y-airborne);
  if(!reduced&&attack>0&&options.deathProgress==null&&hasTranslate)ctx.translate((face<0?-1:1)*6*attack,0);
  if(!reduced&&hit>0&&options.deathProgress==null&&hasTranslate)ctx.translate((face<0?1:-1)*Math.min(5,hit*5),0);
  if(options.deathProgress!=null){
   const death=clamp(options.deathProgress,0,1);
   if(!options.alphaApplied)ctx.globalAlpha=(ctx.globalAlpha==null?1:ctx.globalAlpha)*(1-death);
   // The pose and strip artists already drew the fall. Only the single
   // Stormwing sprite needs a separate collapse.
   if(!reduced&&death>0&&pose?.single&&hasScale)ctx.scale(1,1-death*.72);
  }else if(!reduced&&attack>0&&hasScale)ctx.scale(1+attack*.07,1-attack*.025);
  if(hasScale)ctx.scale(face<0?-1:1,1);
  if(pose)return drawPose(ctx,e,pose,size,clock,reduced,options);
  const spec=stripFor(e,options);
  const img=spec?ready(spec[0]):null;
  if(img){
   const frames=spec[1];
   if(frames===1){ctx.drawImage(img,-size/2,-size*148/CELL,size,size);return true;}
   let source=img,sx;
  const live=ctx.filter&&ctx.filter!=='none'?ctx.filter:null;
  const own=filterFor(e,options);
  const eff=[own,live].filter(Boolean).join(' ');
  if(eff){
   const strip=bake(img,frames,eff);
   if(strip){source=strip;ctx.filter='none';}
  }
  let frame=0;
  const moving=Math.hypot(e.velX||0,e.velY||0)>.5;
  if(options.deathProgress!=null)frame=Math.min(frames-1,Math.floor(clamp(options.deathProgress,0,1)*frames));
  else if(e.hit>0)frame=Math.min(frames-1,Math.floor(clamp(1-e.hit/.1,0,1)*frames));
  else if(e.attackAnim>0)frame=Math.min(frames-1,Math.floor(clamp(1-e.attackAnim/.22,0,1)*frames));
  else if(reduced||(!e.flying&&!moving))frame=variant(e)%frames;
  else frame=(Math.floor(clock*6)+variant(e))%frames;
  sx=frame*CELL;
  ctx.drawImage(source,sx,0,CELL,CELL,-size/2,-size*148/CELL,size,size);
  return true;
  }
  return false;
 }finally{if(hasRestore)ctx.restore();}
}
function preload(types){
 const strips=[];
 for(const type of types){
  for(const [url] of Object.values(STRIPS[type]||{}))strips.push(warm(url).loaded);
 }
 return Promise.all(strips);
}
function decoded(type){
 return Object.values(STRIPS[type]).every(([url])=>cache.get(url)?.decoded);
}
function poseUrls(types){return types.map(type=>POSES[type]?.url).filter(Boolean);}
globalThis.DenkmalEnemyArtV5={draw,preload,decoded,poseUrls,stats:()=>({images:cache.size,bakes:bakeCache.size})};
})();
