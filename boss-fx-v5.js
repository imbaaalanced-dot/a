/* v0.94 boss FX: Vergessener Hauptmann (Kriegerdenkmal Westhofen, Level 7).
   Runtime strips from the reserved v5 boss-fx inventory
   (dist/assets/bosse/, atlas contract in bosse-atlas-v5.json): ten 6-frame
   strips, 160x160 cells, ground pivot [80,152]. The module draws only after
   the required strip decoded; otherwise it returns false so the established
   enemy rendering chain (DenkmalEnemyAnimations/FlightEnemies/Style2 fallback)
   stays fully intact. No mirroring: the painted 3/4 isometry stays as-is,
   matching the hero-sheet direction contract. */
(()=>{'use strict';
 const CELL=160,PIVOT=[80,152],FPS=8,HEIGHT=176,SCALE=HEIGHT/CELL;
 const phaseStart=new WeakMap();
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
  const age=time-phaseStart.get(e);
  const transition=deathProgress==null&&age>=0&&age<.54&&!(e.attackAnim>0);
  const action=transition?'phase_transition':actionFor(e,deathProgress),img=stripImage(action);
  if(img?.naturalWidth!==CELL*6||img.naturalHeight!==CELL)return false;
  const frames=Math.max(1,Math.floor(img.naturalWidth/CELL));
  // One-shot strips follow the simulation timers, independent of spawn time.
  const progress=transition?age/.54:action==='death'?deathProgress:
   action==='hit'&&e.hit>0?1-e.hit/.1:
   e.attackAnim>0&&(action==='attack_a'||action==='attack_b'||action==='special')?1-e.attackAnim/.22:null;
  const frame=progress==null?Math.floor(time*FPS)%frames:
   Math.min(frames-1,Math.floor(Math.max(0,progress)*frames));
  const sx=frame*CELL;
  const foot=action==='hit'?145:action==='special'?158:PIVOT[1];
  ctx.drawImage(img,sx,0,CELL,CELL,e.x-PIVOT[0]*SCALE,e.y-foot*SCALE,CELL*SCALE,CELL*SCALE);
  return true;
 }
 // The warning is a ground layer. Never replace the boss with a VFX cell.
 function ground(ctx,e,level,time,warning,reduced){
  const phase=e.phase||1,charging=e.charge>0;
  const tint=phase===3?'#ff785f':phase===2?'#ffb451':'#e5c27e';
  const pulse=reduced?0:Math.sin(time*5);
  const radius=e.r+10+phase*4+pulse*2;
  ctx.save();
  ctx.translate(e.x,e.y+1);
  if(level===7&&warning){
   const img=stripImage('bodenwarnung');
   if(img?.naturalWidth===CELL*6&&img.naturalHeight===CELL){
    const frame=reduced?2:Math.min(5,Math.floor(Math.max(0,1-e.attackCd/.24)*6));
    ctx.globalAlpha=.72;
    ctx.drawImage(img,frame*CELL,0,CELL,CELL,-94,-41,188,82);
   }
  }
  ctx.globalAlpha=warning||charging?.95:.65;
  ctx.scale(1,.44);
  ctx.strokeStyle=tint;
  ctx.lineWidth=warning||charging?6:3;
  ctx.beginPath();
  ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke();
  if(phase>1){
   ctx.lineWidth=3;
   ctx.beginPath();
   for(let i=0;i<phase;i++){
    const a=2*Math.PI*i/phase+(reduced?0:time*.55);
    ctx.moveTo(Math.cos(a)*(radius+7),Math.sin(a)*(radius+7));
    ctx.arc(0,0,radius+7,a,a+Math.PI/phase);
   }
   ctx.stroke();
  }
  ctx.restore();
 }
 globalThis.DenkmalBossFX={draw,ground,transition(e,time){phaseStart.set(e,time);},
  urls:()=>Object.values(STRIPS).map(file=>'assets/bosse/'+file+'?v='+KEY),
  actions:()=>Object.keys(STRIPS).slice(),
  release(){globalThis.DenkmalAssets?.release?.('boss-fx-v5');owned.clear();cache.clear();requested.clear();}
 };
})();
