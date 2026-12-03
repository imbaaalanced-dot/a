/* Canonical, same-origin building sprites. Stars, units and effects are separate. */
(()=>{'use strict';
  const kinds=new Set(['bow','cannon','mage','rift','barracks']);
  const entries=new Map(); // At most the 25 canonical files, loaded on demand.
  const dimensions=512, size=112, foot=488/dimensions;
  let pending=0;
  function urlFor(kind,tier){
    if(!kinds.has(kind))return null;
    const level=Math.max(1,Math.min(5,Math.floor(Number(tier)||1)));
    return `assets/towers-v5/${kind}-${level}.webp?v=${kind==='rift'?'rift-art-20261202':'20261202'}`;
  }
  function load(url){
    let entry=entries.get(url);
    if(entry?.retryAt&&Date.now()>=entry.retryAt){entries.delete(url);entry=null;}
    if(entry||pending>=4||typeof Image!=='function')return entry;
    const img=new Image();
    entry={img,ready:false,retryAt:0};
    entries.set(url,entry);pending++;
    img.decoding='async';
    const finish=ok=>{
      pending--;img.onload=null;img.onerror=null;
      entry.ready=ok&&img.naturalWidth===dimensions&&img.naturalHeight===dimensions;
      if(!entry.ready)entry.retryAt=Date.now()+10000;
    };
    img.onload=()=>finish(true);
    img.onerror=()=>finish(false);
    img.src=url;
    return entry;
  }
  // Flat contact, in world space, beneath the existing sprite foot. No extra texture.
  function drawContact(ctx,kind,x,y,tier){
    if(!kinds.has(kind))return false;
    const level=Math.max(1,Math.min(5,Math.floor(Number(tier)||1)));
    const half=(kind==='rift'?18:22)+(level-1)*3;
    const fill=ctx.fillStyle;
    ctx.fillStyle='#11191599';
    ctx.beginPath();ctx.ellipse(x+2,y+11,half+8,9,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#a593653b';
    ctx.beginPath();ctx.ellipse(x,y+12,half+3,5.5,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#111814c9';
    ctx.beginPath();ctx.ellipse(x,y+8,half,6,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=fill;
    return true;
  }
  function drawTower(ctx,kind,x,y,tier){
    const url=urlFor(kind,tier);
    if(!url)return false;
    const entry=load(url);
    if(!entry?.ready)return false;
    ctx.save();
    try{ctx.drawImage(entry.img,x-size/2,y+13-size*foot,size,size);}
    catch{return false;}
    finally{ctx.restore();}
    return true;
  }
  globalThis.TD2TowerArt=Object.freeze({urlFor,drawTower,drawContact});
})();
