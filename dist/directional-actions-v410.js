/* V4.1: separately authored directions. Optional art; no mirrored directional claims. */
(()=>{'use strict';
const directions=['down','left','right','up'],actions=['attack','hit','death'];
const pending=new Map(),queue=[],deaths=new WeakMap();let loading=0,level=null,serial=0;
const clamp=v=>Math.max(0,Math.min(1,v));
function direction(x,y,fallback=null){
 if(!Number.isFinite(x)||!Number.isFinite(y)||Math.hypot(x,y)<=.01)return directions.includes(fallback)?fallback:null;
 return Math.abs(y)>=Math.abs(x)?(y<0?'up':'down'):(x<0?'left':'right');
}
function enemyDirection(e,target,kind=e.attackAnim>0?'attack':null){
 const aim=direction(target?.x-e.x,target?.y-e.y)||direction(e.targetX-e.x,e.targetY-e.y);
 const moving=direction(e.velX,e.velY),facing=direction(0,0,e.direction);
 if(kind==='death')return direction(0,0,e.deathDirection)||facing||aim||moving;
 if(kind==='attack')return aim||direction(0,0,e.attackDirection)||moving||facing;
 return moving||aim||facing;
}
function release(key){const state=pending.get(key);if(!state)return;pending.delete(key);globalThis.DenkmalAssets?.release(state.group);}
function setLevel(next){
 if(next==null||next===level)return;
 if(level!=null)for(const [key,state] of pending)if(state.enemy)release(key);
 level=next;
}
function pump(){
 const assets=globalThis.DenkmalAssets;if(!assets?.retain)return;
 while(loading<2&&queue.length){
  const state=queue.shift();if(pending.get(state.key)!==state)continue;
  state.started=true;loading++;
  Promise.resolve().then(()=>assets.retain(state.group,[state.key])).then(()=>{
   if(pending.get(state.key)===state)state.retryAt=assets.ready(state.key)?Infinity:Date.now()+10000;
   else assets.release(state.group);
  },()=>{state.retryAt=Date.now()+10000;}).finally(()=>{loading--;pump();});
 }
}
function image(spec,actor){
 const assets=globalThis.DenkmalAssets;if(!assets?.ready||!assets?.retain)return null;
 const key=spec.file;if(!key)return null;
 // A prepared level already owns this atlas, including its decode.
 if(assets.status?.(key)==='ready')return assets.ready(key);
 let state=pending.get(key);
 if(state&&state.retryAt<Date.now()){release(key);state=null;}
 if(!state){
  // At most 24 atlases (21 enemy identities plus heroes and one spare), two in flight.
  if(pending.size>=24){const oldest=[...pending].sort((a,b)=>a[1].used-b[1].used)[0];if(oldest)release(oldest[0]);}
  state={key,group:'directional-v410:'+ ++serial,enemy:actor.startsWith('enemy-'),started:false,retryAt:Infinity,used:serial};
  pending.set(key,state);queue.push(state);pump();
 }
 state.used=++serial;return state.started?assets.ready(key):null;
}
function draw(ctx,actor,kind,facing,progress,x,y,height,options={}){
 const spec=globalThis.TD2DirectionalAssets?.[actor];
 const row=spec?.rows?.[facing]?.[kind],c=spec?.cell;
 if(!directions.includes(facing)||!actions.includes(kind)||!Number.isFinite(progress)||spec?.frames!==4||!Number.isInteger(row)||row<0||row>=12||!Number.isFinite(c)||c<=0||!Array.isArray(spec.anchor)||!spec.anchor.every(Number.isFinite)||!(spec.height>0))return false;
 const art=image(spec,actor);if(!art||art.naturalWidth!==c*4||art.naturalHeight!==c*12)return false;
 const frame=options.reduced?(kind==='death'?3:2):Math.min(3,Math.floor(clamp(progress)*4));
 const scale=height/spec.height;
 ctx.save();try{
  ctx.translate(x,y);
  if(kind==='death'&&!options.alphaApplied)ctx.globalAlpha=(ctx.globalAlpha??1)*(1-clamp(progress));
  ctx.drawImage(art,frame*c,row*c,c,c,-spec.anchor[0]*scale,-spec.anchor[1]*scale,c*scale,c*scale);
  return true;
 }catch{return false;}finally{ctx.restore();}
}
function drawHeroSide(ctx,actor,kind,facing,progress,x,y,height,options={}){
 const base=globalThis.TD2HeroSideAssets?.[actor];
 // Each newly painted view uses its own atlas path but inherits the canonical
 // cell grid, row contract and ground pivot. No mirrored or reused side art.
 const alternate=base?.sheets?.[facing];
 const spec=base?.facing===facing?base:
   typeof alternate==='string'&&alternate&&alternate!==base?.file?
     {...base,file:alternate,facing}:null;
 if(!spec||!directions.includes(facing)||!actions.includes(kind)||!Number.isFinite(progress)||
    spec.frames!==6||spec.cell!==128||!Number.isInteger(spec.rows?.[kind])||
    !Array.isArray(spec.anchor)||!spec.anchor.every(Number.isFinite)||!(spec.height>0))return false;
 const art=image(spec,actor),cell=spec.cell;
 if(!art||art.naturalWidth!==cell*6||art.naturalHeight!==cell*6)return false;
 const frame=options.frame??(options.reduced||options.low?(kind==='death'?5:kind==='hit'?2:3):Math.min(5,Math.floor(clamp(progress)*6)));
 const row=options.row??spec.rows[kind];
 if(!Number.isInteger(row)||row<0||row>5||!Number.isInteger(frame)||frame<0||frame>5)return false;
 const scale=height/spec.height;
 ctx.save();try{
  ctx.translate(x,y);
  if(kind==='death'&&!options.alphaApplied)ctx.globalAlpha=(ctx.globalAlpha??1)*(1-clamp(progress));
  ctx.drawImage(art,frame*cell,row*cell,cell,cell,-spec.anchor[0]*scale,-spec.anchor[1]*scale,cell*scale,cell*scale);
  return true;
 }catch{return false;}finally{ctx.restore();}
}
function preloadHeroSide(actor){
 const spec=globalThis.TD2HeroSideAssets?.[actor];
 if(spec)image(spec,actor);
}
// Median alpha >= 32 bounds per skin: walk height/bottom, hit height,
// action bottom. Use one scale for the entire pose sequence, including falls.
const bounds=[
 [96,147,47,75],[119.5,147,37,74],[132.5,147,59,87],
 [125,147,50,87],[130.5,145,69,94],[131.5,146,56.5,83],
 [131,146,58,94],[130.5,146.5,56,99],[124.5,141.5,71.5,99.5],
 [111,148,61.5,99],[131.5,146.5,63.5,86],[113,146,58.5,97],
 [132.5,147,59.5,105],[100,147,46.5,80],[118.5,148,61,101],
 [133,148,53.5,80],[133,146.5,58,84],[105,132.5,76,99],
 [118.5,147.5,62.5,89],[134,146.5,67.5,96],[122,147,69,97],
];
function enemy(ctx,e,options={}){
 setLevel(options.level);
 const skin=globalThis.DenkmalEnemyAnimations?.select(e,options.level);if(skin==null||skin<0)return false;
 let kind,progress;
 if(options.deathProgress!=null){kind='death';progress=options.deathProgress;}
 else if(e.hit>0){kind='hit';progress=1-e.hit/.1;}
 else if(e.attackAnim>0){kind='attack';progress=1-e.attackAnim/.22;}
 else return false;
 const actor='enemy-'+String(skin).padStart(2,'0');
 const spec=globalThis.TD2DirectionalAssets?.[actor];
 if(!spec?.anchor||!bounds[skin])return false;
 const [walkHeight,walkBottom,hitHeight,actionBottom]=bounds[skin];
 const walkScale=globalThis.DenkmalEnemyAnimations.walkScale?.(e.type)??54*1.2/136;
 // Preserve the approved 54 px dog reference across all four directions.
 const height=skin===0?54:walkHeight*walkScale*spec.height/hitHeight;
 const foot=(walkBottom-148)*walkScale-(actionBottom-spec.anchor[1])*height/spec.height;
 const airborne=options.airborne??(e.flying?12+(e.r||13)*.35:0);
 return draw(ctx,actor,kind,enemyDirection(e,options.target,kind),progress,e.x,e.y+foot-airborne,height,options);
}
// A raw sheet has six columns, but several are not animation frames:
// e.g. Marcel's double staff, the reverse portrait and a miniature corpse.
// Keep the signed, per-facing assets intact. Curate the playback order here.
const releases={
 right:[0,1,1,3,3,4,4,1,5],left:[0,1,2,3,3,4,4,5,0],
 up:[0,1,2,3,3,2,1,1,0],down:[0,1,2,3,3,2,2,4,0],
 bow:[0,1,2,3,3,4,4,5,0]
};
const reactions={
 right:[0,1,2,3,1,0],left:[0,1,2,3,1,0],
 down:[0,1,1,1,1,0],up:[0,3,3,3,0,0]
};
const falls={left:[0,0,3,3,4,4],up:[0,1,2,2,3,3],down:[0,1,2,3,4,4]};
const actionHeights={left:67,right:79,down:70,up:68};
function hero(ctx,h,attackTime,reduced=false,time=0){
 let kind,progress;
 if(h.hp<=0){kind='death';if(!deaths.has(h))deaths.set(h,{time,direction:h.direction});progress=(time-deaths.get(h).time)/.65;}
 else {deaths.delete(h);if(h.hitFlash>0){kind='hit';progress=1-h.hitFlash/.16;}else if(attackTime>0){kind='attack';progress=1-attackTime/.24;}else return false;}
 const facing=kind==='attack'?(direction(0,0,h.attackDirection)||h.direction):kind==='death'?deaths.get(h).direction:h.direction;
 const actor=h.character==='kim'?'kim':'marcel';
 const kim=actor==='kim';
 // Kim's three extra strips contain matte rectangles, foreign legs and
 // cropped poses. Only the six-column left sequence has full clean frames.
 // HeroSaga articulates the matching walk/portrait in the other directions.
 if(kim&&facing!=='left'&&kind!=='death')return false;
 const dir=kim?'left':facing;
 const index=Math.min(5,Math.floor(clamp(progress)*6));
 let frame, row;
 if(kind==='attack'){
  const phase=reduced?3:progress<0?Math.floor(clamp(1-(attackTime-.24)/.14)*3):3+index;
  frame=releases[kim?'bow':dir]?.[phase];
  if(kim&&phase===3&&!reduced)row=3; // authored arrow release
 }else if(kind==='hit'){
  frame=kim?(reduced?2:index):reactions[dir]?.[reduced?2:index];
 }else{
  const fallIndex=reduced?5:index;
  frame=kim?fallIndex:(falls[dir]?.[fallIndex]??fallIndex);
 }
 const height=kim?79:actionHeights[dir];
 return drawHeroSide(ctx,actor,kind,dir,progress,0,0,height,{frame,row,alphaApplied:true});
}
function kimStride(ctx,step,height){
 // The nominal left row of kim-walk actually faces right in all three cells.
 // The side atlas has a genuine leftward stride and idle. No flips.
 return drawHeroSide(ctx,'kim','attack','left',0,0,0,height,{
  row:step>0?1:0,frame:step>0?Math.floor(step*11)%6:1
 });
}
globalThis.TD2DirectionalActions={draw,drawHeroSide,preloadHeroSide,enemy,hero,kimStride,direction,enemyDirection,setLevel};
})();
