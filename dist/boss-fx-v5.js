/* v0.94 boss FX: Vergessener Hauptmann (Kriegerdenkmal Westhofen, Level 7).
   Runtime strips from the reserved v5 boss-fx inventory
   (dist/assets/bosse/, atlas contract in bosse-atlas-v5.json): ten 6-frame
   strips, 160x160 cells, ground pivot [80,152]. The module draws only after
   the required strip decoded; otherwise it returns false so the established
   enemy rendering chain (DenkmalEnemyAnimations/FlightEnemies/Style2 fallback)
   stays fully intact. No mirroring: the painted 3/4 isometry stays as-is,
   matching the hero-sheet direction contract. */
(()=>{'use strict';
 const CELL=160,PIVOT=[80,152],EFFECT_PIVOT=[80,80],FPS=8,HEIGHT=176,SCALE=HEIGHT/CELL;
 const STRIPS={
  idle:'hauptmann_idle_6f.webp',move:'hauptmann_move_6f.webp',
  attack_a:'hauptmann_attack_a_6f.webp',attack_b:'hauptmann_attack_b_6f.webp',
  special:'hauptmann_special_6f.webp',hit:'hauptmann_hit_6f.webp',
  phase_transition:'hauptmann_phase_transition_6f.webp',
  death:'hauptmann_death_6f.webp',telegraph:'hauptmann_telegraph_6f.webp',
  bodenwarnung:'hauptmann_bodenwarnung_6f.webp'
 };
 const KEY='v094-boss-fx-20261208';
 const cache=new Map(),requested=new Set(),owned=new Set();
 function actionFor(e,deathProgress){
  if(deathProgress!=null)return 'death';
  if((e.hit??e.hitKick)>0)return 'hit';
  if(e.specialTelegraph>0)return 'telegraph';
  if(e.phaseTransition>0)return 'phase_transition';
  if(e.attackAnim>0)return e.phase>=3?'special':e.attackB>0||e.phase===2?'attack_b':'attack_a';
  if(e.specialCast>0)return 'special';
  if(Math.abs(e.velX||0)>.5||Math.abs(e.velY||0)>.5)return 'move';
  return 'idle';
 }
 function stripImage(action){
  const file=STRIPS[action];if(!file)return null;
  const url='assets/bosse/'+file+'?v='+KEY;
  if(globalThis.DenkmalAssets?.ready){
   if(!owned.has(url)&&globalThis.DenkmalAssets.retain){
    owned.add(url);globalThis.DenkmalAssets.retain('boss-fx-v5',[url]);
   }
   const img=globalThis.DenkmalAssets.ready(url);
   return img&&img.naturalWidth&&img.naturalHeight?img:null;
  }
  if(typeof Image==='function'&&!requested.has(url)){
   requested.add(url);
   const img=new Image();img.decoding='async';img.src=url;
   cache.set(url,img);
  }
  const img=cache.get(url);
  return img?.complete&&img.naturalWidth?img:null;
 }
 function draw(ctx,e,time=0,deathProgress=e.deathProgress){
  const action=actionFor(e,deathProgress),img=stripImage(action);
  if(!img)return false;
  const frames=Math.max(1,Math.floor(img.naturalWidth/CELL));
  // One-shot strips follow the simulation timers, independent of spawn time.
  const progress=action==='death'?deathProgress:
   action==='hit'&&e.hit>0?1-e.hit/.1:
   e.attackAnim>0&&(action==='attack_a'||action==='attack_b'||action==='special')?1-e.attackAnim/.22:null;
  const frame=progress==null?Math.floor(time*FPS)%frames:
   Math.min(frames-1,Math.floor(Math.max(0,progress)*frames));
  const sx=frame*CELL;
  const pivot=action==='telegraph'||action==='bodenwarnung'?EFFECT_PIVOT:PIVOT;
  ctx.drawImage(img,sx,0,CELL,CELL,e.x-pivot[0]*SCALE,e.y-pivot[1]*SCALE,CELL*SCALE,CELL*SCALE);
  return true;
 }
 globalThis.DenkmalBossFX={draw,
  urls:()=>Object.values(STRIPS).map(file=>'assets/bosse/'+file+'?v='+KEY),
  actions:()=>Object.keys(STRIPS).slice(),
  release(){globalThis.DenkmalAssets?.release?.('boss-fx-v5');owned.clear();cache.clear();requested.clear();}
 };
})();
