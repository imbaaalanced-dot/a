/* TD2 startup cover: one artwork, bounded asset wait, DOM-ready handoff. */
(() => {
  'use strict';
  const screen=document.getElementById('td2Loading');
  if(!screen)return;
  const image=document.getElementById('td2LoadArt');
  const bar=document.getElementById('td2LoadBar');
  const label=document.getElementById('td2LoadPercent');
  const status=document.getElementById('td2LoadStatus');
  const track=document.getElementById('td2LoadTrack');
  const mobileQuery='(max-width:700px)';
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const art=image?.getAttribute('data-td2-asset') || 'assets/loading/kim-marcel-loading-v8.webp';
  const desktop='assets/menu/memorial-yard-v4.webp?v=menu-v4a1';
  const mobile='assets/menu/memorial-yard-mobile-v4.webp?v=menu-v4a1';
  const crest='assets/menu/crest-v4.webp?v=menu-v4a1';
  const fallbackUrl=()=>window.matchMedia(mobileQuery).matches?mobile:desktop;
  const sceneUrl=()=>window.matchMedia('(orientation: portrait)').matches
    ? 'assets/menu/v095-gen/menu-bg-portrait.webp' : 'assets/menu/v095-gen/menu-bg-landscape.webp';
  let character='marcel';
  try {
    const saved=JSON.parse(localStorage.getItem('denkmal-preferences-v1')??'null');
    if(saved?.data?.character==='marcel'||saved?.data?.character==='kim')character=saved.data.character;
    else if(localStorage.getItem('denkmal-character')==='kim')character='kim';
  }catch{}
  const portrait=globalThis.TD2CanonicalHeroArt?.[character]?.portrait ||
    'assets/menu/v5-avatars/'+(character==='kim'?'kim-marksman-v6.webp':'marcel-guardian-v7.webp');
  const urls=[...new Set([art,sceneUrl(),crest,portrait])];
  const requests=new Map();
  let finished=0,failed=0,domReady=false,closed=false,locked=null,ownedInert=false;
  const total=urls.length+1;
  function paint(){
    if(closed)return;
    const pct=Math.floor(100*(finished+Number(domReady))/total);
    if(bar)bar.style.width=pct+'%';
    if(label)label.textContent=pct+'%';
    track?.setAttribute('aria-valuenow',String(pct));
    if(status)status.textContent=finished===urls.length&&!domReady?'Menü wird vorbereitet …':
      failed?'Startgrafiken werden geladen · Ersatzdarstellung verfügbar':'Startgrafiken werden geladen …';
  }
  function load(url){
    if(requests.has(url))return requests.get(url);
    const promise=Promise.resolve().then(()=>{
      if(globalThis.DenkmalAssets?.load)return globalThis.DenkmalAssets.load(url);
      return new Promise(resolve=>{
        const item=new Image();let done=false;
        const settle=ok=>{if(done)return;done=true;resolve(ok?item:null);};
        item.onload=()=>settle(item.naturalWidth>0);
        item.onerror=()=>settle(false);
        item.decoding='async';item.src=url;
        if(item.complete&&item.naturalWidth)settle(true);
      });
    }).catch(()=>null);
    requests.set(url,promise);return promise;
  }
  function applyFallback(){
    const url=fallbackUrl();
    const node=document.querySelector?.(url===mobile?'.menu-scene-mobile':'.menu-scene img:not(.menu-scene-mobile)');
    if(node)load(url).then(asset=>{if(asset&&fallbackUrl()===url)node.src=asset.src||url;});
  }
  function applyScene(){
    const url=sceneUrl();
    load(url).then(asset=>{
      if(url!==sceneUrl())return;
      const panel=document.getElementById('startScreen');
      if(!asset){
        panel?.classList.remove?.('td2-backdrop-ready');
        panel?.style.removeProperty?.('--td2-menu-bg');
        return applyFallback();
      }
      if(!panel?.style.setProperty)return;
      panel.style.setProperty('--td2-menu-bg','url("'+url+'")');
      panel.classList.add('td2-backdrop-ready');
    });
    const menuCrest=document.querySelector?.('.menu-crest');
    if(menuCrest)load(crest).then(asset=>{if(asset)menuCrest.src=asset.src||crest;});
  }
  const dom=new Promise(resolve=>{
    function ready(){
      domReady=true;
      locked=document.getElementById('app')||document.getElementById('startScreen');
      if(locked&&!locked.hasAttribute('inert')){locked.setAttribute('inert','');ownedInert=true;}
      const version=document.getElementById('td2LoadVersion');
      const value=document.querySelector?.('meta[name="application-version"]')?.content;
      if(version&&value)version.textContent=value;
      applyScene();window.addEventListener?.('resize',applyScene);
      paint();resolve();
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});
    else ready();
  });
  const assets=Promise.all(urls.map(url=>load(url).then(asset=>{
    finished++;if(!asset)failed++;
    if(!closed&&url===art&&asset&&image){
      image.src=asset.src||url;screen.classList.add('td2-art-ready');
    }
    paint();return asset;
  })));
  function close(immediate=false){
    if(closed)return;closed=true;
    if(ownedInert)locked?.removeAttribute('inert');
    screen.classList.add('td2-loaded');
    if(immediate||reduced)screen.remove();
    else setTimeout(()=>screen.remove(),330);
  }
  async function run(){
    let timer;
    const ready=await Promise.race([assets.then(()=>true),new Promise(resolve=>{timer=setTimeout(()=>resolve(false),15000);})]);
    clearTimeout(timer);
    await dom;
    if(!ready&&!document.getElementById('startScreen')?.classList.contains?.('td2-backdrop-ready'))applyFallback();
    if(status)status.textContent=!ready?'Menü öffnen · weitere Grafiken laden':failed?'Menü öffnen · Ersatzgrafiken aktiv':'Startgrafiken geladen';
    close();
  }
  // The scene pass runs only on selection. Keep the menu interactive until a
  // request lasts long enough to show the cover, and scope progress to that request.
  let currentMap=null;
  function cancelMap(){
    currentMap?.cancel();
    currentMap=null;
  }
  async function prepareMap(level,mode,actor,group,enter){
    const assets=globalThis.DenkmalAssets;
    cancelMap();
    const token={};
    const cancelled=new Promise(resolve=>{token.cancel=()=>resolve(null);});
    currentMap=token;
    const cover=screen.cloneNode(true);
    cover.classList.remove('td2-loaded');
    const caption=cover.querySelector('#td2LoadStatus');
    caption.textContent='Karte wird vorbereitet …';
    const progress=cover.querySelector('#td2LoadTrack');
    const fill=cover.querySelector('#td2LoadBar');
    const percent=cover.querySelector('#td2LoadPercent');
    function update(value){
      progress.setAttribute('aria-valuenow',String(value));
      fill.style.width=percent.textContent=value+'%';
    }
    update(0);
    const reveal=setTimeout(()=>{
      if(currentMap===token)document.body.append(cover);
    },180);
    let deadline,remoteDeadline,entering=false;
    try{
      const hero=globalThis.TD2HeroSideAssets[actor];
      const enemies=globalThis.DenkmalEnemyAnimations;
      const art=globalThis.DenkmalEnemyArtV5;
      const types=enemies.forLevel(level,mode);
      const urls=[
        hero.file,...(actor==='kim'
          ? [TD2CanonicalHeroArt.kim.portrait,TD2CanonicalHeroArt.kim.arrow,TD2CanonicalHeroArt.kim.impact]
          : Object.values(hero.sheets)),
        ...globalThis.V2Expansion.sceneUrls(level),
        ...enemies.actionUrls(types.local,level),
        ...art.poseUrls(types.poses),
        ...globalThis.UserStyle2Towers.projectileUrls()
      ];
      if(globalThis.UserStyle2Towers.enabled){
        for(const kind of ['bow','cannon','mage'])urls.push(globalThis.Style2ImpactsV4.impactUrl(kind));
      }
      if(level===7)urls.push(...globalThis.DenkmalBossFX.urls());
      if(level===8)urls.push(...globalThis.DenkmalWittenHevenArt.sceneUrls());
      // A partial strip set would switch the same enemy between two styles.
      // Choose a complete set once, then keep it until the next level starts.
      let offline=[];
      async function prepareEnemies(){
        await Promise.race([
          cancelled,art.preload(types.remote),
          new Promise(resolve=>{remoteDeadline=setTimeout(resolve,2500);})
        ]);
        if(currentMap!==token)return;
        offline=types.remote.filter(type=>!art.decoded(type));
        if(!offline.length)return;
        const extra=enemies.actionUrls(offline,level);
        urls.push(...extra);
        await assets.retain(group,extra);
      }
      const tasks=[
        level<=8?globalThis.DenkmalTerrain.load():null,
        assets.level(level,group),
        assets.retain(group,urls),
        globalThis.HeroSaga.walkAtlas(actor)?.decode?.(),
        globalThis.TD2TowerArt.preload(mode==='campaign'),
        globalThis.DenkmalBarracks.preload(),
        globalThis.TD2RiftArt.preload(),
        prepareEnemies()
      ];
      if(actor==='marcel')tasks.push(globalThis.DenkmalCombatFX.preloadStaff());
      if(level===3)tasks.push(globalThis.KirchendeArt.load());
      if(level>=4&&level<=7)tasks.push(globalThis.KirchendeArt.loadEnvironment());
      if(level===4)tasks.push(globalThis.DenkmalChurch.preload());
      if(level===5)tasks.push(globalThis.DenkmalHohensyburgArt.preload());
      let done=0;
      const ready=Promise.allSettled(tasks.map(task=>Promise.resolve(task).finally(()=>{
        update(Math.floor(++done*100/tasks.length));
      })));
      const completed=await Promise.race([cancelled,ready,new Promise(resolve=>{
        deadline=setTimeout(()=>resolve(null),10000);
      })]);
      if(currentMap!==token)return;
      // Optional graphics must never veto a start. beginLevel still checks
      // required monument images and preserves the previous screen until ready.
      if(!completed)console.warn('Weitere Grafiken laden im Hintergrund');
      entering=true;
      if(enter()){
        enemies.useLocal(offline);
        assets.retain('level:'+level,urls);
      }
    }catch(error){
      if(entering)throw error;
      if(currentMap!==token)return;
      console.warn('Grafikvorbereitung unvollständig',error);
      enter();
    }finally{
      clearTimeout(deadline);
      clearTimeout(remoteDeadline);
      clearTimeout(reveal);
      cover.remove();
      assets?.release?.(group);
      if(currentMap===token)currentMap=null;
    }
  }
  prepareMap.cancel=cancelMap;
  if(typeof HTMLImageElement!=='undefined')globalThis.TD2PrepareMap=prepareMap;
  // The menu module handles only secondary panels when this loader owns the scene.
  globalThis.TD2MenuSceneManaged=true;
  run().catch(()=>close(true));
})();
