/* Painted enemy movement, cosmetic only. One shared, lazily loaded atlas.
 * Cold/failed art returns false so the previous renderer stays available.
 * Prefer local sets for strips with opaque matte remnants or lost color. */
(()=>{'use strict';
const cell=160,rows=21,url='assets/enemies/walk-style2.webp?v=enemyv3-20261121';
const variants={
 wraith:[12,15,3],runner:[0,13,11],brute:[1,7,9],archer:[2],guardian:[14,3],sapper:[5],
 rootrunner:[11,13],stoneguard:[7,14],mistcaller:[6,16,4],uprooted:[18],
 shadowwing:[8],gargoyle:[17],stormwing:[8,17]
};
const heights={wraith:62,runner:54,brute:80,archer:62,guardian:80,sapper:64,
 rootrunner:60,stoneguard:86,mistcaller:72,boss:116,uprooted:140,
 shadowwing:86,gargoyle:100,stormwing:94};
// Silhouette over texture noise: enemies render ~20 % taller so they stay
// readable at phone zoom levels (>= 32 px on a 1080p-class screen).
const VISUAL_SCALE=1.2;
let entry=null;
const bakeCache=new Map(),BAKE_CAP=24;
// Style 2 has a light gradient across the whole sheet. A four-frame loop
// used to lose ~40 luma points then snap to full brightness. Compensate
// the measured column offsets once per encountered row, never on walk-v1.
const exposure=['','brightness(1.11) contrast(.9)','brightness(1.26) contrast(.79)','brightness(1.46) contrast(.685)'];
function bake(img,row,filter){
 if(typeof document==='undefined'||!document.createElement)return null;
 const key=img.src+'|'+row+'|'+filter;
 if(bakeCache.has(key))return bakeCache.get(key);
 try{
  const c=document.createElement('canvas');c.width=cell*4;c.height=cell;
  const g=c.getContext('2d');
  if(!g||g.canvas!==c||typeof g.filter!=='string')return null;
  for(let col=0;col<4;col++){
   const offset=img.src?.includes('walk-style2.webp')?exposure[col]:'';
   g.filter=[offset,filter].filter(Boolean).join(' ')||'none';
   g.drawImage(img,col*cell,row*cell,cell,cell,col*cell,0,cell,cell);
  }
  g.filter='none';
  if(bakeCache.size>=BAKE_CAP){const oldest=bakeCache.keys().next().value;bakeCache.delete(oldest);}
  bakeCache.set(key,c);return c;
 }catch{return null;}
}
function variant(e){return Math.abs(Math.floor(Number(e.visualVariant)||0));}
function select(e,level=1){
 if(!e)return -1;
 if(e.type==='boss')return ({1:18,2:19,3:18,4:10,5:20,6:19})[level]??18;
 const choices=variants[e.type];return choices?choices[variant(e)%choices.length]:-1;
}
function image(){
 if(typeof Image==='undefined')return null;
 if(globalThis.DenkmalAssets){
  const img=globalThis.DenkmalAssets.ready(url);
  return img&&img.naturalWidth===cell*4&&img.naturalHeight===cell*rows?img:null;
 }
 if(entry?.failed&&Date.now()>=entry.retryAt)entry=null;
 if(!entry){
  const current={img:new Image(),failed:false,retryAt:0};entry=current;
  current.img.decoding='async';current.img.onerror=()=>{current.failed=true;current.retryAt=Date.now()+5000;};
  current.img.src=url;
 }
 const img=entry.img;
 return !entry.failed&&img.complete&&img.naturalWidth===cell*4&&img.naturalHeight===cell*rows?img:null;
}
// During loading or failure use the local fallback chain for matte-affected sets.
const preferLocal=new Set(['runner','archer','brute','guardian','sapper','rootrunner']);
// Follow the campaign planner and the same renderer priorities as draw().
function forLevel(level,mode){
 const planner=globalThis.DenkmalCampaign20;
 const chapter=mode==='campaign'&&planner?.chapter(level);
 const types=new Set();
 if(chapter){
  for(let wave=chapter.firstWave;wave<=chapter.lastWave;wave++){
   const {count}=planner.describe(level,wave);
   for(let i=0;i<count;i++)types.add(planner.enemyType(level,wave,i));
  }
 }else if(level===11&&globalThis.DenkmalBlankenstein){
  const plan=globalThis.DenkmalBlankenstein;
  const {firstWave,lastWave}=globalThis.DenkmalLevels.levels[11];
  for(let wave=firstWave;wave<=lastWave;wave++){
   for(let i=0;i<plan.waveSize(wave);i++)types.add(plan.enemyType(wave,i));
  }
 }else{
  for(const type of ['wraith','runner','guardian','archer','brute','sapper','boss'])types.add(type);
  if(level===3)for(const type of ['rootrunner','stoneguard','mistcaller','uprooted'])types.add(type);
  if(level>=5)for(const type of ['shadowwing','gargoyle','stormwing'])types.add(type);
 }
 if(level===7||level===8)types.delete('boss');
 const remote=[],local=[],poses=[];
 for(const type of types){
  if(preferLocal.has(type)||type==='shadowwing'||type==='gargoyle')local.push(type);
  // The local sets have matching four-way attack, hit and death poses.
  // Keep the old Cloudinary strips available in the opt-in CDN pilot only.
  else if(type==='wraith'||type==='boss')(globalThis.TD2CdnMap?.enabled?remote:local).push(type);
  else poses.push(type);
 }
 return {remote,local,poses};
}
function actionUrls(types,level){
 const urls=new Set();
 for(const type of types){
  for(const skin of variants[type]||[select({type},level)]){
   const file=globalThis.TD2DirectionalAssets?.['enemy-'+String(skin).padStart(2,'0')]?.file;
   if(file)urls.add(file);
  }
 }
 return [...urls];
}
// Hold the same appearance throughout a run even when a CDN response arrives late.
let offlineTypes=new Set();
function useLocal(types){offlineTypes=new Set(types);}
function walkScale(type){return (heights[type]||62)*VISUAL_SCALE/136;}
const cadence={runner:9,rootrunner:8,brute:5,guardian:5,boss:4};
function flightHeight(e,time,reduced,death){
 if(!e.flying)return 0;
 const rise=reduced?0:Math.sin(time*(e.type==='gargoyle'?4:6)+variant(e))*3;
 const drop=death==null||reduced?0:clamp(death*2,0,1);
 return (12+(e.r||13)*.35+rise)*(1-drop);
}
function draw(ctx,e,face=1,time=0,options={}){
 const local=preferLocal.has(e?.type)||offlineTypes.has(e?.type)||
   (!globalThis.TD2CdnMap?.enabled&&(e?.type==='boss'||e?.type==='wraith'));
 if(!local&&globalThis.DenkmalEnemyArtV5?.draw(ctx,e,face,time,options))return true;
 const clock=Number.isFinite(time)?Math.max(0,time):0;
 const reduced=!!options.reduced;
 const airborne=flightHeight(e,clock,reduced,options.deathProgress);
 if(e?.flying)options={...options,airborne};
 if(globalThis.TD2DirectionalActions?.enemy(ctx,e,options))return true;
 // The old action sheet is only useful when a directional action cannot draw.
 if((options.deathProgress!=null||e.hit>0||e.attackAnim>0)&&globalThis.V2Expansion?.enemy(ctx,e,face,options))return true;
 const row=select(e,options.level);if(row<0)return false;
 const img=image();if(!img)return false;
 const moving=Math.hypot(e.velX||0,e.velY||0)>.5;
 // Low quality limits lighting and particles, not the pose sequence.
 const rate=cadence[e.type]||6;
 const frame=reduced||(!e.flying&&!moving)?0:(Math.floor(clock*rate)+variant(e))%4;
 const size=walkScale(e.type)*cell;

 // Feature detection for canvas methods (test compatibility)
 const hasSave=typeof ctx.save==='function';
 const hasRestore=typeof ctx.restore==='function';
 const hasTranslate=typeof ctx.translate==='function';
 const hasScale=typeof ctx.scale==='function';
 if(hasSave)ctx.save();try{
  if(hasTranslate)ctx.translate(e.x,e.y-airborne);
  const attack=clamp(options.attack||0,0,1),hit=clamp(options.hitKick||0,0,1);
  if(!reduced&&attack>0&&hasTranslate)ctx.translate((face<0?-1:1)*6*attack,0);
  if(!reduced&&hit>0&&hasTranslate)ctx.translate((face<0?1:-1)*Math.min(5,hit*5),0);
  if(options.deathProgress!=null){
   const death=clamp(options.deathProgress,0,1);
   if(!options.alphaApplied)ctx.globalAlpha=(ctx.globalAlpha==null?1:ctx.globalAlpha)*(1-death);
   if(!reduced&&death>0&&hasScale)ctx.scale(1,1-death*.78);
  }else if(attack>0&&hasScale)ctx.scale(1+attack*.07,1-attack*.025);
  if(hasScale)ctx.scale(face<0?-1:1,1);
  const liveFilter=ctx.filter&&ctx.filter!=='none'?ctx.filter:null;
  let source=img,sx=frame*cell,sy=row*cell;
  if(liveFilter||img.src?.includes('walk-style2.webp')){
   const strip=bake(img,row,liveFilter);
   if(strip){source=strip;sx=frame*cell;sy=0;ctx.filter='none';}
  }
  ctx.drawImage(source,sx,sy,cell,cell,-size/2,-size*148/cell,size,size);
 }finally{if(hasRestore)ctx.restore();}
 return true;
}
function clamp(value,min,max){return Math.max(min,Math.min(max,value));}
globalThis.DenkmalEnemyAnimations={forLevel,actionUrls,useLocal,draw,select,walkScale,flightHeight,
 release(){bakeCache.clear();offlineTypes.clear();},
 bakeStats:()=>({entries:bakeCache.size})};
})();
