/* One local, lazy atlas for the five purple Rift shot layers. */
(()=>{'use strict';
  const URL='assets/elemental/rift-shot-effects-v2.webp?v=rift-art-20261202';
  const CELL=256, SPACE=112/512, SOURCE_HEADING=-.55;
  // Pixel coordinates on the five 512px tower sprites, anchored at [256,488].
  const TIPS=[[430,178],[426,152],[436,115],[440,97],[448,50]];
  const offsets=TIPS.map(([x,y])=>[(x-256)*SPACE,13+(y-488)*SPACE]);
  function tip(level){return offsets[tier(level)-1];}
  let img=null,ready=false,retryAt=0;
  function warm(){
    if(img||Date.now()<retryAt||typeof Image!=='function')return ready;
    const candidate=new Image();img=candidate;candidate.decoding='async';
    const finish=ok=>{
      candidate.onload=null;candidate.onerror=null;
      ready=ok&&candidate.naturalWidth===768&&candidate.naturalHeight===512;
      if(!ready){img=null;retryAt=Date.now()+10000;}
    };
    candidate.onload=()=>finish(true);candidate.onerror=()=>finish(false);candidate.src=URL;
    return ready;
  }
  function paint(ctx,tile,x,y,size,angle=0,alpha=1){
    if(!warm()||alpha<=0)return false;
    ctx.save();
    try{
      ctx.translate(x,y);
      if(angle)ctx.rotate(angle);
      ctx.globalAlpha*=Math.min(1,alpha);
      ctx.drawImage(img,tile%3*CELL,Math.floor(tile/3)*CELL,CELL,CELL,-size/2,-size/2,size,size);
      return true;
    }catch{return false;}
    finally{ctx.restore();}
  }
  function tier(level){return Math.max(1,Math.min(5,Math.floor(Number(level)||1)));}
  function fade(p){return Math.max(0,Math.min(1,p.max>0?p.life/p.max:0));}
  function projectile(ctx,b,low=false){
    if(!warm())return false;
    const x=b.vx||0,y=b.vy||0,mag=Math.hypot(x,y)||1,angle=Math.atan2(y,x)-SOURCE_HEADING;
    const size=42+tier(b.level)*4;
    if(!low)paint(ctx,2,b.x-x/mag*size*.48,b.y-y/mag*size*.48,size*1.05,angle,.72);
    return paint(ctx,1,b.x,b.y,size,angle);
  }
  function muzzle(ctx,p){
    const l=tier(p.riftMuzzle),[x,y]=tip(l),t=fade(p);
    const s=p.riftReduced?29+l*2:38+l*2+9*Math.sin(Math.PI*t);
    return paint(ctx,0,p.x+(p.anchored?0:x)+s*.18,p.y+(p.anchored?0:y)-s*.08,s,0,t);
  }
  function impact(ctx,p){
    const t=fade(p),size=(p.reduced?39:55)+tier(p.level)*3+(1-t)*14;
    return paint(ctx,3,p.x,p.y,size,0,t);
  }
  function arc(ctx,p){
    const a=p.riftArc,t=fade(p);
    if(!a)return false;
    const [x0,y0,x1,y1]=a,dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy);
    if(len<10)return false;
    return paint(ctx,4,(x0+x1)/2,(y0+y1)/2,len*1.23,Math.atan2(dy,dx)-SOURCE_HEADING,t*.78);
  }
  globalThis.TD2RiftArt=Object.freeze({preload(){warm();return img?.decode?.();},warm,projectile,muzzle,impact,arc,tip});
})();
