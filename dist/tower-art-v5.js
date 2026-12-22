/* Canonical, same-origin building sprites. Stars, units and effects are separate. */
(()=>{'use strict';
  const kinds=new Set(['bow','cannon','mage','rift','barracks']);
  const entries=new Map(); // Shared across previews and built towers.
  const dimensions=512, size=112, foot=488/dimensions;
  let pending=0;
  const isElement=kind=>globalThis.TD2Elements?.kinds.includes(kind);
  function urlFor(kind,tier){
    const level=Math.max(1,Math.min(5,Math.floor(Number(tier)||1)));
    if(!kinds.has(kind))return isElement(kind)
      ? `assets/element-towers-v${kind==='frost'?2:globalThis.TD2Elements.artVersion}/${kind}-${level}.webp?v=20261216` : null;
    return `assets/towers-v5/${kind}-${level}.webp?v=${kind==='rift'?'rift-art-20261202':'20261202'}`;
  }
  function load(url){
    let entry=entries.get(url);
    if(entry?.retryAt&&Date.now()>=entry.retryAt){entries.delete(url);entry=null;}
    if(entry||pending>=4||typeof Image!=='function')return entry;
    const img=new Image();
    entry={img,ready:false,retryAt:0};
    entry.loaded=new Promise(resolve=>{entry.finish=resolve;});
    entries.set(url,entry);pending++;
    img.decoding='async';
    const finish=ok=>{
      pending--;img.onload=null;img.onerror=null;
      entry.ready=ok&&img.naturalWidth===dimensions&&img.naturalHeight===dimensions;
      if(!entry.ready)entry.retryAt=Date.now()+10000;
      entry.finish(entry.ready);
    };
    img.onload=async()=>{
      try{if(img.decode)await img.decode();finish(true);}catch{finish(false);}
    };
    img.onerror=()=>finish(false);
    img.src=url;
    return entry;
  }
  // The shop also warms individual tier-one sprites. Join those requests and
  // fill vacant slots without exceeding the renderer's four-decoder limit.
  async function preload(includeElements){
    const active=includeElements?[...kinds,...(globalThis.TD2Elements?.kinds||[])]:[...kinds];
    const urls=active.flatMap(kind=>[1,2,3,4,5].map(tier=>urlFor(kind,tier)));
    for(const url of urls){
      while(!entries.has(url)&&pending>=4){
        await Promise.race([...entries.values()].filter(e=>!e.ready&&!e.retryAt).map(e=>e.loaded));
      }
      load(url);
    }
    await Promise.all(urls.map(url=>entries.get(url)?.loaded));
  }
  function warm(kind,tier){
    const url=urlFor(kind,tier);
    if(url)load(url);
  }
  // Flat contact, in world space, beneath the existing sprite foot. No extra texture.
  // Enhanced: radial gradient for softer shadows when available.
  function drawContact(ctx,kind,x,y,tier){
    if(!kinds.has(kind)&&!isElement(kind))return false;
    const level=Math.max(1,Math.min(5,Math.floor(Number(tier)||1)));
    const half=(kind==='rift'?18:22)+(level-1)*3;
    const fill=ctx.fillStyle;
    const hasGradient=typeof ctx.createRadialGradient==='function';
    if(hasGradient){
      try{
        // Outer soft shadow
        const outerGrad=ctx.createRadialGradient(x+2,y+11,2,x+2,y+11,half+12);
        outerGrad.addColorStop(0,'rgba(17,25,21,0.5)');
        outerGrad.addColorStop(1,'rgba(17,25,21,0)');
        ctx.fillStyle=outerGrad;
        ctx.beginPath();ctx.ellipse(x+2,y+11,half+12,12,0,0,Math.PI*2);ctx.fill();
        // Middle shadow
        ctx.fillStyle='#a593653b';
        ctx.beginPath();ctx.ellipse(x,y+12,half+5,7,0,0,Math.PI*2);ctx.fill();
        // Inner contact shadow
        const innerGrad=ctx.createRadialGradient(x,y+8,1,x,y+8,half+4);
        innerGrad.addColorStop(0,'rgba(17,24,20,0.8)');
        innerGrad.addColorStop(1,'rgba(17,24,20,0)');
        ctx.fillStyle=innerGrad;
        ctx.beginPath();ctx.ellipse(x,y+8,half+4,8,0,0,Math.PI*2);ctx.fill();
      }catch{
        // Fallback to original implementation
        ctx.fillStyle='#11191599';
        ctx.beginPath();ctx.ellipse(x+2,y+11,half+8,9,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#a593653b';
        ctx.beginPath();ctx.ellipse(x,y+12,half+3,5.5,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#111814c9';
        ctx.beginPath();ctx.ellipse(x,y+8,half,6,0,0,Math.PI*2);ctx.fill();
      }
    }else{
      ctx.fillStyle='#11191599';
      ctx.beginPath();ctx.ellipse(x+2,y+11,half+8,9,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#a593653b';
      ctx.beginPath();ctx.ellipse(x,y+12,half+3,5.5,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#111814c9';
      ctx.beginPath();ctx.ellipse(x,y+8,half,6,0,0,Math.PI*2);ctx.fill();
    }
    ctx.fillStyle=fill;
    return true;
  }
  function drawTower(ctx,kind,x,y,tier){
    const url=urlFor(kind,tier);
    if(!url)return false;
    let entry=load(url);
    // Keep the last decoded upgrade on screen while the next file arrives.
    if(!entry?.ready&&isElement(kind)){
      for(let i=Math.min(5,tier)-1;i>=1&&!entry?.ready;i--)entry=entries.get(urlFor(kind,i));
    }
    if(!entry?.ready)return false;
    ctx.save();
    try{ctx.drawImage(entry.img,x-size/2,y+13-size*foot,size,size);}
    catch{return false;}
    finally{ctx.restore();}
    return true;
  }
  // Measured on the 112px upright sprites, relative to their ground anchor.
  const tips={
    bow:[[-6,-55],[-7,-55],[-13,-73],[-11,-73],[-11,-73]],
    cannon:[[-13,-70],[-16,-75],[-18,-75],[-18,-69],[-21,-74]],
    mage:[[2,-60],[0,-73],[0,-73],[-1,-74],[0,-62]]
  };
  function shotTip(kind,level){
    const index=Math.max(0,Math.min(4,Math.floor(level||1)-1));
    if(kind==='rift')return globalThis.TD2RiftArt?.tip?.(level);
    return tips[kind]?.[index]??globalThis.TD2Elements?.shotTips[kind]?.[index];
  }
  // Ease the sprite down to its true path before the predicted first hit.
  // The collision segment, save data and piercing continuation never move.
  const flights=new WeakMap();
  function trackShot(b,duration){
    const tip=shotTip(b.kind,b.level);
    if(!tip||b.heroShot||!(duration>0))return;
    flights.set(b,{kind:b.kind,level:b.level,r:b.r,color:b.color,
      dx:tip[0],dy:tip[1]/(globalThis.Style2Phase6?.depth||1),
      initial:b.life,duration:Math.min(.32,duration)});
  }
  function projectileView(b){
    const v=flights.get(b);
    if(!v)return b;
    const left=1-(v.initial-b.life)/v.duration;
    if(left<=0||b.hitTargets?.size){flights.delete(b);return b;}
    v.x=b.x+v.dx*left*left;v.y=b.y+v.dy*left*left;
    v.vx=b.vx-2*v.dx*left/v.duration;v.vy=b.vy-2*v.dy*left/v.duration;
    return v;
  }
  const colors={bow:'#ffdc77',cannon:'#ff863d',mage:'#73e5ff',rift:'#d799ff',barracks:'#9be7bf'};
  const turn=Math.PI*2;
  function crystal(ctx,r){
    ctx.beginPath();
    for(let i=0;i<6;i++){
      ctx.moveTo(0,0);ctx.lineTo(0,-r);
      ctx.moveTo(-r*.31,-r*.55);ctx.lineTo(0,-r*.78);ctx.lineTo(r*.31,-r*.55);
      ctx.rotate(turn/6);
    }
    ctx.stroke();
  }
  const effects={bow:'bogen',cannon:'kanone',rift:'riftlanze',frost:'eis'};
  function strip(ctx,kind,event,age,heading=0){
    if(!effects[kind]||!globalThis.DenkmalAssets?.retain)return false;
    const frames=event==='shot'?4:6;
    const url='assets/tower-fx-v5/td2-tuerme-v5-'+event+'-'+effects[kind]+'-'+frames+'f.webp';
    const assets=globalThis.DenkmalAssets;
    if(assets.status(url)==='unrequested')assets.retain('tower-fx',[url]);
    const image=assets.ready(url);
    if(!image||image.naturalWidth!==frames*128||image.naturalHeight!==128)return false;
    const frame=Math.min(frames-1,Math.floor(age*frames));
    if(event==='shot')ctx.rotate(heading+Math.PI/4);
    ctx.drawImage(image,128*frame,0,128,128,-28,-28,56,56);
    return true;
  }
  function drawShot(ctx,p){
    const kind=p.towerFlash;
    if((!tips[kind]&&!effects[kind])||p.max<=0)return false;
    const fade=Math.min(1,Math.max(0,p.life/p.max)),age=1-fade;
    const r=(8+p.level)*(1+.45*Math.sin(Math.PI*age));
    ctx.save();
    try{
      ctx.translate(p.x,p.y);
      ctx.scale(1,1/(globalThis.Style2Phase6?.depth||1));
      if(strip(ctx,kind,'shot',age,p.heading))return true;
      if(!tips[kind])return false;
      ctx.globalAlpha=fade;
      ctx.fillStyle=ctx.strokeStyle=colors[kind];
      if(kind==='mage'){
        ctx.rotate(age*.5);ctx.lineWidth=1.8;
        crystal(ctx,r);
      }else{
        ctx.rotate(kind==='cannon'?-2.8:p.heading);
        ctx.beginPath();
        if(kind==='bow'){
          ctx.moveTo(-3,0);ctx.lineTo(r*.45,-3);ctx.lineTo(r*1.6,0);ctx.lineTo(r*.45,3);
        }else{
          ctx.moveTo(-2,0);ctx.lineTo(r,-r*.65);ctx.lineTo(r*.83,-r*.26);
          ctx.lineTo(r*1.83,0);ctx.lineTo(r*.83,r*.26);ctx.lineTo(r,r*.65);
        }
        ctx.closePath();ctx.fill();
      }
      ctx.fillStyle='#fff9dc';ctx.beginPath();
      ctx.arc(0,0,(kind==='cannon'?6:4)*fade,0,turn);ctx.fill();
      return true;
    }finally{ctx.restore();}
  }
  // Simple silhouettes remain readable at phone zoom. No font or atlas needed.
  const marks={
    bow:[0,-9,6,0,2,-1,2,7,-2,7,-2,-1,-6,0],
    cannon:[0,-9,6,1,5,6,0,8,-5,6,-7,-3,-3,0],
    rift:[1,-9,-7,2,-1,2,-3,9,7,-3,2,-3,5,-9],
    barracks:[0,-8,7,-6,6,3,0,9,-6,3,-7,-6]
  };
  function drawUpgrade(ctx,t,progress,low){
    const color=colors[t.kind];
    if(progress<0||progress>=1)return;
    if(!low&&effects[t.kind]){
      ctx.save();
      try{ctx.translate(t.x,t.y-75-progress*33);if(strip(ctx,t.kind,'upgrade',progress))return;}
      finally{ctx.restore();}
    }
    if(!color)return;
    const rise=1-(1-progress)**3,fade=Math.min(1,progress*10,(1-progress)*4);
    ctx.save();
    try{
      ctx.translate(t.x,t.y);
      ctx.globalAlpha=fade;
      if(!low){
        ctx.strokeStyle=color;ctx.lineWidth=2;
        ctx.beginPath();
        ctx.ellipse(0,5,22+rise*27,8+rise*10,0,0,turn);
        ctx.stroke();
        ctx.beginPath();
        for(let i=-1;i<=1;i+=2){
          const x=i*(32+rise*10);
          ctx.moveTo(x,4-rise*54);ctx.lineTo(x,-12-rise*61);
          ctx.moveTo(x*.78,1-rise*69);ctx.lineTo(x*.78,-6-rise*72);
        }
        ctx.stroke();
      }
      ctx.translate(0,-52-rise*47);
      const scale=Math.min(1.45,globalThis.DenkmalCombatFX?.uiScale?.()||1);
      ctx.scale(scale,scale);
      ctx.fillStyle='#101820';ctx.strokeStyle='#ffdc8d';ctx.lineWidth=1.7;
      ctx.beginPath();ctx.arc(0,0,13,0,turn);ctx.fill();ctx.stroke();
      ctx.fillStyle=ctx.strokeStyle=color;
      if(t.kind==='mage')crystal(ctx,9);
      else{
        const points=marks[t.kind];
        ctx.beginPath();ctx.moveTo(points[0],points[1]);
        for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
        ctx.closePath();ctx.fill();
      }
    }finally{ctx.restore();}
  }
  globalThis.TD2TowerArt=Object.freeze({release(){globalThis.DenkmalAssets?.release?.("tower-fx");},urlFor,warm,preload,drawTower,drawContact,shotTip,trackShot,projectileView,drawShot,drawUpgrade});
})();
