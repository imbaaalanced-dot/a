(() => {
  'use strict';
  const saga = globalThis.HeroSaga;
  const campaign = globalThis.DenkmalLevels;
  const campaign20 = globalThis.DenkmalCampaign20; // Only the 20-wave campaign build loads this planner.
  const fx = globalThis.DenkmalCombatFX;
  const kirchende = globalThis.KirchendeCombat;
  document.addEventListener('pointerdown',()=>{fx.unlock();fx.mute(!audioOn);});
  document.addEventListener('keydown',()=>{fx.unlock();fx.mute(!audioOn);});
  document.addEventListener('click',()=>{fx.unlock();fx.mute(!audioOn);},true);
  document.addEventListener('click',event=>{
    const button=event.target?.closest?.('#startScreen button, #pauseScreen button, #startScreen summary');
    if(button&&!button.disabled&&!['menuSoundBtn','menuVolumeBtn','pauseSoundBtn'].includes(button.id))
      fx.sfx?.('uiClick');
  });
  const canvas = document.getElementById('game');  const ctx = canvas.getContext('2d', {alpha:false});
  const mobileRender=matchMedia('(pointer:coarse)').matches;
  globalThis.DenkmalMobileRender=mobileRender;
  const atlas = new Image();
  const monumentImage = new Image();
  monumentImage.src = 'assets/monument-level1-style2.webp';
  const hellscape = new Image();
  const art = {};
  atlas.src = 'assets/asset-atlas-style2.webp?v=style2a1';
  // All six maps render their own ground; do not decode the unused 1254px legacy terrain.
  const WORLD_W=3072,WORLD_H=3072;
  let zoom=.56,zoomMode='wide',graphicsMode='auto',volume=1;
  // Adaptive Grafikstufen: 'high' | 'medium' | 'low'. Der Modus 'auto' passt die Stufe
  // anhand der gemessenen Bildrate an; Hysterese und Abklingzeit verhindern ständiges Umschalten.
  let qualityTier=mobileRender?'low':'high';
  const QUALITY_MONITOR={emaFps:60,lowSince:0,highSince:0,cooldownUntil:0,MIN_FPS:45,UP_FPS:57,DOWN_HOLD:4,UP_HOLD:8,COOLDOWN:15};
  function qualityFloor(){return mobileRender?'low':'low';}
  function qualityCeil(){return mobileRender?'low':'high';}
  function applyQualityTier(next){qualityTier=next;resize(false);}
  function advanceQualityMonitor(frameSeconds){
    if(graphicsMode!=='auto'||reducedMotion||frameSeconds<=0)return qualityTier;
    const now=time;
    QUALITY_MONITOR.emaFps+=((1/frameSeconds)-QUALITY_MONITOR.emaFps)*.1;
    if(now<QUALITY_MONITOR.cooldownUntil)return qualityTier;
    const ema=QUALITY_MONITOR.emaFps;
    if(ema<QUALITY_MONITOR.MIN_FPS){QUALITY_MONITOR.highSince=0;if(!QUALITY_MONITOR.lowSince)QUALITY_MONITOR.lowSince=now;if(now-QUALITY_MONITOR.lowSince>=QUALITY_MONITOR.DOWN_HOLD&&qualityTier!=='low'){QUALITY_MONITOR.cooldownUntil=now+QUALITY_MONITOR.COOLDOWN;QUALITY_MONITOR.lowSince=0;applyQualityTier(qualityTier==='high'?'medium':'low');}}
    else if(ema>QUALITY_MONITOR.UP_FPS){QUALITY_MONITOR.lowSince=0;if(!QUALITY_MONITOR.highSince)QUALITY_MONITOR.highSince=now;if(now-QUALITY_MONITOR.highSince>=QUALITY_MONITOR.UP_HOLD&&qualityTier!==qualityCeil()){QUALITY_MONITOR.cooldownUntil=now+QUALITY_MONITOR.COOLDOWN;QUALITY_MONITOR.highSince=0;applyQualityTier(qualityTier==='low'?'medium':'high');}}
    else{QUALITY_MONITOR.lowSince=0;QUALITY_MONITOR.highSince=0;}
    return qualityTier;
  }
  function setGraphicsPreference(mode){graphicsMode=mode;qualityTier=mode==='high'?'high':mode==='low'?'low':mobileRender?'low':'high';QUALITY_MONITOR.emaFps=60;QUALITY_MONITOR.lowSince=0;QUALITY_MONITOR.highSince=0;QUALITY_MONITOR.cooldownUntil=0;savePreference('graphics',graphicsMode);graphicsLabel();resize(false);}
  function portraitLayout(){return H>W;}
  function zoomForMode(){
    if(zoomMode==='wide')return portraitLayout()?.46:(mobileRender?.50:.52);
    return portraitLayout()?.54:(mobileRender?.58:.62);
  }
  atlas.onload = () => {
    const cut = (name,x,y,w,h,threshold=44) => {
      const c=document.createElement('canvas');c.width=w;c.height=h;
      const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(atlas,x,y,w,h,0,0,w,h);
      const im=q.getImageData(0,0,w,h),d=im.data;
      for(let i=0;i<d.length;i+=4){const lum=(d[i]+d[i+1]+d[i+2])/3;if(lum<threshold){d[i+3]=Math.max(0,Math.min(255,(lum-18)/(threshold-18)*255))}}
      q.putImageData(im,0,0);art[name]=c;
    };
    cut('monument',22,76,390,425,44);
    cut('infantry',795,35,66,90);cut('archer',797,121,70,84);cut('brute',918,205,104,95);cut('boss',795,397,130,132);
  };
  const $ = id => document.getElementById(id);
  const ui = { wave:$('wave'), playerHp:$('playerHp'), playerHpText:$('playerHpText'), monumentHp:$('monumentHp'), monumentHpText:$('monumentHpText'), essence:$('essence'), towerCount:$('towerCount'), towerMax:$('towerMax'), waveProgress:$('waveProgress'), enemyCount:$('enemyCount'), objectiveText:$('objectiveText'), storyText:$('storyText'), toast:$('toast'), start:$('startScreen'), perk:$('perkScreen'), perkGrid:$('perkGrid'), gameover:$('gameover'), gameoverStats:$('gameoverStats'),bossHud:$('bossHud'),bossHp:$('bossHp') };
  const uiCache=new WeakMap();
  function setText(el,value){value=String(value);if(uiCache.get(el)!==value){el.textContent=value;uiCache.set(el,value);}}
  function setWidth(el,value){if(uiCache.get(el)!==value){el.style.width=value;uiCache.set(el,value);}}
  function setHidden(el,hidden){const key='h'+hidden;if(uiCache.get(el)!==key){el.classList.toggle('hidden',hidden);uiCache.set(el,key);}}
  function setDisabled(el,disabled){disabled=!!disabled;if(el.disabled!==disabled)el.disabled=disabled;}
  let W=0,H=0,dpr=1,last=0,time=0,state='start',audioOn=true,shake=0,hitStop=0,toastTimer=0,tutorialActive=false,tutorialPending=false,tutorialStepIndex=0,speedMultiplier=1,levelLoadRequest=0;
  let keys={}, mouse={x:0,y:0}, touch={x:0,y:0}, facing={x:0,y:-1}, moveIntent={x:0,y:0}, hudClock=0,camera={x:0,y:0},cameraLeadState={x:0,y:0};
  let telemetryOn=false,telemetryFrames=0,telemetryLast=0,telemetryFps=0;
  let adaptiveScale=1,adaptivePrevious=0,adaptiveWindowMs=0,adaptiveWindowFrames=0,adaptiveLastChange=0,adaptiveFastWindows=0;
  const frameSamples=new Float32Array(120),frameSorted=new Float32Array(120);
  let frameCount=0,frameCursor=0,framePrevious=0;
  let simulationTimeTotal=0,drawTimeTotal=0,simulationSamples=0,drawSamples=0;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // A tester-only preview must not unlock or complete campaign chapters in shared localStorage.
  const viewDepth=globalThis.Style2Phase6?.depth||1;
  const alpha8Preview=!!globalThis.location?.pathname?.includes('/v4.1.0/')||!!globalThis.location?.pathname?.includes('/v4-alpha8/')||!!globalThis.location?.pathname?.includes('/v4-alpha9/');
  const style2Preview=alpha8Preview||!!globalThis.location?.pathname?.includes('/v4-style2-phase6/')||!!globalThis.location?.pathname?.includes('/v4-style2/')||!!globalThis.location?.pathname?.includes('/v4-style2-cannon/')||!!globalThis.location?.pathname?.includes('/v4-style2-towers/')||!!globalThis.location?.pathname?.includes('/v4-style2-maps/')||!!globalThis.location?.pathname?.includes('/v4-style2-phase7/')||!!globalThis.location?.pathname?.includes('/v4-style2-reference/')||!!globalThis.location?.pathname?.includes('/v4-20261018/');
  const level4Preview=style2Preview||!!globalThis.location?.pathname?.includes('/v4-level4/');
  const level5Preview=style2Preview||!!globalThis.location?.pathname?.includes('/v4-level5/');
  const enabledTowers=new Set(['bow','cannon','mage','rift','barracks']);
  const towerRoles={
    bow:{label:'PRÄZISION',icon:'➶'},
    cannon:{label:'FLÄCHE',icon:'✹'},
    mage:{label:'KONTROLLE',icon:'✦'},
    rift:{label:'KETTE',icon:'ϟ'},boomerang:{label:'RÜCKFLUG',icon:'↶'},barracks:{label:'VERTEIDIGUNG',icon:'⚔'}
  };
  let inventoryReturn='start';
  let storage;try{storage=localStorage;}catch{}
  // Separate test preference. Do not import the obsolete td2_developer_mode_enabled flag.
  const developerStorageKey='td2-developer-mode-v2';
  // Normal play is the default; only an explicitly enabled developer preference opts in.
  let developerMode=false,developerToastTimer=0;
  try{developerMode=storage?.getItem(developerStorageKey)==='enabled';}catch{}
  const preferenceKey='denkmal-preferences-v1',preferenceVersion=1;
  const preferenceDefaults={character:'marcel',graphics:'auto',zoom:'wide',sound:true,telemetry:false,tutorialSeen:false,volume:1};
  const validPreferences=p=>!!p&&typeof p==='object'&&!Array.isArray(p)&&['marcel','kim'].includes(p.character)&&['auto','low','high'].includes(p.graphics)&&['wide','standard'].includes(p.zoom)&&typeof p.sound==='boolean'&&typeof p.telemetry==='boolean'&&typeof p.tutorialSeen==='boolean'&&(!('volume' in p)||[1,.7,.4].includes(p.volume));
  const preferenceStore=globalThis.DenkmalPersistence.create(storage);
  const preferenceLoaded=preferenceStore.load(preferenceKey,preferenceVersion,preferenceDefaults,validPreferences,s=>{
    const character=s.getItem('denkmal-character'),graphics=s.getItem('denkmal-graphics'),zoom=s.getItem('denkmal-zoom');
    return {character:character==='kim'?'kim':'marcel',graphics:['auto','low','high'].includes(graphics)?graphics:'auto',zoom:['wide','standard'].includes(zoom)?zoom:'wide',sound:s.getItem('denkmal-sound')!=='off',telemetry:s.getItem('denkmal-telemetry')==='on',tutorialSeen:s.getItem('td2-v4-intro-tutorial')==='done'};
  });
  const preferences=preferenceLoaded.value;
  function savePreference(key,value){preferences[key]=value;return preferenceStore.save(preferenceKey,preferenceVersion,preferences,validPreferences);}
  audioOn=preferences.sound;volume=[1,.7,.4].includes(preferences.volume)?preferences.volume:1;const mixer=globalThis.DenkmalAudio;
  if(mixer?.hasSavedMix())audioOn=!mixer.settings().muted;
  else fx.setVolume?.(volume);
  mixer?.mute(!audioOn,false);
  const voiceVolume=()=>mixer?mixer.settings().master*mixer.settings().voices:volume;
  globalThis.TD2_AUDIO_VOLUME=voiceVolume();graphicsMode=preferences.graphics;qualityTier=graphicsMode==='high'?'high':graphicsMode==='low'?'low':mobileRender?'low':'high';zoomMode=preferences.zoom;telemetryOn=preferences.telemetry;
  const lootModel=globalThis.DenkmalLoot.create({storage,canManage:()=>state==='inventory'&&inventoryReturn==='start',getHero:()=>state==='inventory'&&inventoryReturn!=='start'?(game?.hero.character||selectedCharacter):selectedCharacter});
  if(lootModel.profile.level2&&!campaign.unlocked)campaign.unlock();
  if(campaign.unlocked&&!lootModel.profile.level2)lootModel.unlockLevel();
  const lootUI=globalThis.DenkmalLootUI?.create(lootModel,{editable:()=>inventoryReturn==='start',getHero:()=>inventoryReturn==='start'?selectedCharacter:game?.hero.character,onSelectHero:character=>chooseCharacter(character),onClose:()=>closeInventory(),onImport:()=>{if(lootModel.profile.level2)campaign.unlock();menuStatus();}});
  const towerSpecs={
    boomerang:{name:'BUMERANGTURM',cost:48,damage:8,rate:1.75,range:265,color:'#d9b976'},
    bow:{name:'BOGENTURM',cost:25,damage:12,rate:.50,range:300,color:'#d4b879'},
    cannon:{name:'KANONENTURM',cost:35,damage:34,rate:1.15,range:275,color:'#d7a16c',splash:64},
    ballista:{name:'BALLISTATURM',cost:45,damage:45,rate:1.42,range:300,color:'#e8d9ae'},
    mage:{name:'MAGIETURM',cost:46,damage:17,rate:.68,range:282,color:'#69bfff',slow:.58,slowDuration:1.6},
    mortar:{name:'LAVAMÖRSER',cost:62,damage:34,rate:1.55,range:330,color:'#ff7446',splash:74},
    rift:{name:'RIFTLANZE',cost:58,damage:21,rate:.46,range:292,color:'#ee58ff',chain:2},
    barracks:{name:'KASERNE',cost:55,damage:0,rate:999,range:140,color:'#9b8060'},
    shrine:{name:'WÄCHTERSCHREIN',cost:58,damage:13,rate:.62,range:240,color:'#7ee5d7',heal:2.2}
  };
  // Enemy pressure pass: stronger archetypes instead of indiscriminate tower nerfs.
  const enemySpecs={
    ...globalThis.FlightEnemies?.specs,
    rootrunner:{hp:40.5,speed:89.1,damage:10,r:11,bounty:3},
    stoneguard:{hp:175,speed:34.5,damage:27,r:20,bounty:5,armor:.35},
    mistcaller:{hp:54,speed:56.1,damage:11,r:14,bounty:5},
    uprooted:{hp:1248,speed:22.75,damage:52,r:40,bounty:45,attackRange:140,attackCooldown:6},
    wraith:{hp:54,speed:66,damage:13,r:12,bounty:2},
    runner:{hp:38,speed:106,damage:10,r:10,bounty:2},
    brute:{hp:125,speed:46,damage:27,r:18,bounty:3},
    archer:{hp:64,speed:51,damage:13,r:12,bounty:3,attackRange:170,attackCooldown:1.10},
    guardian:{hp:165,speed:38,damage:21,r:17,bounty:4,armor:.32},
    sapper:{hp:88,speed:58,damage:38,r:14,bounty:4,focusMonument:true,attackCooldown:1.05},
    boss:{hp:1040,speed:35,damage:52,r:34,bounty:35,attackCooldown:.74}
  };
  const waveSizes=[0,9,12,15,18,21,23,26,29];
  function campaign20Plan(wave){return game?.mode==='campaign'&&campaign20?.describe(game.level,wave,'campaign')||null;}
  function campaignWaveLabel(wave){return campaign20Plan(wave)?.localWave??wave;}
  // Avoid the old abrupt 8 -> 9 jump while increasing endless pressure.
  function waveSize(wave){if(inPortal())return portalRun.section===3&&portalRun.waveInSection===2?12:10+portalRun.section*3;const p=campaign20Plan(wave);if(p)return p.count;const opening=game?.level===5?globalThis.DenkmalHohensyburg.campaignWave(wave,game.mode):game?.level===7?globalThis.DenkmalWesthofen.campaignWave(wave,game.mode):game?.level===8?globalThis.DenkmalWittenHeven.campaignWave(wave,game.mode):null;return opening?.count??(waveSizes[wave]||Math.min(48,30+(wave-8)*3));}
  function enemyTypeForSpawn(wave,index){
    const p=campaign20Plan(wave);if(p)return campaign20.enemyType(game.level,wave,index,'campaign');
    if(game?.mode==='campaign-pilot'){if(wave===8&&index===0)return 'boss';const pool=['wraith','runner',...(wave>=3?['archer']:[]),...(wave>=6?['guardian','sapper']:[])];return pool[index%pool.length];}
    if(inPortal()){if(portalRun.section===3&&portalRun.waveInSection===2&&index===0)return 'boss';const pool=portalRun.section===1?['wraith','wraith','runner']:portalRun.section===2?['wraith','runner','archer']:['wraith','guardian','archer'];return pool[index%pool.length];}

    if(game?.level===6)return globalThis.DenkmalGoethe.enemyType(wave,index);
    if(game?.level===7)return globalThis.DenkmalWesthofen.enemyType(wave,index,game.mode);
    if(game?.level===8)return globalThis.DenkmalWittenHeven.enemyType(wave,index,game.mode);
    if(game?.level===5)return globalThis.DenkmalHohensyburg.enemyType(wave,index,game.mode);
    if(game?.level===4){
      if(wave===16&&index===0)return 'boss';
      const pool=['wraith','runner','guardian'];
      if(wave>=14)pool.push('archer');
      if(wave>=15)pool.push('sapper');
      return pool[(index+wave)%pool.length];
    }
    if(game?.level===3){if(wave===12&&index===0)return 'uprooted';const pool=['wraith','rootrunner'];if(wave>=10)pool.push('stoneguard');if(wave>=11)pool.push('mistcaller');return pool[index%pool.length];}
    if(wave===5&&index===0)return 'boss';
    const pool=['wraith'];
    if(wave>=2)pool.push('runner');
    if(wave>=3)pool.push('brute');
    if(wave>=4)pool.push('archer');
    if(wave>=6)pool.push('guardian');
    if(wave>=7)pool.push('sapper');
    return pool[(index+wave)%pool.length];
  }
  const wavePlans={
    1:{name:'ERSTE GLUT'},
    2:{name:'HETZJAGD',speed:{runner:1.14}},
    3:{name:'BRECHERSTURM',hp:{brute:1.12}},
    4:{name:'PFEILREGEN',cooldown:{archer:.82}},
    5:{name:'DER BELAGERER'},
    6:{name:'SCHILDWALL',armor:{guardian:.06}},
    7:{name:'SABOTAGE',speed:{sapper:1.15},damage:{sapper:1.12}},
    8:{name:'RISSSTURM',speedAll:1.06,damageAll:1.06}
  };
  const miniBossPlans=[
    {name:'MINI-BOSS · PANZERWACHE',miniBoss:true,hpAll:1.28,armorAll:.12,speedAll:.94},
    {name:'MINI-BOSS · BLUTSTURM',miniBoss:true,hpAll:1.14,damageAll:1.20,speedAll:1.08},
    {name:'MINI-BOSS · RISSJÄGER',miniBoss:true,hpAll:1.18,damageAll:1.12,cooldownAll:.78}
  ];
  function wavePlan(wave){
    if(inPortal())return {name:'PORTALREISE · ABSCHNITT '+portalRun.section};
    const p=campaign20Plan(wave);if(p)return {name:p.boss?(game.level===8?'DENKMAL-BOSS · DER PFEILERWÄCHTER':'DENKMAL-BOSS · KAPITEL '+game.level):'KAPITEL '+game.level+' · ANGRIFF '+p.localWave+'/20',speedAll:1};
    if(game?.mode==='campaign-pilot')return {name:wave<=2?'DIE SÜDFLANKE':wave<=5?'ZWEI FRONTEN':'VIER TORE',speedAll:1};
    if(game?.level===6)return {name:globalThis.DenkmalGoethe.waveName(wave)};
    if(game?.level===7)return {name:globalThis.DenkmalWesthofen.waveName(wave)};
    if(game?.level===8)return {name:globalThis.DenkmalWittenHeven.waveName(wave),...(globalThis.DenkmalWittenHeven.waveMods?.(wave,game.mode)||{})};
    if(game?.level===5)return {name:globalThis.DenkmalHohensyburg.waveName(wave)};
    if(game?.level===4&&wave<=16)return {name:{13:'SCHATTEN DES KIRCHHOFS',14:'NEBEL AM KIRCHWEG',15:'DIE LETZTE GLOCKE',16:'DER GRABWÄCHTER'}[wave]};
    if(game?.level===3&&wave<=12)return {name:{9:'DIE WURZELN ERWACHEN',10:'STEINWACHT',11:'NEBEL ÜBER KIRCHENDE',12:'DER ENTWURZELTE'}[wave]||'KIRCHENDER WACHT'};
    if(wavePlans[wave])return wavePlans[wave];
    if(wave>=12&&wave%4===0)return miniBossPlans[(Math.floor(wave/4)-3)%miniBossPlans.length];
    return {name:wave%2?'NACHTWACHT':'RISSWELLE',speedAll:1+Math.min(.12,Math.max(0,wave-8)*.01)};
  }
  const targetModes=['first','strongest','nearest','boss'];
  const targetLabels={first:'ERSTER',strongest:'STÄRKSTER',nearest:'NÄCHSTER',boss:'BOSS'};
  const enemyLabels={shadowwing:'SCHATTENFLÜGLER',gargoyle:'GARGOYLE',stormwing:'STURMGEIST',rootrunner:'WURZELLÄUFER',stoneguard:'STEINPANZER',mistcaller:'NEBELRUFER',uprooted:'DER ENTWURZELTE',wraith:'GEIST',runner:'LÄUFER',brute:'BRECHER',archer:'SCHÜTZE',guardian:'WÄCHTER',sapper:'SAPPEUR',boss:'BOSS'};
  function waveComposition(wave){
    const counts={};
    for(let i=0;i<waveSize(wave);i++){const type=enemyTypeForSpawn(wave,i);counts[type]=(counts[type]||0)+1;}
    return counts;
  }
  let bossVoiceSeen=0;
  function bossAhead(wave){const next=campaign20Plan(wave);if(next?.boss)return ' · BOSSWELLE!';if(next){for(let d=1;d<=5;d++){if(campaign20Plan(wave+d)?.boss)return ' · BOSS IN '+(d===1?'EINER WELLE':d+' WELLN');}}return '';}
  function readEndlessRecord(level){try{return Number(storage?.getItem('td2.endless.level'+level+'.record'))||0}catch{return 0}}
  function readPortalRecord(){try{return Number(storage?.getItem('td2.portal.record.section'))||0}catch{return 0}}
  function readRestoration(level){try{return Math.min(3,Number(storage?.getItem('td2.restoration.level'+level))||0)}catch{return 0}}
  function writeRestoration(level){try{const cur=readRestoration(level);if(cur<3)storage.setItem('td2.restoration.level'+level,String(cur+1))}catch{}}
  function writePortalRecord(section){try{const prev=readPortalRecord();if(section>prev)storage.setItem('td2.portal.record.section',String(section))}catch{}}
  function wavePreview(wave){return Object.entries(waveComposition(wave)).map(([type,count])=>`${count}× ${enemyLabels[type]||type.toUpperCase()}`).join(' · ');}
  function applyWavePlan(type,base,wave){
    const plan=wavePlan(wave);
    return {
      hp:(plan.hp?.[type]||1)*(plan.hpAll||1),
      speed:(plan.speed?.[type]||1)*(plan.speedAll||1),
      damage:(plan.damage?.[type]||1)*(plan.damageAll||1),
      armor:(plan.armor?.[type]||0)+(plan.armorAll||0),
      cooldown:(plan.cooldown?.[type]||1)*(plan.cooldownAll||1)
    };
  }
  const chapters=[
    {name:'DAS TOR DER ASCHE',note:'Die Asche trägt noch die Namen der Gefallenen.',until:3},
    {name:'DIE SCHLUCHT DER RISSEN',note:'Unter dem Basalt schlägt ein fremdes Licht.',until:7},
    {name:'DIE VERGLASTE KRONE',note:'Der Aschenkönig hat deine Spur aufgenommen.',until:Infinity}
  ];
  function clearInput(){keys={};touch={x:0,y:0};if(pointerId!==null&&stick.hasPointerCapture?.(pointerId)){try{stick.releasePointerCapture(pointerId);}catch{}}pointerId=null;activeTouchId=null;$('joystick').firstElementChild.style.transform='translate(0,0)';}
  function focusModal(el){touchContextUI?.close?.();clearInput();document.querySelectorAll('#app > :not(.modal)').forEach(n=>n.inert=true);if(el.id==='startScreen')$(menuPanel==='home'?'menuCampaignBtn':'menuBackBtn').focus();else el.querySelector('button')?.focus();}
  function focusGame(){document.querySelectorAll('#app > :not(.modal)').forEach(n=>n.inert=false);canvas.focus({preventScroll:true});}
  function pauseGame(){if(state!=='playing'||tutorialActive)return;state='paused';touchContextUI?.close?.();clearInput();saga.stopVoice();$('pauseScreen').classList.remove('hidden');focusModal($('pauseScreen'));globalThis.DenkmalAudio?.pause(true);syncDeveloperPanel();updateUI();}
  function resumeGame(){if(state!=='paused')return;state='playing';globalThis.DenkmalAudio?.pause(false);$('pauseScreen').classList.add('hidden');last=performance.now();focusGame();updateUI();}
  function dodge(){if(state!=='playing'||tutorialActive||game.hero.dodgeCd>0)return;const h=game.hero;h.dodge=.18;h.dodgeCd=1.2*saga.stats(h).dodge;h.invuln=.35;h.dodgeX=facing.x;h.dodgeY=facing.y;spark(h.x,h.y,'#dbc07e',9);fx.sfx?.('dodge',h.character);}
  const rand=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

  let game,assetLevel=0;
  let selectedCharacter=preferences.character,runSerial=0;
  let originalIntroSlots=null;
  function reset(level=1,mode='campaign'){
    if(!originalIntroSlots)originalIntroSlots=campaign.levels[1].slots;campaign.levels[1].slots=mode==='campaign-pilot'?CampaignBalance.profile(1,{pilot:true}).slots:originalIntroSlots;
    clearInput();speedMultiplier=1;time=0;shake=0;hitStop=0;facing={x:1,y:0};moveIntent={x:0,y:0};cameraLeadState={x:0,y:0};
    const definition=campaign.levels[level];
    const firstWave=(mode==='campaign'?campaign20?.chapter(level)?.firstWave:null)??definition.firstWave;
    if(level===8&&campaign.configureHeven){
      // Keep old routes and pads in fresh endless; preserve the active map on continuation.
      if(campaign.configureHeven(mode==='campaign'&&campaign20?.chapter(8)?'campaign':'endless')){
        globalThis.DenkmalWittenHevenArt?.release?.();
      }
    }
    game={runId:(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+(++runSerial)+'-'+Math.random().toString(36).slice(2)),spawnSerial:0,level,mode,firstWave,wave:firstWave,elapsed:0,essence:definition.startEssence??(level===1?90:level===2?130:70),deathFx:[],selectedTower:'bow',developerRun:developerMode,developerDrops:false,developerLoot:null,kills:0,waveSpawned:0,waveKilled:0,waveTotal:0,spawnTimer:1.2,intermission:5,
      hero:{character:selectedCharacter,x:WORLD_W*.5+140,y:WORLD_H*.5+80,r:13,hp:100,maxHp:100,speed:205,damage:18,fireRate:.47,fireCd:0,range:340,dodgeCd:0,dodge:0,invuln:0,kind:'wand'},
      monument:{x:WORLD_W*.5,y:WORLD_H*.5,r:48,hp:mode==='portal'?500:Math.round(500*(1+.1*(mode==='campaign'||mode==='endless'?readRestoration(level):0))),maxHp:mode==='portal'?500:Math.round(500*(1+.1*(mode==='campaign'||mode==='endless'?readRestoration(level):0)))},
      enemies:[],militia:[],bullets:[],particles:[],damageTexts:[],loot:[],inventory:[],maxInventory:30,rewardedWaves:new Set(),towers:[],maxTowers:definition.maxTowers??(level===1?6:level===2?6:4)};
    game.waveTotal=waveSize(game.wave);
    if(mode==='campaign-pilot')game.maxTowers=6;
    saga.reset(game.hero,lootModel.snapshot(selectedCharacter));game.inventory=lootModel.view(selectedCharacter).bag;updateCamera();ui.perk.classList.add('hidden');ui.gameover.classList.add('hidden');selectTower('bow');updateUI();
  }
  function cameraLead(){
    const amount=mobileRender?44:72,magnitude=clamp(Math.hypot(moveIntent.x,moveIntent.y),0,1);
    if(magnitude<=.08)return {x:0,y:0};
    const scaled=(magnitude-.08)/.92,nx=moveIntent.x/magnitude,ny=moveIntent.y/magnitude;
    return {x:nx*amount*scaled,y:ny*amount*.68*scaled};
  }
  function openingCameraBias(){
    if(game?.level===8&&game.wave===game.firstWave&&game.intermission>0&&portraitLayout()){
      const reveal=clamp(game.intermission/2.25,0,1);
      return {x:-140*reveal,y:-320*reveal};
    }
    // Frame the church only during the chapter's opening build phase.
    if(!game||game.level!==4||game.wave!==game.firstWave||game.intermission<=0)return {x:0,y:0};
    const reveal=clamp(game.intermission/2.25,0,1);
    return portraitLayout()?{x:-280*reveal,y:-460*reveal}:{x:0,y:-340*reveal};
  }
  function updateCamera(dt=0){
    if(!game)return;
    const vw=W/zoom,vh=H/(zoom*viewDepth),focusY=portraitLayout()?(game.level===1?.46:.43):.5,targetLead=cameraLead(),opening=openingCameraBias();
    const alpha=dt>0?1-Math.exp(-dt*(mobileRender?9:11)):1;
    cameraLeadState.x+=(targetLead.x-cameraLeadState.x)*alpha;
    cameraLeadState.y+=(targetLead.y-cameraLeadState.y)*alpha;
    const lead=cameraLeadState;
    camera.x=vw>WORLD_W?(WORLD_W-vw)/2:clamp(game.hero.x+lead.x+opening.x-vw*.5,0,WORLD_W-vw);
    camera.y=vh>WORLD_H?(WORLD_H-vh)/2:clamp(game.hero.y+lead.y+opening.y-vh*focusY,0,WORLD_H-vh);
  }
  function screenToWorld(x,y){const rect=canvas.getBoundingClientRect();return {x:(x-rect.left)*W/rect.width/zoom+camera.x,y:(y-rect.top)*H/rect.height/(zoom*viewDepth)+camera.y};}
  function resize(pauseOnResize=true){
    W=innerWidth;H=innerHeight;
    const cap=graphicsMode==='high'?1.75:qualityTier==='high'?(mobileRender?1:1.5):qualityTier==='medium'?(mobileRender?.85:1.25):mobileRender?.70:.85;
    // A tall phone can otherwise allocate several million canvas pixels even at DPR 1.
    // Choose the buffer size when the viewport/mode changes; never resize it in the render loop.
    const pixelBudget=mobileRender?(qualityTier==='high'?1400000:qualityTier==='medium'?650000:320000):Infinity;
    dpr=Math.min(cap,devicePixelRatio||1,Math.sqrt(pixelBudget/Math.max(1,W*H)))*(graphicsMode==='auto'&&mobileRender?adaptiveScale:1);
    zoom=zoomForMode();$('app').classList.toggle('portrait',portraitLayout());
    const pixelWidth=Math.round(W*dpr),pixelHeight=Math.round(H*dpr);
    const bufferChanged=canvas.width!==pixelWidth||canvas.height!==pixelHeight;
    if(canvas.width!==pixelWidth)canvas.width=pixelWidth;
    if(canvas.height!==pixelHeight)canvas.height=pixelHeight;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingQuality=graphicsMode==='high'?'medium':'low';
    if(game){updateCamera();if(bufferChanged)draw();if(pauseOnResize&&state==='playing')pauseGame();}
  }

  function chapter(){return chapters.find(c=>game.wave<=c.until)||chapters.at(-1)}
  function setMapStatus(id,unlocked,completed=false){
    const button=$(id);if(!button)return;
    const available=unlocked||completed||developerMode;
    button.disabled=!available;
    const status=button.querySelector('[data-map-status]');
    const label=developerMode&&!unlocked&&!completed?'DEV · FREI':completed?'ABGESCHLOSSEN':available?'FREIGESCHALTET':'GESPERRT';
    if(status)status.textContent=label;
    button.setAttribute('aria-label',(button.querySelector('.map-copy strong')?.textContent||'Karte')+' · '+label.toLowerCase());
  }

  function menuStatus(){
    setMapStatus('startBtn',true,campaign.unlocked);
    setMapStatus('level2Btn',campaign.unlocked||alpha8Preview,lootModel.profile.level3);
    setMapStatus('level3Btn',lootModel.profile.level3||style2Preview,lootModel.profile.kirchendeCompleted);
    if(!developerMode&&style2Preview&&!lootModel.profile.level3){
      const label=$('level3Btn')?.querySelector('[data-map-status]');
      if(label)label.textContent='TESTVORSCHAU';
    }
    setMapStatus('level4Btn',lootModel.profile.kirchendeCompleted||level4Preview,campaign.level4Completed);
    if(!developerMode&&level4Preview&&!lootModel.profile.kirchendeCompleted){
      const label=$('level4Btn')?.querySelector('[data-map-status]');
      if(label)label.textContent='TESTVORSCHAU';
    }
    setMapStatus('level5Btn',campaign.level4Completed||level5Preview,campaign.level5Completed);
    if(!developerMode&&level5Preview&&!campaign.level4Completed){const label=$('level5Btn')?.querySelector('[data-map-status]');if(label)label.textContent='TESTVORSCHAU';}
    setMapStatus('level6Btn',campaign.level5Completed||campaign.level6Completed||style2Preview,campaign.level6Completed);
    if(!developerMode&&style2Preview&&!campaign.level5Completed){const label=$('level6Btn')?.querySelector('[data-map-status]');if(label)label.textContent='TESTVORSCHAU';}
    setMapStatus('level7Btn',campaign.level6Completed||campaign.level7Completed||style2Preview,campaign.level7Completed);
    if(!developerMode&&style2Preview&&!campaign.level6Completed){const label=$('level7Btn')?.querySelector('[data-map-status]');if(label)label.textContent='TESTVORSCHAU';}
    setMapStatus('level8Btn',campaign.level7Completed||campaign.level8Completed||style2Preview,campaign.level8Completed);
    if(!developerMode&&style2Preview&&!campaign.level7Completed){const label=$('level8Btn')?.querySelector('[data-map-status]');if(label)label.textContent='TESTVORSCHAU';}
    // The Chronik shows saved progress, not temporary developer/preview access.
    const completed=[campaign.unlocked,lootModel.profile.level3,lootModel.profile.kirchendeCompleted,
      campaign.level4Completed,campaign.level5Completed,campaign.level6Completed,campaign.level7Completed,campaign.level8Completed];
    completed.forEach((done,i)=>{
      const progress=$(i===0?'startBtn':`level${i+1}Btn`)?.dataset;
      const next=done?'complete':i===0||completed[i-1]?'open':'locked';
      if(progress&&progress.campaignProgress!==next)progress.campaignProgress=next;
    });
    setMapStatus('endless5Btn',campaign.level5Completed);
    setMapStatus('endless6Btn',campaign.level6Completed);
    setMapStatus('endless7Btn',campaign.level7Completed);
    setMapStatus('endless8Btn',campaign.level8Completed);
    setMapStatus('endless1Btn',campaign.unlocked);
    setMapStatus('endlessBtn',lootModel.profile.level3);
    setMapStatus('endless3Btn',lootModel.profile.kirchendeCompleted);
    setMapStatus('endless4Btn',campaign.level4Completed);
    const chapter=campaign.level8Completed?'Kampagne abgeschlossen':campaign.level7Completed?'Kapitel 8 · Witten-Heven spielbar':`Kampagne · Kapitel ${campaign.level6Completed?7:campaign.level5Completed?6:campaign.level4Completed?5:lootModel.profile.kirchendeCompleted?4:lootModel.profile.level3?3:campaign.unlocked?2:1} von 8`;
    $('menuCompactStatus').textContent=`${chapter} · Rucksack: ${lootModel.view(selectedCharacter).bag.length}/30${lootModel.view(selectedCharacter).overflow.length?' · '+lootModel.view(selectedCharacter).overflow.length+' weitere Gegenstände':''}`;
    $('menuStorageWarning').textContent=lootModel.status;
    $('menuStorageWarning').hidden=!lootModel.status;
    if($('collectionSummary'))$('collectionSummary').textContent=`${lootModel.view(selectedCharacter).bag.length} von 30 Plätzen belegt · ${lootModel.view(selectedCharacter).overflow.length} weitere Gegenstände · Ausrüstung im Hauptmenü wechseln`;
    if($('saveStatus'))$('saveStatus').textContent=lootModel.status||'Deine Beute und Ausrüstung werden auf diesem Gerät gespeichert.';
    $('levelProgress').textContent=campaign.level8Completed?'Heven verteidigt · Kampagne abgeschlossen · Endlosmodus für Level 8 freigeschaltet':campaign.level7Completed?'Westhofen verteidigt · Level 8 (Witten-Heven) und Endlosmodus für Level 7 freigeschaltet':campaign.level6Completed?'Goethestraße verteidigt · Level 7 und Endlosmodus für Level 6 freigeschaltet':campaign.level5Completed?'Hohensyburg verteidigt · Level 6 und Endlosmodus für Level 5 freigeschaltet':campaign.level4Completed?'Dorfkirche verteidigt · Level 5 und Endlosmodus für Level 4 freigeschaltet':lootModel.profile.kirchendeCompleted?'Dorfkirche freigeschaltet · Beschütze den schlafenden Löwen':lootModel.profile.level3?'Kirchende freigeschaltet · Level 3 und Endlosmodus verfügbar':campaign.unlocked?(campaign.storageAvailable?'Labyrinth freigeschaltet · Level 2 ist jederzeit spielbar':'Labyrinth freigeschaltet · Fortschritt gilt nur für diese Sitzung'):'Schließe Kapitel I ab, um das Labyrinth freizuschalten.';
  }
  // V4 alpha.4: the HUD menu is a <details> overlay; every screen switch must close it.
  function closeHudMenu(){const menu=$('hudMenu');if(menu)menu.open=false;return true;}
  function closeScreens(){globalThis.DenkmalAudio?.pause(false);closeHudMenu();tutorialActive=false;tutorialPending=false;globalThis.DenkmalLevelIntro?.stop();saga.stopVoice();for(const id of ['startScreen','pauseScreen','perkScreen','gameover','levelComplete','storyScreen','levelIntroScreen','characterScreen','inventoryScreen','introTutorial'])$(id).classList.add('hidden');}
  const introTutorialSteps=[
    {title:'Bewegen & angreifen',text:'Bewege deinen Helden am PC mit WASD oder den Pfeiltasten. Auf dem Handy nutzt du den linken Steuerstick. Dein Held greift Gegner automatisch an.',target:()=>mobileRender?$('joystick'):$('game')},
    {title:'Seelenruf & Ausweichen',text:'Marcels Seelenruf schießt einen blauen Fernzauber auf einen Gegner und trifft dessen Umgebung. Kim behält ihren Schutzruf in der Nähe. Aktiviere ihn mit F oder per Touch. Mit der Leertaste oder der Ausweich-Taste entgehst du Angriffen.',target:()=>$('soulBtn')},
    {title:'Türme bauen & verbessern',text:mobileRender?'Tippe auf einen freien Bauplatz, wähle einen Turm und bestätige den Bau. Tippe auf einen fertigen Turm, um ihn aufzuwerten, sein Ziel zu ändern oder ihn zu verkaufen.':'Wähle einen Turm in der Leiste und errichte ihn mit E auf einem markierten Bauplatz. Dafür benötigst du Essenz. Bereits gebaute Türme kannst du aufwerten oder verkaufen.',target:()=>mobileRender?$('game'):$('arsenal')},
    {title:'Wellen & Spieltempo',text:mobileRender?'In der Baupause kannst du Türme errichten und die nächste Welle früh starten. Ab Level 2 lässt sich das Tempo zwischen 1× und 2× umschalten.':'Nutze die Baupause, um deine Verteidigung vorzubereiten. Starte die nächste Welle mit WELLE STARTEN. Ab Level 2 sind 1× und 2× Tempo verfügbar.',target:()=>mobileRender?$('compactHud'):$('objective')},
    {title:'Beute & Ausrüstung',text:'Beute bleibt auch nach Niederlagen erhalten. Öffne deinen Rucksack mit I oder über MENÜ → BEUTE. Ausrüstung wechselst du im Hauptmenü.',target:()=>document.querySelector('.hud-menu summary')}
  ];
  function tutorialSeen(){return preferences.tutorialSeen;}
  function positionTutorialArrow(){
    if(!tutorialActive)return;
    const arrow=$('tutorialArrow'),bubble=document.querySelector('#introTutorial .tutorial-bubble'),target=introTutorialSteps[tutorialStepIndex]?.target();
    if(!arrow||!bubble||!target)return;
    const a=target.getBoundingClientRect(),b=bubble.getBoundingClientRect();
    if(!a.width||!a.height||!b.width||!b.height)return;
    const tx=a.left+a.width/2,ty=a.top+a.height/2,cx=b.left+b.width/2,cy=b.top+b.height/2;
    const dx=tx-cx,dy=ty-cy;
    const sx=Math.min((b.width/2)/Math.max(Math.abs(dx),.001),(b.height/2)/Math.max(Math.abs(dy),.001));
    const x0=cx+dx*sx,y0=cy+dy*sx;
    const inset=Math.min(18,Math.min(a.width,a.height)*.25),x1=tx-(dx/(Math.hypot(dx,dy)||1))*inset,y1=ty-(dy/(Math.hypot(dx,dy)||1))*inset;
    const length=Math.hypot(x1-x0,y1-y0);
    arrow.style.left=x0+'px';arrow.style.top=y0+'px';arrow.style.width=Math.max(0,length)+'px';arrow.style.transform='rotate('+Math.atan2(y1-y0,x1-x0)+'rad)';
  }
  function renderIntroTutorialStep(){
    const step=introTutorialSteps[tutorialStepIndex];
    $('introTutorial').dataset.step=String(tutorialStepIndex);
    $('tutorialTitle').textContent=step.title;$('tutorialText').textContent=step.text;
    $('tutorialCount').textContent=`${tutorialStepIndex+1} / ${introTutorialSteps.length}`;
    $('tutorialNext').textContent=tutorialStepIndex===introTutorialSteps.length-1?'LOS GEHT’S':'WEITER';
    requestAnimationFrame(positionTutorialArrow);
  }
  function showIntroTutorial(){
    if(tutorialSeen()||!game||game.level!==1||state!=='playing'){tutorialPending=false;return;}
    tutorialPending=false;tutorialActive=true;tutorialStepIndex=0;
    $('introTutorial').classList.remove('hidden');renderIntroTutorialStep();focusModal($('introTutorial'));
  }
  function queueIntroTutorial(){
    if(tutorialSeen()||!game||game.level!==1)return;
    tutorialPending=true;
    requestAnimationFrame(()=>{if(state==='playing'&&game?.level===1)showIntroTutorial();else tutorialPending=false;});
  }
  function finishIntroTutorial(){
    if(!tutorialActive)return;
    tutorialActive=false;tutorialPending=false;
    savePreference('tutorialSeen',true);
    $('introTutorial').classList.add('hidden');focusGame();last=performance.now();updateUI();
  }
  function nextIntroTutorial(){
    if(!tutorialActive)return;
    if(tutorialStepIndex<introTutorialSteps.length-1){tutorialStepIndex++;renderIntroTutorialStep();$('tutorialNext').focus();}
    else finishIntroTutorial();
  }
  function releaseLevelArt(level){
    if(!level)return;
    globalThis.DenkmalAssets?.release('level:'+level);
    if(level<=2)globalThis.Style2Maps?.reset?.();
    if(level===5)globalThis.DenkmalHohensyburgArt?.release?.();
    if(level===6)globalThis.DenkmalGoetheArt?.release?.();
    if(level===7)globalThis.DenkmalWesthofenArt?.release?.();
    if(level===8)globalThis.DenkmalWittenHevenArt?.release?.();
    globalThis.Style2Phase6?.reset?.();
    globalThis.DenkmalMapPolish?.reset?.();globalThis.TD2DirectionalActions?.setLevel?.(0);
  }
  function mainMenu(){levelLoadRequest++;if(game&&state!=='start')collectWaveLoot();if(game?.developerRun){game.developerDrops=false;game.developerLoot=null;}releaseLevelArt(assetLevel);globalThis.DenkmalAssets?.release('level:'+(assetLevel+1));assetLevel=0;closeScreens();clearInput();state='start';showMenuPanel('home',false);menuStatus();ui.start.classList.remove('hidden');focusModal(ui.start);updateUI();}
  // Portal runs use local wave numbers, independent of campaign unlock milestones.
  let portalRun=null,portalSavedRevision=null,portalInside=false,portalRewardPending=null;
  const portalStore=globalThis.PortalRun?.createStore(storage);
  const portalPoint=()=>({x:campaign.center.x,y:campaign.center.y-760});
  const inPortal=()=>game?.mode==='portal';
  const perkStats=()=>globalThis.PortalPerks?.derive({},portalRun?.perkRanks||{})||{};
  function commitPortal(candidate){
    if(!candidate)return false;
    const ok=portalStore.save(candidate,portalSavedRevision);
    if(ok){portalRun=candidate;portalSavedRevision=candidate.revision;}
    else showToast('Portalstand konnte nicht gespeichert werden · erneut versuchen');
    return ok;
  }
  function portalTransition(event,checkpoint){
    const candidate=PortalRun.reduce(portalRun,event).run;
    if(candidate===portalRun)return false;
    if(checkpoint!==undefined)candidate.checkpoint=checkpoint;
    return commitPortal(candidate);
  }
  function portalSnapshot(){return {hero:JSON.parse(JSON.stringify(game.hero)),gold:game.essence,monumentHp:game.monument.hp,towers:JSON.parse(JSON.stringify(game.towers)),wave:game.wave};}
  function applyPortalSnapshot(c){if(!c)return;Object.assign(game.hero,c.hero);game.essence=c.gold;game.monument.hp=c.monumentHp??100;game.towers=c.towers.map(t=>({...t}));game.wave=c.wave;}
  // B-Pass Portal-Karten: jeder Abschnitt der Portalreise nutzt eine eigene Kampagnenkarte
  // (Abschnitt 1 -> Einleitung, 2 -> Labyrinth, 3 -> Kirchende; maxSections=3, daher Kappung auf 3).
  function portalMapForSection(section){return Math.min(Math.max(1,section),3);}
  // Zulauf-Indizes pro Abschnitt, auf die tatsaechliche Pfadzahl der Abschnittskarte begrenzt.
  function portalGates(section){const n=campaign.levels[portalMapForSection(section)].paths.length;return [[2],[1,3],[1,2,3]][section-1].map(g=>((g%n)+n)%n);}
  function portalWaveSetup(run=portalRun){game.waveSpawned=0;game.waveKilled=0;game.waveTotal=run.section===3&&run.waveInSection===2?12:10+run.section*3;game.spawnTimer=.6;game.intermission=999999;game.enemies=[];game.bullets=[];game.loot=[];if(run.section===run.maxSections&&run.waveInSection===2)saga.say?.('portalBoss');}
  function setupPortalSection(run=portalRun){
    const mapLevel=portalMapForSection(run.section),request=++levelLoadRequest;
    if(assetLevel!==mapLevel){globalThis.DenkmalAssets?.level(mapLevel);if(assetLevel)releaseLevelArt(assetLevel);assetLevel=mapLevel;}
    reset(mapLevel,'portal');tutorialPending=false;tutorialActive=false;closeScreens();state='playing';
    game.maxTowers=6;game.essence=run.gold;game.wave=(run.section-1)*2+run.waveInSection;
    game.monument.hp=game.monument.maxHp=100;
    const stats=globalThis.PortalPerks?.derive({},run.perkRanks||{})||{};game.hero.maxHp*=stats.healthMultiplier||1;
    game.hero.hp=run.heroHp===null?game.hero.maxHp:Math.min(game.hero.maxHp,run.heroHp);
    game.hero.y=campaign.center.y+720;game.hero.x=campaign.center.x+100;
    portalWaveSetup(run);portalInside=false;focusGame();updateCamera();updateUI();
    saga.say?.('portal'+mapLevel);
    setTimeout(()=>{if(levelLoadRequest===request&&assetLevel===mapLevel&&mapLevel<3)globalThis.DenkmalAssets?.next(mapLevel);},1800);
  }
  function startPortalRun({resume=false}={}){
    if(!portalStore||!globalThis.PortalPerks)return false;
    const saved=portalStore.load();portalSavedRevision=saved.status==='ok'?saved.run.revision:null;
    if(resume){if(saved.status!=='ok'||['finished','failed'].includes(saved.run.phase)){showToast('Kein fortsetzbarer Portalstand');return false;}portalRun=saved.run;selectedCharacter=portalRun.heroId;}
    else {if(saved.status==='incompatible'||saved.status==='corrupt'){showToast('Portalstand unlesbar · bestehende Daten bleiben erhalten');return false;}portalRun=PortalRun.create({runId:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),seed:Math.floor(Math.random()*4294967296),heroId:selectedCharacter,startBudget:towerSpecs.bow.cost*3,maxSections:3});}
    levelLoadRequest++;portalRewardPending=null;saga.stopVoice();
    if(resume&&portalRun.phase==='combat'){
      const candidate=JSON.parse(JSON.stringify(portalRun));candidate.phase='build';candidate.revision++;
      if(!commitPortal(candidate))return false;
    }
    if(resume&&portalRun.phase==='loading'){
      const candidate=PortalRun.reduce(portalRun,{type:'READY'}).run;
      setupPortalSection(candidate);candidate.checkpoint=portalSnapshot();
      if(!commitPortal(candidate)){mainMenu();return false;}
    }else setupPortalSection();
    if(resume&&portalRun.checkpoint)applyPortalSnapshot(portalRun.checkpoint);
    if(!resume){const candidate=JSON.parse(JSON.stringify(portalRun));candidate.checkpoint=portalSnapshot();if(!commitPortal(candidate)){mainMenu();return false;}}
    if(portalRun.phase==='perk')showPortalPerks();
    else if(portalRun.phase==='exit'){game.intermission=999999;showToast('Portal oben ist offen · gehe hindurch');}
    updateUI();return true;
  }
  function showPortalPerks(){
    let offered=portalRun.offers,durable=true;
    if(!offered){const offer=PortalPerks.offer(portalRun.perkRanks,portalRun.rngState,{}),candidate=JSON.parse(JSON.stringify(portalRun));candidate.offers=offer.ids;candidate.rngState=offer.rngState;candidate.revision++;offered=offer.ids;durable=commitPortal(candidate);}
    state='perk';clearInput();ui.perkGrid.innerHTML='';
    offered.forEach((id,i)=>{const p=PortalPerks.catalog.find(p=>p.id===id),rank=portalRun.perkRanks[id]||0,b=document.createElement('button');b.className='perk';b.disabled=!durable;
      b.innerHTML=`<span class="num">${i+1}</span><small>${p.group}</small><h3>${p.name} ${rank+1}/3</h3><p>${p.desc}: ${rank?p.values[rank-1]:0} → ${p.values[rank]} %</p>`;
      b.onclick=()=>choosePortalPerk(id);ui.perkGrid.appendChild(b);});
    hideToast();ui.perk.classList.remove('hidden');focusModal(ui.perk);
    if(!durable){const retry=document.createElement('button');retry.textContent='SPEICHERN ERNEUT VERSUCHEN';retry.onclick=showPortalPerks;ui.perkGrid.appendChild(retry);}
  }
  function choosePortalPerk(id){if(!inPortal()||state!=='perk'||!portalRun.offers?.includes(id))return;
    const candidate=PortalRun.reduce(portalRun,{type:'CHOOSE',id}).run;if(candidate===portalRun)return;
    const snapshot=portalSnapshot();
    if(id==='endurance'){const extra=game.hero.maxHp/(1+.1*(candidate.perkRanks.endurance-1))*.1;snapshot.hero.maxHp+=extra;snapshot.hero.hp+=extra;}
    candidate.checkpoint=snapshot;if(!commitPortal(candidate))return;
    applyPortalSnapshot(snapshot);
    ui.perk.classList.add('hidden');state='playing';portalInside=dist(game.hero,portalPoint())<52;focusGame();updateUI();showToast('Portal oben geöffnet · ↑');
  }
  function enterPortal(){
    if(!inPortal()||portalRun.phase!=='exit')return false;
    if(!portalTransition({type:'ENTER',gold:game.essence,monumentHp:game.monument.hp,towers:game.towers,hp:game.hero.hp,maxHp:game.hero.maxHp}))return false;
    const candidate=PortalRun.reduce(portalRun,{type:'READY'}).run;
    setupPortalSection(candidate);candidate.checkpoint=portalSnapshot();
    if(!commitPortal(candidate)){mainMenu();return false;}const prevPortalRecord=readPortalRecord();if(portalRun.section>prevPortalRecord)saga.speak('record');writePortalRecord(portalRun.section);saga.say?.('portal'+portalMapForSection(portalRun.section));showToast('PORTALREISE · ABSCHNITT '+portalRun.section+' / 3 · '+campaign.levels[portalMapForSection(portalRun.section)].name);return true;
  }
  function endPortalWave(){
    if(portalRun.phase!=='combat')return;
    if(portalRewardPending){const reward=lootModel.claimBoss(portalRewardPending);if(!(reward.persisted||(reward.state==='duplicate'&&lootModel.save()))){showToast('Bossbeute nicht gespeichert · Speicherung erneut versuchen');return;}portalRewardPending=null;}
    const candidate=PortalRun.reduce(portalRun,{type:'CLEAR'}).run;if(candidate===portalRun)return;
    const snapshot=portalSnapshot();if(candidate.phase==='build')snapshot.wave=game.wave+1;
    candidate.checkpoint=snapshot;
    if(candidate.phase==='perk'&&!candidate.offers){const offer=PortalPerks.offer(candidate.perkRanks,candidate.rngState,{});candidate.offers=offer.ids;candidate.rngState=offer.rngState;candidate.revision++;}
    if(!commitPortal(candidate))return;
    game.enemies=[];game.bullets=[];
    if(portalRun.phase==='finished'){state='gameover';$('gameoverTitle').textContent='PORTALREISE GESCHAFFT';writePortalRecord(portalRun.section);ui.gameoverStats.textContent='3 Abschnitte · Boss besiegt · Beute gesichert'+(readPortalRecord()>0?' · PORTAL-REKORD: ABSCHNITT '+readPortalRecord():'');ui.gameover.classList.remove('hidden');focusModal(ui.gameover);return;}
    if(portalRun.phase==='perk'){showPortalPerks();return;}
    if(portalRun.phase==='exit')saga.speak('portalsecure');
    game.wave++;portalWaveSetup();updateUI();
  }
  function portalTick(dt){
    const h=game.hero,phase=portalRun.phase;
    if(phase==='exit'){let dx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+touch.x,dy=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+touch.y;const l=Math.max(1,Math.hypot(dx,dy));h.x=clamp(h.x+dx/l*saga.stats(h).speed*dt,26,WORLD_W-26);h.y=clamp(h.y+dy/l*saga.stats(h).speed*dt,26,WORLD_H-26);updateCamera(dt);saga.update(dt,Math.hypot(dx,dy)>0,{x:dx,y:dy});const inside=dist(h,portalPoint())<52;if(inside&&!portalInside)enterPortal();portalInside=inside;return true;}
    return phase==='loading'||phase==='finished'||phase==='failed';
  }
  function drawPortal(){if(!inPortal())return;const p=portalPoint(),open=portalRun.phase==='exit';ctx.save();ctx.strokeStyle=open?'#7ee9e0':'#626e73';ctx.fillStyle=open?'#184c55cc':'#1a2428cc';ctx.lineWidth=8;ctx.beginPath();ctx.ellipse(p.x,p.y,48,66,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#f0dfb4';ctx.textAlign='center';ctx.font='bold 20px sans-serif';ctx.fillText(open?'↑ ZUM NÄCHSTEN ABSCHNITT':'PORTAL · NOCH VERSIEGELT',p.x,p.y-88);ctx.restore();}
  function startGame(level=1,mode='campaign'){
    if(mode==='portal')return startPortalRun({resume:false});
    level=[1,2,3,4,5,6,7,8].includes(level)?level:1;
    // Developer access never writes real unlock flags.
    if(!developerMode){
      if(level===5&&!campaign.level4Completed&&!level5Preview)return;
      if(level===6&&!campaign.level5Completed&&!campaign.level6Completed&&!style2Preview)return;
      if(level===7&&!campaign.level6Completed&&!campaign.level7Completed&&!style2Preview)return;
      if(level===8&&!campaign.level7Completed&&!campaign.level8Completed&&!style2Preview)return;
      if(level===2&&!campaign.unlocked&&!alpha8Preview||level===3&&!lootModel.profile.level3&&!style2Preview||level===4&&!lootModel.profile.kirchendeCompleted&&!level4Preview)return;
      if(mode==='endless'&&(level===6&&!campaign.level6Completed||level===7&&!campaign.level7Completed||level===8&&!campaign.level8Completed||level===1&&!campaign.unlocked||level===2&&!lootModel.profile.level3||level===3&&!lootModel.profile.kirchendeCompleted||level===4&&!campaign.level4Completed||level===5&&!campaign.level5Completed))return;
    }
    const request=++levelLoadRequest,art=globalThis.KirchendeArt;
    if(level===3&&art?.ready&&!art.ready('monument')){
      const fromState=state;showToast('Denkmalgrafik wird geladen …');
      art.load(true).then(()=>{
        if(request!==levelLoadRequest||state!==fromState)return;
        if(art.ready('monument'))startGame(level,mode);
        else showToast('Denkmalgrafik nicht verfügbar · starte das Level erneut');
      });
      return;
    }
    art?.load(level===3);
    if(assetLevel!==level){
      globalThis.DenkmalAssets?.level(level);
      if(assetLevel)releaseLevelArt(assetLevel);
      assetLevel=level;
    }
    closeScreens();reset(level,mode);state='playing';focusGame();fx.sfx?.('gameStart');last=performance.now();
    setTimeout(()=>{if(levelLoadRequest===request&&assetLevel===level)globalThis.DenkmalAssets?.next(level);},1800);
    if(level===1){const storyShown=saga.chapter(1);if(!storyShown)queueIntroTutorial();}else if(level===3&&mode==='campaign'&&globalThis.DenkmalLevelIntro?.show(level)){}else showToast(`LEVEL ${level} · ${campaign.levels[level].name}`);updateUI();
  }
  // A temporary same-page history entry makes Android/WebView Back dismiss the
  // inventory instead of accidentally leaving the game. No persistent state changes.
  const inventoryHistoryKey='__td2InventoryOverlay';
  let inventoryHistoryEntry=null,inventoryHistorySerial=0;
  function armInventoryBack(){
    try{
      if(typeof globalThis.history?.pushState!=='function')return;
      const previous=globalThis.history.state;
      const current=previous&&typeof previous==='object'&&!Array.isArray(previous)?{...previous}:{};
      const entry=++inventoryHistorySerial;
      globalThis.history.pushState({...current,[inventoryHistoryKey]:entry},'');
      inventoryHistoryEntry=entry;
    }catch{inventoryHistoryEntry=null;}
  }
  function releaseInventoryBack(){
    const entry=inventoryHistoryEntry;
    inventoryHistoryEntry=null;
    try{if(entry!==null&&globalThis.history?.state?.[inventoryHistoryKey]===entry)globalThis.history.back();}catch{}
  }
  addEventListener('popstate',()=>{
    if(state!=='inventory'||inventoryHistoryEntry===null)return;
    if(globalThis.history?.state?.[inventoryHistoryKey]===inventoryHistoryEntry)return;
    inventoryHistoryEntry=null;
    // First Back dismisses a destructive confirmation or comparison sheet.
    // The next Back closes the inventory. No second navigation is allowed.
    if(lootUI?.dismiss?.()){armInventoryBack();return;}
    closeInventory(false);
  });
  // Clicking the empty modal backdrop closes it; taps on inventory content do not.
  $('inventoryScreen').addEventListener('click',e=>{
    if(state==='inventory'&&e.target===$('inventoryScreen'))closeInventory();
  });
  function renderInventory(){if(state==='inventory')lootUI?.render();}
  function openInventory(){
    if(!['start','playing','paused'].includes(state))return;
    closeHudMenu();inventoryReturn=state;state='inventory';clearInput();saga.stopVoice();
    for(const id of ['startScreen','pauseScreen'])$(id).classList.add('hidden');
    renderInventory();$('inventoryScreen').classList.remove('hidden');focusModal($('inventoryScreen'));armInventoryBack();updateUI();
  }
  function closeInventory(updateHistory=true){
    if(state!=='inventory')return;
    if(updateHistory)releaseInventoryBack();else inventoryHistoryEntry=null;
    lootUI?.close();$('inventoryScreen').classList.add('hidden');state=inventoryReturn;last=performance.now();
    if(state==='start'){menuStatus();ui.start.classList.remove('hidden');focusModal(ui.start);}else if(state==='paused'){$('pauseScreen').classList.remove('hidden');focusModal($('pauseScreen'));}else focusGame();updateUI();
  }
  function lootFor(){return {kind:'essence'};}
  function rewardWave(){game.rewardedWaves.add(game.wave);}
  function isBoss(e){return e.type==='boss'||e.type==='uprooted';}
  function completeLevel(){
    collectWaveLoot();rewardWave();
    if(!game.developerRun){
      if(game.mode!=='endless'&&game.mode!=='campaign-pilot'&&game.mode!=='portal')writeRestoration(game.level);
      if(game.level===1&&!alpha8Preview){campaign.unlock();lootModel.unlockLevel();}
      else if(game.level===2&&!alpha8Preview)lootModel.unlockLevel3();
      else if(game.level===3&&!style2Preview)lootModel.claimKirchendeCompletion();
      else if(game.level===4&&!level4Preview)campaign.completeLevel4();
      else if(game.level===5&&!level5Preview)campaign.completeLevel5();
      else if(game.level===6&&!style2Preview)campaign.completeLevel6();
      else if(game.level===7&&!style2Preview)campaign.completeLevel7();
      else if(game.level===8)campaign.completeLevel8();
    }
    saga.stopVoice();state='levelcomplete';clearInput();game.enemies=[];game.bullets=[];game.loot=[];
    $('levelCompleteTitle').textContent=game.level===8?'HEVEN IST SICHER':game.level===7?'WESTHOFEN IST SICHER':game.level===6?'DIE GOETHESTRASSE IST SICHER':game.level===5?'HOHENSYBURG IST SICHER':game.level===1?'DAS LABYRINTH IST OFFEN':game.level===2?'KIRCHENDE IST OFFEN':game.level===3?'DIE DORFKIRCHE IST OFFEN':'DER SCHLAFENDE LÖWE IST SICHER';
    $('levelSaveNote').textContent=game.developerRun?'DEVELOPER-TESTLAUF · Kein Kampagnenfortschritt und keine Beute gespeichert.':(style2Preview&&game.level===6||level5Preview&&game.level===5||style2Preview&&game.level===7)?'Testvorschau abgeschlossen · Kampagnenfortschritt wurde nicht verändert.':lootModel.status||(!campaign.storageAvailable?'Speichern nicht möglich · Fortschritt gilt nur für diese Sitzung.':'Fortschritt und Beute wurden gespeichert.');
    $('levelCompleteInfo').textContent=game.level===8?'Kriegerdenkmal Heven verteidigt · Endlosmodus für Level 8 freigeschaltet.':game.level===7?'Westhofen verteidigt · Endlosmodus freigeschaltet.':game.level===6?'Ehrenmal verteidigt · Westhofen ist jetzt spielbar.':game.level===5?'Kaiser-Wilhelm-Denkmal verteidigt · Goethestraße ist jetzt spielbar.':game.level===1?'Das Labyrinth ist freigeschaltet. Bereite dich auf neue Wege vor.':game.level===2?'Kirchende ist freigeschaltet. Verteidige das Kriegerdenkmal.':game.level===3?'Kirchende verteidigt · Die Ender Dorfkirche ist freigeschaltet.':'Löwendenkmal verteidigt · Endlosmodus für die Dorfkirche freigeschaltet.';
    if(campaign20Plan(game.wave))$('levelCompleteInfo').textContent=game.level===8?'Alle 20 Wellen geschafft · Kampagne abgeschlossen · Heven-Endlos freigeschaltet.':game.level===7?'Alle 20 Wellen geschafft · Witten-Heven und Endlosmodus für Westhofen freigeschaltet.':`Alle 20 Wellen geschafft · Kapitel ${game.level+1} ist freigeschaltet.`;
    $('nextLevelBtn').textContent=game.level===8?'HEVEN ENDLOS':game.level===7?(style2Preview&&!campaign.level7Completed?'WESTHOFEN ENDLOS':'LEVEL 8 STARTEN'):game.level===6?(style2Preview&&!campaign.level6Completed?'GOETHESTRASSE ENDLOS':'LEVEL 7 STARTEN'):game.level===5?(level5Preview?'HOHENSYBURG ENDLOS':'LEVEL 6 STARTEN'):game.level===4?'LEVEL 5 STARTEN':game.level===1?'LEVEL 2 STARTEN':game.level===2?'LEVEL 3 STARTEN':game.level===3?'LEVEL 4 STARTEN':'DORFKIRCHE ENDLOS';
    if(!game.developerRun&&game.mode!=='portal'&&game.mode!=='campaign-pilot'){
      const r=readRestoration(game.level);
      $('levelSaveNote').textContent+=` · Denkmal-Restaurierung: Stufe ${r}/3 · +${r*10}% Denkmal-Gesundheit auf dieser Karte`;
    }
    $('continueEndlessBtn').classList.toggle('hidden',game.level===1);
    $('levelComplete').classList.remove('hidden');focusModal($('levelComplete'));fx.sfx?.('victory');updateUI();
  }
  function continueEndless(){if(state!=='levelcomplete')return;if(game.level===8&&campaign20Plan(game.wave))game.wave=campaign.levels[8].lastWave;game.mode='endless';state='playing';$('levelComplete').classList.add('hidden');endWave();}
  function hideToast(){clearTimeout(toastTimer);ui.toast.hidden=true;ui.toast.classList.remove('show');}
  function showToast(t){ui.toast.hidden=false;ui.toast.textContent=t;ui.toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>ui.toast.classList.remove('show'),1500)}
  function showWaveBanner(label){
    const el=$('waveBanner');if(!el)return;setText(el,label);el.classList.remove('show');void el.offsetWidth;el.classList.add('show');
    clearTimeout(showWaveBanner.timer);showWaveBanner.timer=setTimeout(()=>el.classList.remove('show'),1250);
  }
  function spawnEnemy(typeOverride){
    if(countAlive()>=40)return;
    const level=campaign.levels[game.level],activeGates=inPortal()?portalGates(portalRun.section):game.mode==='campaign-pilot'?(game.wave<=2?[2]:game.wave<=5?[1,3]:[0,1,2,3]):campaign.getWaveGates(game.level,game.wave,game.mode),gateIndex=activeGates[game.waveSpawned%activeGates.length];
    const type=enemySpecs[typeOverride]?typeOverride:enemyTypeForSpawn(game.wave,game.waveSpawned),base=enemySpecs[type],plan=applyWavePlan(type,base,game.wave);
    const spawn=base.flying&&level.airGate?level.airGate:level.gates[gateIndex],{x,y}=spawn;
    // Later chapters use global wave IDs, but enemy scaling must remain relative to the chapter.
    const chapterWave=campaign20Plan(game.wave),combatWave=chapterWave?.localWave??game.wave;
    const chapterPressure=chapterWave?1+(game.level-1)*.10:1;
    const hpScale=(1+Math.max(0,combatWave-1)*.17)*plan.hp*chapterPressure,damageScale=(1+Math.max(0,combatWave-1)*.07)*plan.damage*chapterPressure,speedScale=(game.level===2?1.16:1)*plan.speed;
    const maxHp=base.hp*(inPortal()?1+.08*(portalRun.section-1):hpScale);
    const enemy={spawnId:String(++game.spawnSerial),x,y,prevX:x,prevY:y,velX:0,velY:0,ghostHp:maxHp,visualVariant:game.waveSpawned,gateIndex,waypoint:1,type,hit:0,hitKick:0,attackAnim:0,slow:0,slowFactor:1,enraged:false,shieldBroken:false,phase:(type==='boss'||type==='uprooted')?1:0,
      flying:!!base.flying,r:base.r,hp:maxHp,maxHp,speed:base.speed*(inPortal()?1:speedScale),damage:base.damage*(inPortal()?1+.05*(portalRun.section-1):damageScale),
      attackCd:0,attackRange:base.attackRange||0,attackCooldown:(base.attackCooldown||.85)*plan.cooldown,armor:clamp((base.armor||0)+plan.armor,0,.7),focusMonument:!!base.focusMonument,miniBoss:!!wavePlan(game.wave).miniBoss};
    if(game.waveSpawned===0)showWaveBanner((type==='boss'||type==='uprooted')?`BOSSWELLE ${campaignWaveLabel(game.wave)}/20 · ${wavePlan(game.wave).name}`:`WELLE ${campaignWaveLabel(game.wave)} · ${wavePlan(game.wave).name}`);
    game.enemies.push(enemy);game.waveSpawned++;
    if(!base.flying&&time-lastGateSurge>1.2&&!lowFX()){lastGateSurge=time;gateSurges.push({x,y,age:0});}
    if(type==='boss'||type==='uprooted'){showToast(type==='uprooted'?'BOSSWELLE · DER ENTWURZELTE':'BOSSWELLE · DER BELAGERER');fx.sfx?.('bossSpawn',enemy)}
  }
  // V4 alpha.4 combat: unified projectile speeds and iterative target prediction.
  // Towers no longer aim at where an enemy was; they solve for the intercept point.
  function projectileSpeed(kind){const map={bow:520,cannon:430,mortar:350,ballista:660,mage:520,rift:520,shrine:520,boomerang:440};return map[kind]||520;}
  function interceptPoint(from,target,speed){
    const vx=target?.velX||0,vy=target?.velY||0;
    if(!vx&&!vy)return{x:target.x,y:target.y};
    let aim={x:target.x,y:target.y};
    for(let i=0;i<3;i++){const t=Math.min(1.05,Math.hypot(aim.x-from.x,aim.y-from.y)/speed);aim.x=target.x+vx*t;aim.y=target.y+vy*t;}
    return aim;
  }
  function shoot(from,target,damage,speed=520,color='#e9c477',effect={}){
    const heroShot=from===game.hero,gear=game.hero.gear;
    if(heroShot&&gear?.powers.chain)effect={...effect,chain:Math.max(1,effect.chain||0)};
    if(!heroShot&&towerSpecs[from.kind])damage*=(1+(gear?.tower||0))*(inPortal()?perkStats().towerDamage:1);
    const aim=interceptPoint(from,target,speed);const d=dist(from,aim)||1;const bullet={heroShot,kind:from.kind||'magic',level:from.level||1,x:from.x,y:from.y,vx:(aim.x-from.x)/d*speed,vy:(aim.y-from.y)/d*speed,r:effect.splash?7:4,damage,life:1.1,color,...effect};game.bullets.push(bullet);fx.burst(game,bullet,false,audioOn,reducedMotion,heroShot?from.character:null);
  }
  // One low-damage hit per enemy on the way out, and one on the way back.
  // Both legs have independent hit sets: no damage falloff or critical hits.
  function shootBoomerang(t,target){
    const spec=towerSpecs.boomerang,speed=projectileSpeed('boomerang');
    const aim=interceptPoint(t,target,speed),length=dist(t,aim)||1;
    const nx=(aim.x-t.x)/length,ny=(aim.y-t.y)/length;
    const bullet={boomerang:true,heroShot:false,kind:'boomerang',level:t.level||1,
      x:t.x,y:t.y,originX:t.x,originY:t.y,vx:nx*speed,vy:ny*speed,speed,
      maxDistance:t.range,distanceTravelled:0,phase:'out',collisionPhase:'out',
      hitOut:new Set(),hitBack:new Set(),damage:t.damage*(1+(game.hero.gear?.tower||0))*(inPortal()?perkStats().towerDamage:1),
      r:10,life:3,color:spec.color};
    game.bullets.push(bullet);fx.burst(game,bullet,false,audioOn,reducedMotion);
  }
  function moveBoomerang(b,dt){
    b.prevX=b.x;b.prevY=b.y;b.collisionPhase=b.phase;
    if(b.phase==='out'){
      const step=Math.min(b.speed*dt,b.maxDistance-b.distanceTravelled);
      b.x+=b.vx/b.speed*step;b.y+=b.vy/b.speed*step;b.distanceTravelled+=step;
      if(b.distanceTravelled>=b.maxDistance-0.001)b.phase='back';
    }else{
      const dx=b.originX-b.x,dy=b.originY-b.y,d=Math.hypot(dx,dy);
      const step=Math.min(b.speed*dt,d);
      if(d){b.vx=dx/d*b.speed;b.vy=dy/d*b.speed;b.x+=dx/d*step;b.y+=dy/d*step;}
      if(step>=d-0.001)b.life=0;
    }
    b.life-=dt;
  }
  function remainingRoute(e){const path=campaign.levels[game.level].paths[e.gateIndex]||campaign.levels[game.level].paths[0];if(e.flying||game.level===1)return dist(e,game.monument);let remaining=dist(e,path[Math.min(e.waypoint,path.length-1)]);for(let i=e.waypoint;i<path.length-1;i++)remaining+=dist(path[i],path[i+1]);return remaining;}
  function towerTarget(t){
    const mode=t.targetMode||'first';
    let best=null,boss=null,score=mode==='strongest'?-Infinity:Infinity;
    const range=t.range*(inPortal()?perkStats().towerRange:1),range2=range*range;
    for(const e of game.enemies){
      if(e.dead||(e.flying&&!globalThis.FlightEnemies?.canHit(t,e)))continue;
      const dx=t.x-e.x,dy=t.y-e.y,d2=dx*dx+dy*dy;
      if(d2>range2)continue;
      if(mode==='boss'&&isBoss(e)&&!boss)boss=e;
      if(e.rrTick!==routeTick){if(e.rrTick===undefined){Object.defineProperty(e,'rrTick',{value:0,writable:true,configurable:true,enumerable:false});Object.defineProperty(e,'rr',{value:0,writable:true,configurable:true,enumerable:false});}e.rrTick=routeTick;e.rr=remainingRoute(e);}const value=mode==='strongest'?e.hp:mode==='nearest'?d2:e.rr;
      if(!best||(mode==='strongest'?value>score:value<score)){best=e;score=value;}
    }
    return boss||best;
  }
  function projectileSynergy(b,e){
