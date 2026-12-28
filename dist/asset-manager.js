/* Alpha 9 image registry. Decoded images stay stable until all owning groups release them.
 * CDN pilot: entry() routes mapped assets through TD2CdnMap (opt-in ?td2Cdn=1);
 * a failed CDN request retries exactly once against the local file before failing. */
(()=>{'use strict';
  const entries=new Map(), groups=new Map();
  const levelAssets={
    1:['assets/monument-level1-style2.webp'],
    2:[],
    // KirchendeArt owns and caches this monument. Do not request a missing
    // legacy alias or decode the same photo twice under two loaders.
    3:[],
    // DenkmalChurch owns the church WebP; the 1879 lion is cached Canvas
    // artwork. Avoid duplicate decodes and never preload placeholder images.
    4:[],
    // The archived branded monument WebP is not a gameplay preload.
    5:[],
    6:['assets/elemental/goethestrasse-memorial-style2.webp?v=goethe-figur-20261214'],
    7:[/(?:^|[?&])westhofen=classic(?:&|$)/.test(globalThis.location?.search||'')
      ?'assets/westhofen/westhofen-memorial-style2-v4.webp?v=westhofen-tafeln-20261214'
      :'assets/westhofen/westhofen-memorial-style2-v5.webp?v=westhofen-overhaul-20261228'],
    8:['assets/witten-heven/denkmal-anlage-v3.webp?v=heven-kreuz-20261214'],
    9:[
      'assets/harkortberg/harkortturm-v3.webp',
      'assets/harkortberg/see-wiese-v3.webp',
      'assets/harkortberg/baum-v2.webp',
      'assets/harkortberg/busch-v2.webp',
      'assets/harkortberg/terrasse-v3.webp',
      'assets/harkortberg/bank-v2.webp'
    ],
    12:["assets/gutschede/grotte.webp", "assets/style2-pilot-v1/environment/ground/forest_floor.webp", "assets/blankenstein/krone-user-v3.webp", "assets/blankenstein/baumstamm-user-v3.webp", "assets/blankenstein/farn-user-v3.webp", "assets/gutschede/ascheling-idle-strip.webp", "assets/gutschede/ascheling-walk-strip.webp", "assets/gutschede/ascheling-attack-strip.webp", "assets/gutschede/ascheling-hit-strip.webp", "assets/gutschede/ascheling-death-strip.webp", "assets/gutschede/kettling-idle-strip.webp", "assets/gutschede/kettling-walk-strip.webp", "assets/gutschede/kettling-attack-strip.webp", "assets/gutschede/kettling-hit-strip.webp", "assets/gutschede/kettling-death-strip.webp", "assets/gutschede/glockling-idle-strip.webp", "assets/gutschede/glockling-walk-strip.webp", "assets/gutschede/glockling-attack-strip.webp", "assets/gutschede/glockling-hit-strip.webp", "assets/gutschede/glockling-death-strip.webp", "assets/gutschede/geisterhirsch-idle-strip.webp", "assets/gutschede/geisterhirsch-walk-strip.webp", "assets/gutschede/geisterhirsch-attack-strip.webp", "assets/gutschede/geisterhirsch-hit-strip.webp", "assets/gutschede/geisterhirsch-death-strip.webp", "assets/gutschede/waldwyrm-idle-strip.webp", "assets/gutschede/waldwyrm-walk-strip.webp", "assets/gutschede/waldwyrm-attack-strip.webp", "assets/gutschede/waldwyrm-hit-strip.webp", "assets/gutschede/waldwyrm-death-strip.webp","assets/gutschede/dgm1-relief.webp","assets/style2-pilot-v1/environment/ground/earth_damp.webp"],
    11:[
      'assets/blankenstein/burg-user-v3.webp',
      'assets/blankenstein/ruhrtal-style2.webp',
      'assets/harkortberg/baum-v2.webp',
      'assets/harkortberg/busch-v2.webp',
      'assets/style2-pilot-v1/environment/ground/forest_floor.webp',
      'assets/blankenstein/pflaster-user-v3.webp',
      'assets/reference-ground-v3/churchyard_cobble.webp',
      'assets/blankenstein/ringtor-user-v3.webp',
      'assets/blankenstein/steinbau-user-v3.webp',
      'assets/blankenstein/spawn-portal-user-v3.webp',
      'assets/blankenstein/farn-user-v3.webp',
      'assets/blankenstein/krone-user-v3.webp',
      'assets/blankenstein/baumstamm-user-v3.webp'
    ]
  };
  const walk='assets/enemies/walk-style2.webp?v=enemyv3-20261121';
  const common=['assets/scenery-style2.webp?v=style2a1',walk];
  function entry(url){
    const old=entries.get(url);
    if(old?.status==='failed'&&Date.now()-old.failedAt>5000)entries.delete(url);
    else if(old)return old;
    const img=new Image();img.decoding='async';
    const cdn=globalThis.TD2CdnMap?.resolve(url)||{url,fallback:null};
    // Heven CDN sprites enter the gameplay canvas. Request anonymous CORS
    // before src, so these images do not themselves taint canvas readback.
    if(cdn.fallback&&url.startsWith('assets/witten-heven/'))img.crossOrigin='anonymous';
    let localRetry=!!cdn.fallback;
    // Same 84 silhouettes and alpha mask. Reuse this entry and its level owners.
    let walkRetry=url===walk;
    const current={img,status:'loading',promise:null,url};
    current.promise=new Promise(resolve=>{
      let settled=false;
      const finish=ok=>{
        if(settled)return;settled=true;
        current.status=ok?'ready':'failed';if(!ok)current.failedAt=Date.now();
        resolve(ok?img:null);
        if(current.releaseWhenReady&&!isOwned(url))evict(url,current);
      };
      const retryLocal=()=>{
        if(localRetry){localRetry=false;img.src=cdn.fallback;return true;}
        if(walkRetry){walkRetry=false;img.src='assets/enemies/walk-v1.webp?v=walk1';return true;}
        return false;
      };
      img.onload=async()=>{
        if(!img.naturalWidth){if(!retryLocal())finish(false);return;}
        try{if(typeof img.decode==='function')await img.decode();finish(img.naturalWidth>0);}
        catch{if(!retryLocal())finish(false);}
      };
      img.onerror=()=>{if(!retryLocal())finish(false);};
      img.src=cdn.url;
      if(img.complete&&img.naturalWidth)img.onload();
    });
    entries.set(url,current);return current;
  }
  function get(url){return entry(url).img;}
  function ready(url){const current=entry(url);return current.status==='ready'?current.img:null;}
  function load(url){return entry(url).promise;}
  function isOwned(url){for(const urls of groups.values())if(urls.has(url))return true;return false;}
  function evict(url,value){value.img.onload=null;value.img.onerror=null;value.img.src='';entries.delete(url);}
  function retain(group,urls){
    const owned=groups.get(group)||new Set();
    for(const url of urls){owned.add(url);entry(url);}
    groups.set(group,owned);
    return Promise.all([...owned].map(load));
  }
  function release(group){
    const released=groups.get(group);
    groups.delete(group);
    if(!released)return;
    for(const url of released){
      if(isOwned(url))continue;
      const value=entries.get(url);if(!value)continue;
      if(value.status==='loading'){value.releaseWhenReady=true;continue;}
      evict(url,value);
    }
  }
  function level(n,group='level:'+n){
    // Phase 6 uses the scenery sheet only where the procedural polish pass is absent.
    const scenery=n===8||(n<8&&!globalThis.DenkmalMapPolish?.drawGround);
    return retain(group,[...(scenery?common:[walk]),...(levelAssets[n]||[])]);
  }
  function status(url){return entries.get(url)?.status||'unrequested';}
  globalThis.DenkmalAssets={get,ready,load,retain,release,level,status,levelAssets};
})();
