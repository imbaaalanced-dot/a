// Standard campaign and isolated trials. Keep the five-tower fallback for elemente=0.
(()=>{
  'use strict';
  const search=globalThis.location?.search||'';
  // A trial URL must remain isolated even if another parameter is appended.
  const trial=/[?&]elemente=([12])(?:&|$)/.exec(search);
  const campaign=!trial&&(!/[?&]elemente=/.test(search)||/[?&]elemente=kampagne(?:&|$)/.test(search));
  if(!trial&&!campaign)return;
  const artVersion=campaign?2:Number(trial[1]);
  const balanceTrial=!!trial&&/[?&]balance=1(?:&|$)/.test(search);
  const approved=campaign||balanceTrial;
  const specs={
    frost:{name:'FROSTTURM',cost:40,damage:approved?14:10,rate:1,range:270,color:'#89edff'},
    lightning:{name:'BLITZTURM',cost:60,damage:24,rate:.95,range:300,color:'#ffdb65'},
    poison:{name:'GIFTTURM',cost:45,damage:approved?10:7,rate:1.15,range:265,color:'#a2fa54'}
  };
  const kinds=Object.keys(specs);
  function hit(b,target,enemies,hurt,isBoss,bolt){
    const tier=b.level-1;
    if(b.kind==='frost'&&!target.dead&&!(target.frostLock>0)){
      target.frozen=(.35+.1*tier)*(isBoss(target) ? .25 : 1);
      target.frostLock=2.5;
    }
    if(b.kind==='lightning'){
      const visited=new Set([target]);
      let from=target;
      for(let hop=1;hop<=2+tier;hop++){
        let next=null,best=130**2;
        for(const e of enemies){
          if(e.dead||visited.has(e))continue;
          const d=(e.x-from.x)**2+(e.y-from.y)**2;
          if(d<=best){next=e;best=d;}
        }
        if(!next)break;
        visited.add(next);
        hurt(next,b.damage*.7**hop,{towerShot:true});
        bolt(from,next);
        from=next;
      }
    }
    if(b.kind==='poison'){
      for(const e of enemies){
        if(e.dead||e.flying||(e.x-target.x)**2+(e.y-target.y)**2>(65+5*tier)**2)continue;
        // A refresh never delays a pending tick or prolongs a stronger dose.
        if(e.poisonTicks>0&&e.poisonDamage>b.damage*.6)continue;
        if(!(e.poisonTicks>0))e.poisonTime=.5;
        e.poisonTicks=3+Math.floor(tier/2);
        e.poisonDamage=b.damage*.6;
      }
    }
  }
  function tick(e,dt,hurt){
    if(e.poisonTicks>0){
      e.poisonTime-=dt;
      while(e.poisonTicks>0&&e.poisonTime<=0){
        e.poisonTime+=.5;
        e.poisonTicks--;
        hurt(e,e.poisonDamage,{towerShot:true});
        if(e.dead)return true;
      }
    }
    if(e.frostLock>0)e.frostLock-=dt;
    if(e.frozen>0){e.frozen-=dt;return true;}
    return false;
  }
  function status(ctx,e){
    if(!(e.frozen>0||e.poisonTicks>0))return;
    ctx.save();
    const time=(typeof performance!=='undefined'&&performance.now)?performance.now()*.001:Date.now()*.001;
    const hasShadow=typeof ctx.createRadialGradient==='function';
    ctx.lineWidth=2;
    for(const kind of ['frost','poison']){
      if(!(kind==='frost'?e.frozen>0:e.poisonTicks>0))continue;
      const r=e.r+(kind==='frost'?7:2);
      const color=specs[kind].color;
      if(kind==='frost'){
        // Frost: pulsing ice ring
        const pulse=Math.sin(time*4)*.5+.5;
        ctx.strokeStyle=color;ctx.lineWidth=2.5;
        if(hasShadow){ctx.shadowBlur=8;ctx.shadowColor=color;}
        ctx.globalAlpha=.6+pulse*.3;
        ctx.beginPath();ctx.ellipse(e.x,e.y,r+pulse*2,r*.48+pulse,0,0,Math.PI*2);ctx.stroke();
        if(hasShadow)ctx.shadowBlur=0;
      }else{
        // Poison: bubbling green ring
        const pulse=Math.sin(time*3)*.5+.5;
        ctx.strokeStyle=color;ctx.lineWidth=2;
        ctx.globalAlpha=.5+pulse*.3;
        ctx.beginPath();ctx.ellipse(e.x,e.y,r,r*.48,0,0,Math.PI*2);ctx.stroke();
      }
      ctx.globalAlpha=1;if(hasShadow)ctx.shadowBlur=0;
    }
    ctx.restore();
  }

  // Pixel offsets on the upright 112px sprites, relative to the build pad.
  const shotTips={
    // Dragon mouth, lightning ring and glass reservoir.
    frost:[[-16,-31],[-10,-43],[-14,-52],[-14,-51],[-13,-55]],
    ...(artVersion===2?{
      lightning:[[0,-46],[1,-49],[2,-56],[0,-55],[1,-56]],
      poison:[[-3,-43],[-2,-45],[-4,-56],[7,-63],[7,-63]]
    }:{
      lightning:[[0,-59],[0,-61],[0,-63],[0,-69],[0,-72]],
      poison:[[0,-69],[-1,-74],[0,-77],[0,-82],[0,-85]]
    })
  };
  // Procedural fallback for missing or undecodable artwork.
  // Local coordinates are relative to the centre of the foundation.
  const art=new Map();
  function paint(kind,level){
    const canvas=document.createElement('canvas');
    canvas.width=224;canvas.height=256;
    const c=canvas.getContext('2d'),light=specs[kind].color;
    c.scale(2,2);c.translate(56,105);c.lineJoin='round';
    function shape(fill,...points){
      c.beginPath();c.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
      c.closePath();c.fillStyle=fill;c.fill();
      c.strokeStyle='#101828';c.lineWidth=1.3;c.stroke();
    }
    function metal(w,colors){
      const g=c.createLinearGradient(-w,0,w,0);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
      return g;
    }
    const brass=metal(25,['#573620','#ffedaa','#be833b','#513322','#d69c51']);
    const stone=metal(24,['#222331','#808392','#424359','#232635','#111827']);
    function band(y,w,h,fill){
      shape(fill,-w,y,-w*.58,y-6,w*.58,y-6,w,y,w,y+h,0,y+h+8,-w,y+h);
      shape('#33384b',-w,y,0,y-9,w,y,0,y+7);
    }
    band(-5,31,9,stone);band(-10,27,6,brass);
    const top=-31-level*3;
    for(let i=0;i<4;i++)band(-14+i*(top+14)/4,22-i,8,stone);
    for(const s of [-1,1]){
      shape(brass,s*19,top,s*14,top,s*16,-8,s*24,-11);
      for(let i=1;i<level;i++)shape(light,s*6,-8-i*5,s*12,-10-i*5,s*12,-7-i*5,s*6,-5-i*5);
    }
    band(top,25,5,brass);
    c.translate(0,top);
    const glow=c.createRadialGradient(0,-16,1,0,-16,39);
    glow.addColorStop(0,light);glow.addColorStop(1,light+'00');
    c.fillStyle=glow;c.fillRect(-40,-56,80,74);
    if(kind==='frost'){
      // Preserve the dragon silhouette even if the WebP fails to load.
      shape('#15608c',-7,1,0,-18,8,-33,28,-36,17,-24,27,-25,16,-14,19,1);
      shape('#ddffff',-9,-27,6,-41,28,-49,10,-32);
      shape('#43cbeb',-29,-18,-15,-24,-8,-33,14,-34,5,-18,-9,-11,-24,-10,-30,-13);
      shape('#ecffff',-13,-25,0,-28,-7,-22);
      shape(light,-24,-5,-10,-10,5,-18,-6,-3,-18,0);
      shape('#fff',-26,-11,-21,-11,-24,-6);
    }else if(kind==='lightning'){
      for(const s of [-1,1]){
        shape(brass,s*8,0,s*21,-2,s*25,-36,s*13,-22);
        for(let i=0;i<3;i++)shape('#ffcd56',s*10,-6-i*5,s*24,-9-i*5,s*24,-6-i*5,s*10,-3-i*5);
      }
      shape('#fffab5',10,-49,-13,-19,-2,-20,-9,4,14,-28,3,-26);
    }else{
      shape('#153936',-8,-36,8,-36,8,-27,20,-13,15,0,0,5,-15,0,-20,-13,-8,-27);
      shape(metal(17,['#4a8f16','#caff44','#65ae12','#193e21']),-16,-14,-8,-18,14,-16,17,-12,12,-2,0,2,-12,-2);
      band(-38,11,5,brass);
      for(const [x,y,r] of [[-8,-11,3],[3,-7,2],[-5,-22,2],[5,-49,3],[-7,-54,2]]){
        c.fillStyle='#edffb9';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
      }
    }
    return canvas;
  }
  function draw(ctx,t){
    if(globalThis.TD2TowerArt?.drawTower(ctx,t.kind,t.x,t.y,t.level))return;
    const key=t.kind+t.level;
    if(!art.has(key))art.set(key,paint(t.kind,t.level));
    ctx.drawImage(art.get(key),t.x-56,t.y-105,112,128);
  }
  globalThis.TD2Elements={specs,kinds,hit,tick,status,draw,shotTips,artVersion,balanceTrial,campaign};
  for(const kind of kinds)globalThis.TD2TowerArt?.warm?.(kind,1);
})();
