/* Local opt-in diagnostics. One bounded measurement buffer, no saved game data. */
(()=>{
 'use strict';
 function create(){
  const intervals=new Float32Array(512);
  const recent=[];
  let previous=null,start,count,sim,draw,map,objects,enemies,effects;
  let wave,level,mode,width,height,speed;
  function interrupt(){previous=null;}
  function clear(){interrupt();recent.length=0;}
  function begin(now){
   previous=start=now;
   count=sim=draw=map=objects=enemies=effects=0;
  }
  function record(now,game,graphics,canvas,multiplier,simMs,drew,drawMs,mapMs,objectMs){
   // Compare consecutive drawn frames only. Exclude menus, build phases,
   // tab suspension and changes of wave, resolution, speed or graphics mode.
   if(game.intermission>0){interrupt();return;}
   if(previous===null||wave!==game.wave||level!==game.level||mode!==graphics||
      width!==canvas.width||height!==canvas.height||speed!==multiplier){
    wave=game.wave;level=game.level;mode=graphics;speed=multiplier;
    width=canvas.width;height=canvas.height;
    if(drew)begin(now);else interrupt();
    return;
   }
   sim+=simMs;
   if(!drew)return;
   const delta=now-previous;
   if(delta<=0||delta>1000||count>=intervals.length){begin(now);return;}
   previous=now;intervals[count++]=delta;
   draw+=drawMs;map+=mapMs;objects+=objectMs;
   enemies=Math.max(enemies,game.enemies.length);
   effects=Math.max(effects,game.particles.length);
   const elapsed=now-start;
   if(elapsed<2000)return;
   const fps=count*1000/elapsed;
   const last=recent[0];
   const same=last&&last.wave===wave&&last.level===level;
   if(!same||fps<last.fps){
    const sorted=intervals.subarray(0,count).sort();
    const local=game.mode==='campaign'?wave-game.firstWave+1:wave;
    const window={level,wave,local,fps,mode,width,height,speed,enemies,effects,
     p95:sorted[Math.ceil(count*.95)-1],sim:sim/count,draw:draw/count,
     map:map/count,objects:objects/count,rest:Math.max(0,draw-map-objects)/count};
    if(same)recent[0]=window;
    else{recent.unshift(window);if(recent.length>3)recent.pop();}
   }
   begin(now);
  }
  function lines(){
   return recent.map(r=>[
    'Level '+r.level+' · Welle '+r.local+(r.local===r.wave?'':' ('+r.wave+')')+' · '+r.speed+'× · '+r.mode.toUpperCase()+' '+r.width+'×'+r.height,
    r.fps.toFixed(1)+' FPS · P95 '+r.p95.toFixed(1)+' ms · E '+r.enemies+' · FX '+r.effects,
    'SIM '+r.sim.toFixed(1)+' · DRAW '+r.draw.toFixed(1)+' ms',
    'MAP '+r.map.toFixed(1)+' · OBJ '+r.objects.toFixed(1)+' · REST '+r.rest.toFixed(1)+' ms'
   ].join('\n'));
  }
  return {clear,interrupt,record,lines};
 }
 globalThis.TD2FrameReport={create};
})();
