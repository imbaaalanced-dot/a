(() => {
  'use strict';
  const pixelpunkDemo = globalThis.TD2PixelPunkDemo===true;
  const demoLevels=[1,4,9];
  let demoStage=0;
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
  let backupRequested=false;
  let monumentImage=null;
  const art = {};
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
  // Keep the large source only until its five fallback cells are extracted.
  function requestBackupAtlas(){
    if(backupRequested)return;
    backupRequested=true;
    const atlas=new Image();
    atlas.onload=()=>extractBackupArt(atlas);
    atlas.onerror=()=>showToast('Zusatzgrafik nicht verfügbar · Ersatzdarstellung aktiv');
    atlas.src = 'assets/asset-atlas-style2.webp?v=style2a1';
  }
  function extractBackupArt(atlas){
    const cut = (name,x,y,w,h,threshold=44) => {
      const c=document.createElement('canvas');c.width=w;c.height=h;
      const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(atlas,x,y,w,h,0,0,w,h);
      const im=q.getImageData(0,0,w,h),d=im.data;
      for(let i=0;i<d.length;i+=4){const lum=(d[i]+d[i+1]+d[i+2])/3;if(lum<threshold){d[i+3]=Math.max(0,Math.min(255,(lum-18)/(threshold-18)*255))}}
      q.putImageData(im,0,0);art[name]=c;
    };
    cut('monument',22,76,390,425,44);
    cut('infantry',795,35,66,90);cut('archer',797,121,70,84);cut('brute',918,205,104,95);cut('boss',795,397,130,132);
  }
  const $ = id => document.getElementById(id);
  const ui = { wave:$('wave'), playerHp:$('playerHp'), playerHpText:$('playerHpText'), monumentHp:$('monumentHp'), monumentHpText:$('monumentHpText'), essence:$('essence'), towerCount:$('towerCount'), towerMax:$('towerMax'), waveProgress:$('waveProgress'), enemyCount:$('enemyCount'), objectiveText:$('objectiveText'), storyText:$('storyText'), toast:$('toast'), start:$('startScreen'), perk:$('perkScreen'), perkGrid:$('perkGrid'), gameover:$('gameover'), gameoverStats:$('gameoverStats'),bossHud:$('bossHud'),bossHp:$('bossHp') };
  const uiCache=new WeakMap();
  function setText(el,value){value=String(value);if(uiCache.get(el)!==value){el.textContent=value;uiCache.set(el,value);}}
  function setWidth(el,value){if(uiCache.get(el)!==value){el.style.width=value;uiCache.set(el,value);}}
  function setHidden(el,hidden){const key='h'+hidden;if(uiCache.get(el)!==key){el.classList.toggle('hidden',hidden);uiCache.set(el,key);}}
  function setDisabled(el,disabled){disabled=!!disabled;if(el.disabled!==disabled)el.disabled=disabled;}
  let W=0,H=0,dpr=1,last=0,time=0,state='start',audioOn=true,shake=0,hitStop=0,toastTimer=0,toastQueue=[],toastActive=null,towerTipTimer=0,towerTipUntil=0,hudMenuPaused=false,pauseBuildMode=false,tutorialActive=false,tutorialPending=false,tutorialStepIndex=0,speedMultiplier=1,levelLoadRequest=0,adPaused=false;
  let keys={}, mouse={x:0,y:0}, touch={x:0,y:0}, facing={x:0,y:-1}, moveIntent={x:0,y:0}, hudClock=0,camera={x:0,y:0},cameraLeadState={x:0,y:0};
  let autoWalk=null; // v1.04: click/tap target {x,y,slot|tower}; manual input cancels it.
  let telemetryOn=false,telemetryFrames=0,telemetryLast=0,telemetryFps=0;
  let adaptiveScale=1,adaptivePrevious=0,adaptiveWindowMs=0,adaptiveWindowFrames=0,adaptiveLastChange=0,adaptiveFastWindows=0;
  const frameSamples=new Float32Array(120),frameSorted=new Float32Array(120);
  let frameReport=null;
  let frameCount=0,frameCursor=0,framePrevious=0;
  let simulationTimeTotal=0,drawTimeTotal=0,simulationSamples=0,drawSamples=0;
  // Only the scheduled frame owns these timestamps. Other draws (resize,
  // menus) never contribute to the overlay's per-frame averages.
  let drawStart=null,mapEnd=0,objectsEnd=0,mapTotal=0,objectsTotal=0;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // A tester-only preview must not unlock or complete campaign chapters in shared localStorage.
  const viewDepth=globalThis.Style2Phase6?.depth||1;
  const alpha8Preview=!!globalThis.location?.pathname?.includes('/v4.1.0/')||!!globalThis.location?.pathname?.includes('/v4-alpha8/')||!!globalThis.location?.pathname?.includes('/v4-alpha9/');
  const style2Preview=alpha8Preview||!!globalThis.location?.pathname?.includes('/v4-style2-phase6/')||!!globalThis.location?.pathname?.includes('/v4-style2/')||!!globalThis.location?.pathname?.includes('/v4-style2-cannon/')||!!globalThis.location?.pathname?.includes('/v4-style2-towers/')||!!globalThis.location?.pathname?.includes('/v4-style2-maps/')||!!globalThis.location?.pathname?.includes('/v4-style2-phase7/')||!!globalThis.location?.pathname?.includes('/v4-style2-reference/')||!!globalThis.location?.pathname?.includes('/v4-20261018/');
  const level4Preview=style2Preview||!!globalThis.location?.pathname?.includes('/v4-level4/');
  const level5Preview=style2Preview||!!globalThis.location?.pathname?.includes('/v4-level5/');
  const enabledTowers=new Set(['bow','cannon','mage','rift','barracks']);
  const towerRoles={
    frost:{label:'EINFRIEREN',icon:'❄'},
    lightning:{label:'KETTENBLITZ',icon:'ϟ'},
    poison:{label:'GIFTWOLKE',icon:'☠'},
    bow:{label:'PRÄZISION',icon:'➶'},
    cannon:{label:'FLÄCHE',icon:'✹'},
    mage:{label:'KONTROLLE',icon:'✦'},
    rift:{label:'KETTE',icon:'ϟ'},boomerang:{label:'RÜCKFLUG',icon:'↶'},barracks:{label:'VERTEIDIGUNG',icon:'⚔'}
  };
  let journey;
  const westhofenPilot=globalThis.TD2WesthofenPilot;
  function inWesthofenPilot(){return !!westhofenPilot&&game?.level===7&&game.mode==='campaign';}
  let inventoryReturn='start';
  let storage;try{storage=localStorage;}catch{}
  // Separate test preference. Do not import the obsolete td2_developer_mode_enabled flag.
  const developerStorageKey='td2-developer-mode-v2';
  // Normal play is the default; only an explicitly enabled developer preference opts in.
  let developerMode=false,developerToastTimer=0;
  try{developerMode=storage?.getItem(developerStorageKey)==='enabled';}catch{}
  const preferenceKey='denkmal-preferences-v1',preferenceVersion=1;
  const preferenceDefaults={character:'marcel',graphics:'auto',zoom:'wide',sound:true,telemetry:false,tutorialSeen:false,volume:1,speed:1};
  const validPreferences=p=>!!p&&typeof p==='object'&&!Array.isArray(p)&&['marcel','kim'].includes(p.character)&&['auto','low','high'].includes(p.graphics)&&['wide','standard'].includes(p.zoom)&&typeof p.sound==='boolean'&&typeof p.telemetry==='boolean'&&typeof p.tutorialSeen==='boolean'&&(!('volume' in p)||[1,.7,.4].includes(p.volume))&&(!('speed' in p)||[1,2,3].includes(p.speed));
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
  const elements=globalThis.TD2Elements;
  const towerSpecs={
    ...elements?.specs,
    boomerang:{name:'BUMERANGTURM',cost:42,damage:16,rate:.72,range:280,color:'#d9b976'},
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
  function chapterNumber(){
    const index=game.mode==='campaign'?campaign.route.indexOf(game.level):-1;
    return index<0?game.level:index+1;
  }
  // Only chapter IX still uses the four authored waves (IDs 33–36).
  // Keep the IDs for routing, drops and unlocks. Never localize endless records.
  function harkortCampaign(){return game?.level===9&&game.mode==='campaign';}
  function campaignWaveLabel(wave){
    return pixelpunkDemo||harkortCampaign()?wave-game.firstWave+1:campaign20Plan(wave)?.localWave??wave;
  }
  function waveLimit(){
    if(pixelpunkDemo)return 4;
    if(game.mode==='campaign-pilot')return 8;
    if(game.mode!=='campaign')return null;
    const plan=campaign20Plan(game.wave);
    if(plan)return plan.lastWave-plan.firstWave+1;
    return (campaign.levels[game.level].lastWave??(game.level===1?5:8))-game.firstWave+1;
  }
  // Avoid the old abrupt 8 -> 9 jump while increasing endless pressure.
  function waveSize(wave){if(game?.mode==='pixelpunk-demo')return [8,10,12,14][Math.max(0,Math.min(3,wave-game.firstWave))];if(inPortal())return portalRun.section===3&&portalRun.waveInSection===2?12:10+portalRun.section*3;const p=campaign20Plan(wave);if(p)return p.count;if(game?.level===12)return globalThis.DenkmalGutSchede.roles(wave).length;if(game?.level===11)return globalThis.DenkmalBlankenstein.waveSize(wave);if(game?.level===13)return globalThis.DenkmalDeilinghofen.waveSize(wave);if(game?.level===14)return globalThis.DenkmalWestig.waveSize(wave);const opening=game?.level===5?globalThis.DenkmalHohensyburg.campaignWave(wave,game.mode):game?.level===7?globalThis.DenkmalWesthofen.campaignWave(wave,game.mode):game?.level===9?globalThis.DenkmalHarkortberg.campaignWave(wave,game.mode):game?.level===8?globalThis.DenkmalWittenHeven.campaignWave(wave,game.mode):null;return opening?.count??(waveSizes[wave]||Math.min(48,30+(wave-8)*3));}
  function enemyTypeForSpawn(wave,index){
    const p=campaign20Plan(wave);if(p)return campaign20.enemyType(game.level,wave,index,'campaign');
    if(game?.mode==='campaign-pilot'){if(wave===8&&index===0)return 'boss';const pool=['wraith','runner',...(wave>=3?['archer']:[]),...(wave>=6?['guardian','sapper']:[])];return pool[index%pool.length];}
    if(inPortal()){if(portalRun.section===3&&portalRun.waveInSection===2&&index===0)return 'boss';const pool=portalRun.section===1?['wraith','wraith','runner']:portalRun.section===2?['wraith','runner','archer']:['wraith','guardian','archer'];return pool[index%pool.length];}

    if(game?.level===6)return globalThis.DenkmalGoethe.enemyType(wave,index);
    if(game?.level===7)return globalThis.DenkmalWesthofen.enemyType(wave,index,game.mode);
    if(game?.level===8)return globalThis.DenkmalWittenHeven.enemyType(wave,index,game.mode);
    if(game?.level===9)return globalThis.DenkmalHarkortberg.enemyType(wave,index,game.mode);
    if(game?.level===12)return globalThis.DenkmalGutSchede.enemy(wave,index)?.engineType;
    if(game?.level===11)return globalThis.DenkmalBlankenstein.enemyType(wave,index);if(game?.level===13)return globalThis.DenkmalDeilinghofen.enemyType(wave,index);if(game?.level===14)return globalThis.DenkmalWestig.enemyType(wave,index);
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
    const p=campaign20Plan(wave);if(p){return {name:p.boss?(game.level===8?'DENKMAL-BOSS · DER PFEILERWÄCHTER':'DENKMAL-BOSS · KAPITEL '+chapterNumber()):'KAPITEL '+chapterNumber()+' · ANGRIFF '+p.localWave+'/20',speedAll:1};}
    if(game?.mode==='campaign-pilot')return {name:wave<=2?'DIE SÜDFLANKE':wave<=5?'ZWEI FRONTEN':'VIER TORE',speedAll:1};
    if(game?.level===6)return {name:globalThis.DenkmalGoethe.waveName(wave)};
    if(game?.level===7)return {name:globalThis.DenkmalWesthofen.waveName(wave)};
    if(game?.level===8)return {name:globalThis.DenkmalWittenHeven.waveName(wave),...(globalThis.DenkmalWittenHeven.waveMods?.(wave,game.mode)||{})};
    if(game?.level===9)return {name:globalThis.DenkmalHarkortberg.waveName(wave),...(globalThis.DenkmalHarkortberg.waveMods?.(wave,game.mode)||{})};
    if(game?.level===12)return {name:globalThis.DenkmalGutSchede.name(wave)};
    if(game?.level===11){const mods=globalThis.DenkmalBlankenstein.waveMods?.(wave)||{};return {name:mods.name||globalThis.DenkmalBlankenstein.waveName(wave),...mods};}
    if(game?.level===13){const mods=globalThis.DenkmalDeilinghofen.waveMods?.(wave)||{};return {name:mods.name||globalThis.DenkmalDeilinghofen.waveName(wave),...mods};}
    if(game?.level===14){const mods=globalThis.DenkmalWestig.waveMods?.(wave)||{};return {name:mods.name||globalThis.DenkmalWestig.waveName(wave),...mods};}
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
  function bossAhead(wave){const next=campaign20Plan(wave);if(next?.boss)return ' · BOSSWELLE!';if(next){for(let d=1;d<=5;d++){if(campaign20Plan(wave+d)?.boss)return ' · BOSS IN '+(d===1?'EINER WELLE':d+' WELLEN');}}return '';}
  function readEndlessRecord(level){try{return Number(storage?.getItem('td2.endless.level'+level+'.record'))||0}catch{return 0}}
  function readPortalRecord(){try{return Number(storage?.getItem('td2.portal.record.section'))||0}catch{return 0}}
  function readRestoration(level){try{return Math.min(3,Number(storage?.getItem('td2.restoration.level'+level))||0)}catch{return 0}}
  function writeRestoration(level){try{const cur=readRestoration(level);if(cur<3)storage.setItem('td2.restoration.level'+level,String(cur+1))}catch{}}
  function writePortalRecord(section){try{const prev=readPortalRecord();if(section>prev)storage.setItem('td2.portal.record.section',String(section))}catch{}}
  function wavePreview(wave){
    const roles=game?.level===12?globalThis.DenkmalGutSchede?.roles(wave):null;
    if(roles){
      const counts={};
      for(const role of roles)counts[role]=(counts[role]||0)+1;
      return Object.entries(counts).map(([role,count])=>`${count}× ${role.toUpperCase()}`).join(' · ');
    }
    const comp=waveComposition(wave),airTypes=['shadowwing','gargoyle','stormwing'];const air=Object.entries(comp).filter(([t])=>airTypes.includes(t)).reduce((n,[,c])=>n+c,0);const total=Object.values(comp).reduce((n,c)=>n+c,0);const gates=campaign.getWaveGates?.(game.level,wave,game.mode)||[];const gateText=gates.length?' · ZULÄUFE '+gates.map(i=>i+1).join(', '):'';return `${total} GEGNER · ${total-air} BODEN${air?' · '+air+' LUFT':''} · `+Object.entries(comp).map(([type,count])=>`${count}× ${enemyLabels[type]||type.toUpperCase()}`).join(' · ')+gateText;
  }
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
  function clearInput(){autoWalk=null;keys={};touch={x:0,y:0};if(pointerId!==null&&stick.hasPointerCapture?.(pointerId)){try{stick.releasePointerCapture(pointerId);}catch{}}pointerId=null;activeTouchId=null;$('joystick').firstElementChild.style.transform='translate(0,0)';}
  function focusModal(el){touchContextUI?.close?.();clearInput();document.querySelectorAll('#app > :not(.modal)').forEach(n=>n.inert=true);if(el.id==='startScreen'&&journey){journey.show();return;}if(el.id==='startScreen')$(menuPanel==='home'?'menuCampaignBtn':'menuBackBtn').focus();else el.querySelector('button')?.focus();}
  function focusGame(){document.querySelectorAll('#app > :not(.modal)').forEach(n=>n.inert=false);canvas.focus({preventScroll:true});}
  function showFrameReport(lines=frameReport?.lines()||[]){
    const panel=$('frameReport');
    if(!panel)return;
    panel.hidden=!telemetryOn;panel.open=false;
    if(!telemetryOn){$('frameReadings').textContent='';return;}
    $('frameReadings').textContent=lines.length
      ?lines.join('\n\n')+'\n\nJe Welle das langsamste Messfenster ab 2 s. E und FX sind Spitzenwerte in diesem Fenster.'
      :'Für einen Messwert mindestens zwei Sekunden in einer laufenden Welle spielen.';
  }
  function pauseGame(){if(state!=='playing'||tutorialActive)return;pauseBuildMode=false;closeHudMenu();hideToast();state='paused';globalThis.TD2CrazyGames?.gameplayStop();frameReport?.interrupt();showFrameReport();touchContextUI?.close?.();clearInput();saga.stopVoice();$('pauseScreen').classList.remove('hidden');focusModal($('pauseScreen'));globalThis.DenkmalAudio?.pause(true);syncDeveloperPanel();updateUI();if(document.hasFocus?.())globalThis.TD2GameMonetize?.showBanner();globalThis.TD2Playgama?.showInterstitial('pause');}
  function resumeGame(){
    if(state!=='paused')return;
    if(pauseBuildMode)touchContextUI?.close?.();
    pauseBuildMode=false;
    closeHudMenu();
    hideToast();
    state='playing';
    globalThis.TD2CrazyGames?.gameplayStart();
    globalThis.DenkmalAudio?.pause(false);
    $('pauseScreen').classList.add('hidden');
    last=performance.now();
    focusGame();
    updateUI();
  }
    // v1.06: pause freezes combat, not building/upgrading. The pause screen
  // offers a build mode that hides the overlay while state stays 'paused',
  // so towers can be built/upgraded with the simulation stopped.
  function buildActionsAllowed(){return state==='playing'||(state==='paused'&&pauseBuildMode);}
  function enterPauseBuild(){if(state!=='paused')return false;pauseBuildMode=true;$('pauseScreen').classList.add('hidden');showToast('PAUSE · BAUEN UND AUFWERTEN MÖGLICH');updateUI();focusGame();return true;}
  globalThis.TD2GameMonetize?.bind({pause:()=>{if(state==='playing'){adPaused=true;pauseGame();}},resume:()=>{if(adPaused){adPaused=false;resumeGame();}}});
  globalThis.TD2Playgama?.bind({pause:()=>{if(state==='playing'){adPaused=true;pauseGame();}},resume:()=>{if(adPaused){adPaused=false;resumeGame();}}});
  function dodge(){if(state!=='playing'||tutorialActive||game.hero.dodgeCd>0)return;autoWalk=null;const h=game.hero;h.dodge=.18;h.dodgeCd=1.2*saga.stats(h).dodge*(game.heroProgress.perks.has('Federtritt')?.8:1);h.invuln=.35;h.dodgeX=facing.x;h.dodgeY=facing.y;spark(h.x,h.y,'#dbc07e',9);fx.sfx?.('dodge',h.character);}
  const rand=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

  let game,assetLevel=0;
  let selectedCharacter=preferences.character,runSerial=0;
  let originalIntroSlots=null;
  function reset(level=1,mode='campaign'){
    if(elements){
      const active=mode==='campaign';
      for(const kind of elements.kinds){
        if(active)enabledTowers.add(kind);
        else enabledTowers.delete(kind);
        $('arsenal').querySelector('[data-tower="'+kind+'"]').style.setProperty('display',active?'':'none','important');
      }
      $('arsenal').style.flexWrap=active?'wrap':'';
    }
    frameReport?.clear();
    // Return the shared report to its normal home before starting a new run.
    const reportPanel=$('frameReport');
    if(reportPanel?.parentElement===ui.gameover){
      $('resumeBtn').after(reportPanel);
      reportPanel.hidden=true;reportPanel.open=false;
      $('frameReadings').textContent='';
    }
    if(level===4)globalThis.DenkmalChurch?.requestChurch?.();
    if(!originalIntroSlots)originalIntroSlots=campaign.levels[1].slots;campaign.levels[1].slots=mode==='campaign-pilot'?CampaignBalance.profile(1,{pilot:true}).slots:originalIntroSlots;
    clearInput();speedMultiplier=(level>=2||mode==='endless')&&[1,2].includes(preferences.speed)?preferences.speed:1;time=0;shake=0;hitStop=0;facing={x:1,y:0};moveIntent={x:0,y:0};cameraLeadState={x:0,y:0};
    const definition=campaign.levels[level];
    const firstWave=(mode==='campaign'?campaign20?.chapter(level)?.firstWave:null)??definition.firstWave;
    if(level===8&&campaign.configureHeven){
      // Keep old routes and pads in fresh endless; preserve the active map on continuation.
      if(campaign.configureHeven(mode==='campaign'&&campaign20?.chapter(8)?'campaign':'endless')){
        globalThis.DenkmalWittenHevenArt?.release?.();
      }
    }
    game={runId:(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+(++runSerial)+'-'+Math.random().toString(36).slice(2)),spawnSerial:0,heroProgress:{level:1,xp:0,offer:[],perks:new Set()},level,mode,firstWave,wave:firstWave,elapsed:0,essence:definition.startEssence??(level===1?90:level===2?130:70),deathFx:[],selectedTower:'bow',developerRun:developerMode||!!elements&&!elements.campaign&&mode==='campaign',developerDrops:false,developerLoot:null,kills:0,waveSpawned:0,developerBossesThisWave:0,waveKilled:0,waveTotal:0,spawnTimer:1.2,intermission:5,echoCharge:0,echoUsedWave:false,echoBlockUntil:0,monumentHurtWave:false,monumentHurtPhase:false,memorialLights:[false,false,false,false],lightDarkIndex:-1,lightDarkUntil:0,bellUntil:0,mahnPulse:0,
      hero:{character:selectedCharacter,x:WORLD_W*.5+140,y:WORLD_H*.5+80,r:13,hp:100,maxHp:100,speed:205,damage:18,fireRate:.47,fireCd:0,range:340,dodgeCd:0,dodge:0,invuln:0,kind:'wand'},
      monument:{x:WORLD_W*.5,y:WORLD_H*.5,r:48,hp:mode==='portal'?500:Math.round(500*(1+.1*(mode==='campaign'||mode==='endless'?readRestoration(level):0))),maxHp:mode==='portal'?500:Math.round(500*(1+.1*(mode==='campaign'||mode==='endless'?readRestoration(level):0)))},
      enemies:[],militia:[],bullets:[],particles:[],damageTexts:[],loot:[],inventory:[],maxInventory:30,rewardedWaves:new Set(),towers:[],maxTowers:definition.maxTowers??(level===1?6:level===2?6:4)};
    if(pixelpunkDemo)game.developerRun=true;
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
    if(game?.level===11&&game.wave===game.firstWave&&game.intermission>0){
      const reveal=clamp(game.intermission/2.25,0,1);
      return {x:-125*reveal,y:-200*reveal};
    }
    if((game?.level===8||game?.level===9)&&game.wave===game.firstWave&&game.intermission>0&&portraitLayout()){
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
  // v1.05: minimum canvas buffer width on touch devices. STANDARD keeps at
  // least 360 CSS px of render width in portrait (640 landscape); the explicit
  // SPARMODUS may go to 300. HOCH is unchanged. Effects budgets shrink instead.
  function renderScaleFloor(width,height,mode=graphicsMode,mobile=mobileRender){
    if(!mobile||mode==='high')return 0;
    return Math.min(1,(height>width?(mode==='low'?300:360):640)/Math.max(1,width));
  }
  function resize(pauseOnResize=true){
    W=innerWidth;H=innerHeight;
    const cap=graphicsMode==='high'?1.75:qualityTier==='high'?(mobileRender?1:1.5):qualityTier==='medium'?(mobileRender?.85:1.25):mobileRender?.70:.85;
    // A tall phone can otherwise allocate several million canvas pixels even at DPR 1.
    // Choose the buffer size when the viewport/mode changes; never resize it in the render loop.
    const pixelBudget=mobileRender?(qualityTier==='high'?1400000:qualityTier==='medium'?750000:520000):Infinity;
    dpr=Math.min(cap,devicePixelRatio||1,Math.sqrt(pixelBudget/Math.max(1,W*H)))*(graphicsMode==='auto'&&mobileRender?adaptiveScale:1);
    dpr=Math.max(dpr,renderScaleFloor(W,H));
    zoom=zoomForMode();$('app').classList.toggle('portrait',portraitLayout());
    const pixelWidth=Math.round(W*dpr),pixelHeight=Math.round(H*dpr);
    const bufferChanged=canvas.width!==pixelWidth||canvas.height!==pixelHeight;
    if(canvas.width!==pixelWidth)canvas.width=pixelWidth;
    if(canvas.height!==pixelHeight)canvas.height=pixelHeight;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingQuality=graphicsMode==='high'?'medium':'low';
    if(game){updateCamera();if(bufferChanged&&!menuCoversWorld())draw();if(pauseOnResize&&state==='playing')pauseGame();}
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

  // The map, chronicle, quick start and gameplay guard share the same unlock rules.
  function campaignState(){
    const profile=lootModel.profile;
    const complete=[false,campaign.unlocked,profile.level3,profile.kirchendeCompleted,
      campaign.level4Completed,campaign.level5Completed,campaign.level6Completed,
      campaign.level7Completed,campaign.level8Completed,campaign.level9Completed,false,campaign.level11Completed,false,campaign.level13Completed,campaign.level14Completed];
    const open=[false,true,campaign.unlocked];
    campaign.route.forEach((id,index)=>{
      open[id]=!!(complete[id]||index===0||complete[campaign.route[index-1]]||
        (id===3&&profile.level3)||(id===8&&campaign.hevenUnlocked()));
    });
    const preview=[false,false,alpha8Preview,style2Preview,level4Preview,level5Preview,
      style2Preview,style2Preview,style2Preview,style2Preview];
    return {complete,open,preview};
  }
  function menuStatus(){
    const {complete,open,preview}=campaignState();
    for(const id of [1,2,3,4,5,6,7,8,9,11,13,14]){
      const key=id===1?'startBtn':`level${id}Btn`;
      setMapStatus(key,open[id]||preview[id],complete[id]);
      const button=$(key);
      if(!developerMode&&preview[id]&&!open[id]){
        const label=button?.querySelector('[data-map-status]');
        if(label)label.textContent='TESTVORSCHAU';
      }
      const progress=complete[id]?'complete':open[id]?'open':'locked';
      if(button?.dataset&&button.dataset.campaignProgress!==progress)button.dataset.campaignProgress=progress;
    }
    setMapStatus('endless5Btn',campaign.level5Completed);
    setMapStatus('endless6Btn',campaign.level6Completed);
    setMapStatus('endless7Btn',campaign.level7Completed);
    setMapStatus('endless8Btn',campaign.level8Completed);
    setMapStatus('endless9Btn',campaign.level9Completed);
    setMapStatus('endless1Btn',campaign.unlocked);
    setMapStatus('endlessBtn',lootModel.profile.level3);
    setMapStatus('endless3Btn',lootModel.profile.kirchendeCompleted);
    setMapStatus('endless4Btn',campaign.level4Completed);
    const cleared=campaign.route.filter(id=>complete[id]).length;
    const chapter=cleared===campaign.route.length?'Kampagne abgeschlossen':`Ruhrgebiet · ${cleared} von ${campaign.route.length} Denkmälern verteidigt`;
    $('menuCompactStatus').textContent=`${chapter} · Rucksack: ${lootModel.view(selectedCharacter).bag.length}/30${lootModel.view(selectedCharacter).overflow.length?' · '+lootModel.view(selectedCharacter).overflow.length+' weitere Gegenstände':''}`;
    if(elements?.campaign)$('menuCompactStatus').textContent+=' · Elementtürme aktiv';
    else if(elements)$('menuCompactStatus').textContent=elements.balanceTrial
      ? `TEST · Frost ${towerSpecs.frost.damage} · Gift ${towerSpecs.poison.damage} · Ohne Fortschritt und Beute`
      : 'ELEMENTTÜRME · Kampagnentest ohne Fortschritt und Beute';
    $('menuStorageWarning').textContent=lootModel.status;
    $('menuStorageWarning').hidden=!lootModel.status;
    if($('collectionSummary'))$('collectionSummary').textContent=`${lootModel.view(selectedCharacter).bag.length} von 30 Plätzen belegt · ${lootModel.view(selectedCharacter).overflow.length} weitere Gegenstände · Ausrüstung im Hauptmenü wechseln`;
    if($('saveStatus'))$('saveStatus').textContent=lootModel.status||'Deine Beute und Ausrüstung werden auf diesem Gerät gespeichert.';
    $('levelProgress').textContent=chapter+(campaign.storageAvailable?'':' · Fortschritt gilt nur für diese Sitzung');
  }
  // V4 alpha.4: the HUD menu is a <details> overlay; every screen switch must close it.
  function closeHudMenu(){const menu=$('hudMenu');if(menu)menu.open=false;hudMenuPaused=false;return true;}
  // v1.05: opening the in-game menu freezes the simulation in every play mode
  // (campaign, endless, portal) while the HUD stays readable behind the panel.
  // Closing it resumes exactly where the run stopped; no wave logic re-runs.
  function setHudMenuPaused(open){
    if(open&&pauseBuildMode)hideToast();
    hudMenuPaused=!!open&&state==='playing'&&!tutorialActive;
    if(hudMenuPaused){keys={};touch={x:0,y:0};}
    loopAccumulator=0;updateUI();
  }
  function hudMenuIsPaused(){return hudMenuPaused;}
  function closeScreens(){pauseBuildMode=false;clearTimeout(showWaveBanner.timer);$('waveBanner')?.classList.remove('show');globalThis.DenkmalAudio?.pause(false);closeHudMenu();tutorialActive=false;tutorialPending=false;globalThis.DenkmalLevelIntro?.stop();saga.stopVoice();for(const id of ['startScreen','pauseScreen','perkScreen','gameover','levelComplete','storyScreen','levelIntroScreen','characterScreen','inventoryScreen','introTutorial'])$(id).classList.add('hidden');}
  const introTutorialSteps=[
    {title:'Bauplatz antippen',text:'Tippe auf einen freien Bauplatz oder klicke ihn an. Dein Held läuft selbst dorthin. Mit WASD, dem Steuerstick oder einem neuen Klick brichst du den Weg ab.',target:()=>$('game')},
    {title:'Turm bauen',text:mobileRender?'Wähle einen Turm in der Auswahl. Rolle, Zieltyp, Kosten, Schaden, Tempo und Reichweite stehen dabei; der Ring auf der Karte zeigt die Reichweite. Tippe auf einen fertigen Turm, um ihn aufzuwerten, sein Ziel zu ändern oder ihn zu verkaufen.':'Wähle einen Turm in der Leiste. Rolle, Zieltyp, Kosten, Schaden, Tempo und Reichweite stehen dabei; der Ring auf der Karte zeigt die Reichweite. Baue mit E auf einem markierten Bauplatz oder klicke den Bauplatz an.',target:()=>mobileRender?$('game'):$('arsenal')},
    {title:'Welle starten',text:'In Kapitel 1 startet keine Welle von allein. Baue in Ruhe deine Verteidigung und starte die Welle erst mit WELLE STARTEN. Bewegen: WASD oder Steuerstick. Ausweichen: Leertaste. Seelenruf: F.',target:()=>mobileRender?$('compactHud'):$('objective')}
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
  function isIntro(){
    return game?.level===1||(game?.level===campaign.route[0]&&game.mode==='campaign'&&!game.developerRun&&!style2Preview&&!campaign.level7Completed);
  }
  function showIntroTutorial(){
    if(tutorialSeen()||!isIntro()||state!=='playing'){tutorialPending=false;return;}
    tutorialPending=false;tutorialActive=true;tutorialStepIndex=0;
    $('introTutorial').classList.remove('hidden');renderIntroTutorialStep();focusModal($('introTutorial'));
  }
  function queueIntroTutorial(){
    if(tutorialSeen()||!isIntro())return;
    tutorialPending=true;
    requestAnimationFrame(()=>{if(state==='playing'&&isIntro())showIntroTutorial();else tutorialPending=false;});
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
    globalThis.DenkmalEnemyAnimations?.release?.();
    if(level===7)globalThis.DenkmalBossFX?.release?.();
    globalThis.DenkmalAssets?.release('level:'+level);
    if(level===1)monumentImage=null;
    if(level===3||level===4)globalThis.DenkmalTerrain?.releaseGround?.(level);
    if(level===4)globalThis.Style2Level4Reference?.release?.();
    if(level<=2)globalThis.Style2Maps?.reset?.();
    if(level===5)globalThis.DenkmalHohensyburgArt?.release?.();
    if(level===6)globalThis.DenkmalGoetheArt?.release?.();
    if(level===7)globalThis.DenkmalWesthofenArt?.release?.();
    if(level===8)globalThis.DenkmalWittenHevenArt?.release?.();
    if(level===9)globalThis.DenkmalHarkortbergArt?.release?.();
    if(level===12)globalThis.DenkmalGutSchedeArt?.release?.();
    if(level===11)globalThis.DenkmalBlankensteinArt?.release?.();if(level===13)globalThis.DenkmalDeilinghofenArt?.release?.();if(level===14)globalThis.DenkmalWestigArt?.release?.();
    globalThis.Style2Phase6?.reset?.();
    globalThis.DenkmalMapPolish?.reset?.();globalThis.TD2DirectionalActions?.setLevel?.(0);
  }
  function mainMenu(){westhofenPilot?.reset();levelLoadRequest++;if(game&&state!=='start')collectWaveLoot();if(game?.developerRun){game.developerDrops=false;game.developerLoot=null;}releaseLevelArt(assetLevel);globalThis.TD2TowerArt?.release?.();assetLevel=0;closeScreens();clearInput();state='start';journey?.reset();showMenuPanel('home',false);menuStatus();ui.start.classList.remove('hidden');focusModal(ui.start);updateUI();}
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
  function portalWaveSetup(run=portalRun){game.waveSpawned=0;game.developerBossesThisWave=0;game.waveKilled=0;game.waveTotal=run.section===3&&run.waveInSection===2?12:10+run.section*3;game.spawnTimer=.6;game.intermission=999999;game.enemies=[];game.bullets=[];game.loot=[];if(run.section===run.maxSections&&run.waveInSection===2)saga.say?.('portalBoss');}
  function setupPortalSection(run=portalRun){
    const mapLevel=portalMapForSection(run.section);++levelLoadRequest;
    if(mapLevel===1)pendingMemorial(1);
    if(assetLevel!==mapLevel){globalThis.DenkmalAssets?.level(mapLevel);if(assetLevel)releaseLevelArt(assetLevel);assetLevel=mapLevel;}
    reset(mapLevel,'portal');tutorialPending=false;tutorialActive=false;closeScreens();state='playing';
    game.maxTowers=6;game.essence=run.gold;game.wave=(run.section-1)*2+run.waveInSection;
    game.monument.hp=game.monument.maxHp=100;
    const stats=globalThis.PortalPerks?.derive({},run.perkRanks||{})||{};game.hero.maxHp*=stats.healthMultiplier||1;
    game.hero.hp=run.heroHp===null?game.hero.maxHp:Math.min(game.hero.maxHp,run.heroHp);
    game.hero.y=campaign.center.y+720;game.hero.x=campaign.center.x+100;
    portalWaveSetup(run);portalInside=false;focusGame();updateCamera();updateUI();
    saga.say?.('portal'+mapLevel);
  }
  function startPortalRun({resume=false}={}){
    if(pixelpunkDemo)return;
    if(!portalStore||!globalThis.PortalPerks)return false;
    const saved=portalStore.load();portalSavedRevision=saved.status==='ok'?saved.run.revision:null;
    if(resume){if(saved.status!=='ok'||['finished','failed'].includes(saved.run.phase)){showToast('Kein fortsetzbarer Portalstand');return false;}portalRun=saved.run;selectedCharacter=portalRun.heroId;}
    else {if(saved.status==='incompatible'||saved.status==='corrupt'){showToast('Portalstand unlesbar · bestehende Daten bleiben erhalten');return false;}portalRun=PortalRun.create({runId:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),seed:Math.floor(Math.random()*4294967296),heroId:selectedCharacter,startBudget:towerSpecs.bow.cost*3,maxSections:3});}
    const section=portalRun.section+(resume&&portalRun.phase==='loading'?1:0);
    return prepareLevel(portalMapForSection(section),'portal',()=>beginPortalRun(resume));
  }
  function beginPortalRun(resume){
    portalRewardPending=null;saga.stopVoice();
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
    setText($('perkReason'),'ABSCHNITT GESICHERT');state='perk';clearInput();ui.perkGrid.innerHTML='';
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
    return prepareLevel(portalMapForSection(portalRun.section+1),'portal',finishPortalEntry);
  }
  function finishPortalEntry(){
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
  // Reuse the renderers' own requests. A permanent fallback is safe once
  // its source has failed, but never paint it while an image is in flight.
  function pendingMemorial(level){
    if(level===1){
      if(!monumentImage){
        const assets=globalThis.DenkmalAssets;
        if(assets?.get)monumentImage=assets.get(assets.levelAssets[1][0]);
        else{
          monumentImage=new Image();
          monumentImage.onerror=requestBackupAtlas;
          monumentImage.src = 'assets/monument-level1-style2.webp';
        }
      }
      if(monumentImage.complete&&monumentImage.naturalWidth===0)requestBackupAtlas();
      return !monumentImage.complete;
    }
    if(level===2&&globalThis.DenkmalAssets?.retain){
      const expansion=globalThis.V2Expansion;
      expansion?.image?.('legacy.webp');
      return !!expansion?.legacyPending?.('monument');
    }
    if(level===4)return !!globalThis.DenkmalChurch?.pendingMemorial?.();
    if(level===5)return !!globalThis.DenkmalHohensyburgArt?.pendingMemorial?.();
    return false;
  }
  function startGame(level=1,mode='campaign'){
    if(mode==='portal')return startPortalRun({resume:false});
    if(level===12&&(!developerMode||mode!=='campaign'||pixelpunkDemo))return;
    level=[1,2,3,4,5,6,7,8,9,11,12,13,14].includes(level)?level:1;
    if((level===11||level===13||level===14)&&mode!=='campaign')return;
    // Developer access never writes real unlock flags.
    if(!developerMode&&!pixelpunkDemo){
      const {complete,open,preview}=campaignState();
      if(mode==='endless'?!complete[level]:!open[level]&&!preview[level])return;
    }
    if(pixelpunkDemo){
      if(!['campaign','pixelpunk-demo'].includes(mode)||level!==demoLevels[demoStage])return;
      mode='pixelpunk-demo';
    }
    return prepareLevel(level,mode,()=>beginLevel(level,mode));
  }
  function prepareLevel(level,mode,enter){
    const request=++levelLoadRequest;
    if(!globalThis.TD2PrepareMap)return enter();
    const fromState=state,actor=selectedCharacter;
    globalThis.TD2PrepareMap(level,mode,actor,'prepare:'+request,()=>{
      if(request!==levelLoadRequest||state!==fromState||actor!==selectedCharacter)return false;
      enter();
      return assetLevel===level;
    }).catch(error=>{
      if(request!==levelLoadRequest)return;
      console.error('Karte konnte nicht geladen werden',error);
      showToast('Laden fehlgeschlagen · bitte erneut versuchen');
    });
    return true;
  }
  function beginLevel(level,mode){
    const request=levelLoadRequest,art=globalThis.KirchendeArt;
    if(pendingMemorial(level)){
      const fromState=state,deadline=performance.now()+15000;
      showToast('Denkmalgrafik wird geladen …');
      function resumeWhenReady(){
        if(request!==levelLoadRequest||state!==fromState)return;
        if(!pendingMemorial(level))return startGame(level,mode);
        if(performance.now()>=deadline)return showToast('Laden dauert zu lange · starte das Level erneut');
        setTimeout(resumeWhenReady,50);
      }
      setTimeout(resumeWhenReady,50);
      return;
    }
    // Keep the previous screen until the actual memorial is decoded.
    const registry=globalThis.DenkmalAssets;
    const requiredArt=level>=6?registry?.levelAssets?.[level]:null;
    if(level===9&&(!globalThis.DenkmalHarkortbergArt||!requiredArt?.length)){
      showToast('Harkortturm konnte nicht geladen werden · bitte Seite neu laden');return;
    }
    if(requiredArt?.some(url=>registry.status(url)!=='ready')){
      const fromState=state,group='start-memorial:'+request;
      showToast('Denkmalgrafik wird geladen …');
      registry.retain(group,requiredArt).then(images=>{
        if(request!==levelLoadRequest||state!==fromState)return;
        if(images.every(Boolean))beginLevel(level,mode);
        else showToast('Denkmalgrafik nicht verfügbar · starte das Level erneut');
      }).finally(()=>registry.release(group));
      return;
    }
    if(level===3&&art?.ready&&!art.ready('monument')){
      const fromState=state;showToast('Denkmalgrafik wird geladen …');
      art.load(true).then(()=>{
        if(request!==levelLoadRequest||state!==fromState)return;
        if(art.ready('monument'))beginLevel(level,mode);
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
    closeScreens();westhofenPilot?.reset();reset(level,mode);state='playing';globalThis.TD2CrazyGames?.gameplayStart();focusGame();fx.sfx?.('gameStart');last=performance.now();
    if(level===1){
      const storyShown=saga.chapter(1);
      if(!storyShown)queueIntroTutorial();
      else if(pixelpunkDemo){
        $('storyObjective').textContent='Überstehe je vier Wellen in der Einleitung, an der Ender Dorfkirche und am Harkortturm.';
        $('storyReward').textContent='Die Demo speichert keinen Fortschritt. Dein Kampagnenspielstand bleibt erhalten.';
      }
    }
    else if(isIntro()&&!tutorialSeen())queueIntroTutorial();
    else if(!harkortCampaign()&&!(level===3&&mode==='campaign'&&globalThis.DenkmalLevelIntro?.show(level)))showToast(campaign.levels[level].name);
    updateUI();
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
    lootUI?.close();
    if(journey){
      $('inventoryScreen').classList.remove('journey-saves','journey-gear');
      $('journeySaveHint').hidden=true;
      $('inventoryTitle').textContent='DIE RÜSTKAMMER';
    }
    $('inventoryScreen').classList.add('hidden');state=inventoryReturn;last=performance.now();
    if(state==='start'){menuStatus();ui.start.classList.remove('hidden');focusModal(ui.start);}else if(state==='paused'){$('pauseScreen').classList.remove('hidden');focusModal($('pauseScreen'));}else focusGame();updateUI();
  }
  function lootFor(){return {kind:'essence'};}
  function rewardWave(){
    if(game.rewardedWaves.has(game.wave))return;
    game.rewardedWaves.add(game.wave);
    if(game.heroProgress.perks.has('Nachschub'))game.essence+=12;
  }
  function isBoss(e){return e.type==='boss'||e.type==='uprooted';}
  function blankensteinBossName(wave){
    return game.level===12?(wave===10?'DER GEISTERHIRSCH':wave===20?'DER WALDWYRM':null):game.level===11?globalThis.DenkmalBlankenstein.bossName(wave):game.level===13?globalThis.DenkmalDeilinghofen.bossName(wave):game.level===14?globalThis.DenkmalWestig.bossName(wave):null;
  }

  // ===== Hemer-Kapitel IX & X: Gedenklichter und Bogenwand-Echo =====
  // Die vier Gedenklichter (Deilinghofen) entzuenden sich nur, wenn das
  // Ehrenmal in der zugehoerigen Fuenfer-Phase keinen Schaden genommen hat.
  // Das Echo der Bogenwand (Westig) laedt sich pro Welle ohne Denkmalschaden
  // auf; ein Mahnruf verbraucht die gesamte Ladung einmal pro Welle.
  function memorialLightActive(n){
    if(game?.level!==13)return false;
    if(game.lightDarkIndex===n-1&&game.lightDarkUntil>game.elapsed)return false;
    return !!(game.memorialLights||[])[n-1];
  }
  function memorialLightState(){return {lights:game.memorialLights||[],dark:(game.lightDarkUntil||0)>game.elapsed?game.lightDarkIndex:-1};}
  function memorialLightLabel(n){return n===1?'FROST- UND MAGIE-VERLANGSAMUNG HÄLT LÄNGER':n===2?'GLOCKENSCHLAG ZU WELLENBEGINN':n===3?'SAPPEURE UND BOSSE LANGSAMER AM EHRENMAL':'GEDENKMOMENT';}
  function darkenMemorialLight(){
    if(game?.level!==13)return;
    const lit=[0,1,2,3].filter(i=>(game.memorialLights||[])[i]&&(i!==game.lightDarkIndex||game.lightDarkUntil<=game.elapsed));
    if(!lit.length)return;
    game.lightDarkIndex=lit[Math.floor(Math.random()*lit.length)];
    game.lightDarkUntil=game.elapsed+8;
    showToast('DER NAMENLÖSCHER VERDUNKELT EIN GEDENKLICHT');
  }
  function hemerWaveReset(){game.monumentHurtWave=false;if((game.wave-game.firstWave)%5===0)game.monumentHurtPhase=false;}
  function hemerWaveClear(){
    if(game.level===13){
      const light=Math.floor(campaignWaveLabel(game.wave)/5);
      if(light>=1&&light<=4&&!(game.memorialLights||[])[light-1]&&!game.monumentHurtPhase){
        game.memorialLights[light-1]=true;
        showToast(`GEDENKLICHT ${light} ENTZÜNDET · ${memorialLightLabel(light)}`);
      }
    }else if(game.level===14){
      if(!game.monumentHurtWave&&game.echoBlockUntil<=game.elapsed)game.echoCharge=Math.min(3,(game.echoCharge||0)+1);
      game.echoUsedWave=false;
    }
  }
  function noteMonumentHit(){
    if(!game)return;
    game.monumentHurtWave=true;game.monumentHurtPhase=true;
    if(game.level===14&&(game.echoCharge||0)>0){game.echoCharge=0;showToast('DIE BOGENWAND VERSTUMMT · ECHO-LADUNG VERLOREN');}
  }
  function mahnPulse(){return Math.max(0,game?.mahnPulse||0);}
  function callMahnruf(){
    if(game?.level!==14||state!=='playing'||game.intermission>0)return;
    if(game.echoUsedWave){showToast('MAHNRUF SCHON IN DIESER WELLE GENUTZT');return;}
    const charge=game.echoCharge||0;
    if(charge<=0){showToast('KEINE ECHO-LADUNG · HALTE DAS EHRENMAL SCHADENFREI');return;}
    const m=game.monument,duration=charge===1?3:4;
    for(const e of game.enemies){
      if(e.dead||e.flying)continue;
      if(dist(e,m)>330)continue;
      e.slow=Math.max(e.slow||0,duration);e.slowFactor=Math.min(e.slowFactor||1,.58);
      if(charge>=2)e.echoMarkUntil=game.elapsed+duration;
      if(charge===3&&(e.type==='sapper'||e.type==='boss'))e.echoSlowUntil=game.elapsed+5;
    }
    game.echoCharge=0;game.echoUsedWave=true;game.mahnPulse=1;
    shake=Math.max(shake,4);spark(m.x,m.y-40,'#e2c48c',24);
    showWaveBanner('DER MAHNRUF DER BOGENWAND');fx.sfx?.('bossSpawn');
  }
  function hemerSpeedFactor(e){
    if(game.level===13&&memorialLightActive(3)&&(e.type==='sapper'||e.type==='boss')&&dist(e,game.monument)<260)return .8;
    if(game.level===14&&(e.echoSlowUntil||0)>game.elapsed&&(e.type==='sapper'||e.type==='boss'))return .8;
    return 1;
  }
  function hemerSlowDuration(b){const d=b.slowDuration||1.4;return memorialLightActive(1)&&b.kind==='mage'?d+.4:d;}
  function summonAt(x,y,type,count){
    for(let i=0;i<count;i++){
      if(countAlive()>=40)break;
      spawnEnemy(type,{x:x+rand(-42,42),y:y+rand(-42,42)},true);
      const e=game.enemies.at(-1);
      if(e){const path=campaign.levels[game.level].paths[e.gateIndex]||campaign.levels[game.level].paths[0];e.waypoint=path.length-1;e.prevX=e.x;e.prevY=e.y;}
    }
    spark(x,y-20,'#9affdf',14);
  }
  function hemerBossPhase(e){
    if(e.type!=='boss')return;
    if(game.level===13){
      if(game.wave===10)summonAt(e.x,e.y,'wraith',2);
      if(game.wave===20)darkenMemorialLight();
    }else if(game.level===14){
      if(game.wave===10){game.echoCharge=Math.max(0,(game.echoCharge||0)-1);summonAt(e.x,e.y,'wraith',2);}
      if(game.wave===20){game.echoBlockUntil=game.elapsed+6;showToast('DER VERGESSENSMACHER BLOCKIERT NEUE ECHO-LADUNG · 6 S');}
    }
  }

  function nextChapter(){
    if(game.level===12)return null;
    if(game.level===7&&style2Preview&&!campaign.level7Completed||
       game.level===6&&style2Preview&&!campaign.level6Completed||
       game.level===5&&level5Preview)return null;
    if(game.level<3)return game.level+1; // legacy tutorial runs
    return campaign.route[campaign.route.indexOf(game.level)+1]??null;
  }
  function completeLevel(){
    if(inWesthofenPilot())hideToast();
    const result=$('levelComplete');
    const harkortFinale=harkortCampaign()&&!game.developerRun;
    result.classList.toggle('harkort-finale',harkortFinale);
    $('levelCompleteKicker').textContent='KAPITEL ABGESCHLOSSEN';
    $('completeMenuBtn').textContent=harkortFinale?'ZUR REISE':'HAUPTMENÜ';
    $('continueEndlessBtn').textContent=harkortFinale?'ENDLOS WEITERSPIELEN':'DIESE KARTE ENDLOS SPIELEN';
    if(pixelpunkDemo&&game.mode==='pixelpunk-demo'){
      saga.stopVoice();state='levelcomplete';globalThis.TD2CrazyGames?.gameplayStop();clearInput();game.enemies=[];game.bullets=[];game.loot=[];
      const final=demoStage===demoLevels.length-1;
      $('levelCompleteTitle').textContent=final?'PIXELPUNK-DEMO GESCHAFFT':'VIER WELLEN GESCHAFFT';
      $('levelSaveNote').textContent='Demo · Dein Kampagnenspielstand bleibt unverändert.';
      $('levelCompleteInfo').textContent=final?'Alle 12 Demo-Wellen geschafft · Entdecke die vollständige Kampagne in Denkmal TD2.':'Nächster Schauplatz der PixelPunk-Demo ist bereit.';
      $('nextLevelBtn').textContent=final?'DEMO NEU STARTEN':'NÄCHSTES DEMO-LEVEL';
      $('continueEndlessBtn').classList.add('hidden');
      $('levelComplete').classList.remove('hidden');focusModal($('levelComplete'));fx.sfx?.('victory');updateUI();return;
    }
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
      else if(game.level===9)campaign.completeLevel9();
      else if(game.level===11)campaign.completeLevel11();
      else if(game.level===13)campaign.completeLevel13();
      else if(game.level===14)campaign.completeLevel14();
    }
    saga.stopVoice();state='levelcomplete';globalThis.TD2CrazyGames?.gameplayStop();clearInput();game.enemies=[];game.bullets=[];game.loot=[];
    $('levelCompleteTitle').textContent=game.level===12?'GUT SCHEDE · TESTLAUF BESTANDEN':game.level===11?'BURG BLANKENSTEIN IST SICHER':game.level===13?'DIE NAMEN AM KIRCHHOF SIND GESICHERT':game.level===14?'DER MAHNRUF DER BOGENWAND ERTÖNT':game.level===9?'HARKORTTURM IST SICHER':game.level===8?'HEVEN IST SICHER':game.level===7?'WESTHOFEN IST SICHER':game.level===6?'DIE GOETHESTRASSE IST SICHER':game.level===5?'HOHENSYBURG IST SICHER':game.level===1?'DAS LABYRINTH IST OFFEN':game.level===2?'KIRCHENDE IST OFFEN':game.level===3?'DIE DORFKIRCHE IST OFFEN':'DER SCHLAFENDE LÖWE IST SICHER';
    $('levelSaveNote').textContent=westhofenPilot?.preview&&!game.developerRun&&!lootModel.status&&campaign.storageAvailable
      ?westhofenPilot.text('Fortschritt in dieser Vorschau gespeichert.','Progress saved in this preview.')
      :game.developerRun?'DEVELOPER-TESTLAUF · Kein Kampagnenfortschritt und keine Beute gespeichert.':(style2Preview&&game.level===6||level5Preview&&game.level===5||style2Preview&&game.level===7)?'Testvorschau abgeschlossen · Kampagnenfortschritt wurde nicht verändert.':lootModel.status||(!campaign.storageAvailable?'Speichern nicht möglich · Fortschritt gilt nur für diese Sitzung.':'Fortschritt und Beute wurden gespeichert.');
    const next=nextChapter();
    const destination=globalThis.TD2LevelGallery?.levelMeta.find(entry=>entry.id===next)?.name||
      (next?campaign.levels[next].name:'');
    $('levelCompleteInfo').textContent=next?`Nächstes Ziel · ${destination}`:
      game.level===12?'Der Waldwyrm ist besiegt · 20 Testwellen.':game.level===11?'Der Schatten im Tor ist besiegt · 20 Wellen überstanden.':game.level===13?'Der Glockenwächter ist besiegt · die Namen am Kirchhof sind sicher.':game.level===14?'Der Vergessensmacher ist besiegt · die Bogenwand mahnt weiter.':
      game.level===9?'Harkortturm verteidigt · Ende der Route.':'Vorschau beendet · Weiter im Endlosmodus.';
    $('nextLevelBtn').textContent=next?`${destination.toUpperCase()} STARTEN`:
      (game.level===11||game.level===12||game.level===14)?'ERNEUT SPIELEN':game.level===9?'HARKORTTURM ENDLOS':game.level===7?'WESTHOFEN ENDLOS':game.level===6?'GOETHESTRASSE ENDLOS':'HOHENSYBURG ENDLOS';
    if(!game.developerRun&&game.mode!=='portal'&&game.mode!=='campaign-pilot'){
      const r=readRestoration(game.level);
      $('levelSaveNote').textContent+=` · Denkmal-Restaurierung: Stufe ${r}/3 · +${r*10}% Denkmal-Gesundheit auf dieser Karte`;
    }
    if(harkortFinale){
      const {complete}=campaignState();
      const defended=campaign.route.filter(id=>complete[id]).length;
      $('harkortFinaleWaves').textContent=`${campaignWaveLabel(game.wave)} / ${waveLimit()}`;
      $('harkortFinaleSites').textContent=`${defended} / ${campaign.route.length}`;
      // Harkort is now chapter VII: keep the normal next-level action to Burg.
      hideToast();
      clearTimeout(showWaveBanner.timer);
      $('waveBanner')?.classList.remove('show');
    }
    $('continueEndlessBtn').classList.toggle('hidden',game.level===1||game.level===11||game.level===12||game.level===13||game.level===14);
    $('levelComplete').classList.remove('hidden');focusModal($('levelComplete'));fx.sfx?.('victory');updateUI();globalThis.TD2GameMonetize?.showBanner();globalThis.TD2Playgama?.sendMessage('level_completed');globalThis.TD2Playgama?.showInterstitial('level_completed');
  }
  function continueEndless(){if(pixelpunkDemo||state!=='levelcomplete'||game.level===11||game.level===12||game.level===13||game.level===14)return;if(game.level===8&&campaign20Plan(game.wave))game.wave=campaign.levels[8].lastWave;game.mode='endless';state='playing';$('levelComplete').classList.add('hidden');endWave();}
  // v1.05 toast queue: one visible toast at a time, keyed toasts replace
  // themselves, everything expires (max 4 s) and ends hidden. Toasts never
  // cover a modal (pause, defeat, menus) because they are dropped then.
  function hideToast(){clearTimeout(toastTimer);toastQueue=[];toastActive=null;ui.toast.hidden=true;ui.toast.classList.remove('show');}
  function pumpToast(){
    if(toastActive||!toastQueue.length)return;
    toastActive=toastQueue.shift();
    ui.toast.hidden=false;ui.toast.textContent=toastActive.text;ui.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>{toastActive=null;ui.toast.classList.remove('show');ui.toast.hidden=true;pumpToast();},toastActive.duration);
  }
  function dismissToast(key){
    if(!key)return;
    toastQueue=toastQueue.filter(item=>item.key!==key);
    if(toastActive?.key===key){clearTimeout(toastTimer);toastActive=null;ui.toast.classList.remove('show');ui.toast.hidden=true;pumpToast();}
  }
  function showToast(t,options={}){
    if(document.querySelector('.modal:not(.hidden)'))return;
    const item={text:t,key:options.key||null,duration:Math.min(4000,Math.max(900,options.duration||2200))};
    if(item.key)dismissToast(item.key);
    // Plain status toasts replace each other (latest wins, e.g. tower
    // upgrades); a keyed toast such as auto-walk is never overwritten.
    else if(toastActive&&!toastActive.key){clearTimeout(toastTimer);toastActive=null;}
    toastQueue.push(item);
    while(toastQueue.length>3)toastQueue.shift();
    pumpToast();
  }
  function showWaveBanner(label){
    const el=$('waveBanner');if(!el)return;setText(el,label);el.classList.remove('show');void el.offsetWidth;el.classList.add('show');
    clearTimeout(showWaveBanner.timer);showWaveBanner.timer=setTimeout(()=>el.classList.remove('show'),1250);
  }
  // Injected bosses count towards wave completion but occupy no slot in the wave plan.
  function nextWaveSpawnIndex(){return game.waveSpawned-game.developerBossesThisWave;}
  function spawnEnemy(typeOverride,spawnPoint,inject){
    if(countAlive()>=40)return;
    const spawnIndex=nextWaveSpawnIndex();
    const level=campaign.levels[game.level],activeGates=inPortal()?portalGates(portalRun.section):game.mode==='campaign-pilot'?(game.wave<=2?[2]:game.wave<=5?[1,3]:[0,1,2,3]):campaign.getWaveGates(game.level,game.wave,game.mode),gateIndex=activeGates[spawnIndex%activeGates.length];
    const type=enemySpecs[typeOverride]?typeOverride:enemyTypeForSpawn(game.wave,spawnIndex),base=enemySpecs[type],plan=applyWavePlan(type,base,game.wave);
    const spawn=spawnPoint||(base.flying&&level.airGate?level.airGate:level.gates[gateIndex]),{x,y}=spawn;
    // Later chapters use global wave IDs, but enemy scaling must remain relative to the chapter.
    const chapterWave=campaign20Plan(game.wave),combatWave=campaignWaveLabel(game.wave);
    // Apply journey pressure once, here; campaign wave plans only control composition and pacing.
    const journey=Math.max(0,(campaign.route||[]).indexOf(game.level));const learningCurve=journey===0&&chapterWave&&chapterWave.localWave<=3?.85:1;const chapterPressure=(chapterWave||harkortCampaign()?1+journey*.12:1)*learningCurve;
    const hpScale=(1+Math.max(0,combatWave-1)*.17)*plan.hp*chapterPressure,damageScale=(1+Math.max(0,combatWave-1)*.07)*plan.damage*chapterPressure,speedScale=(game.level===2?1.16:1)*plan.speed;
    const maxHp=base.hp*(inPortal()?1+.08*(portalRun.section-1):hpScale);
    const enemy={spawnId:String(++game.spawnSerial),x,y,prevX:x,prevY:y,velX:0,velY:0,ghostHp:maxHp,visualVariant:game.waveSpawned,gateIndex,waypoint:1,type,hit:0,hitKick:0,attackAnim:0,slow:0,slowFactor:1,enraged:false,shieldBroken:false,phase:(type==='boss'||type==='uprooted')?1:0,
      flying:!!base.flying,r:base.r,hp:maxHp,maxHp,speed:base.speed*(inPortal()?1:speedScale),damage:base.damage*(inPortal()?1+.05*(portalRun.section-1):damageScale),
      attackCd:0,attackRange:base.attackRange||0,attackCooldown:(base.attackCooldown||.85)*plan.cooldown,armor:clamp((base.armor||0)+plan.armor,0,.7),focusMonument:!!base.focusMonument,miniBoss:!!wavePlan(game.wave).miniBoss&&((game.level!==11&&game.level!==13&&game.level!==14)||type==='boss')};
    if(game.level===12)enemy.gutSchedeRole=globalThis.DenkmalGutSchede.enemy(game.wave,spawnIndex)?.role;
    if(game.level===13){
      if(game.waveSpawned===0&&memorialLightActive(2))game.bellUntil=game.elapsed+4;
      if(game.bellUntil>game.elapsed){enemy.slow=Math.max(enemy.slow,game.bellUntil-game.elapsed);enemy.slowFactor=Math.min(enemy.slowFactor,.58);}
    }
    if(game.waveSpawned===0){
      const limit=isBoss(enemy)||chapterWave||harkortCampaign()||game.level===11||game.level===12||game.level===13||game.level===14?waveLimit():null;
      const label=isBoss(enemy)?'BOSSWELLE':'WELLE';
      const progress=campaignWaveLabel(game.wave)+(limit?'/'+limit:'');
      const detail=chapterWave?'KAPITEL '+chapterNumber():wavePlan(game.wave).name;
      showWaveBanner(label+' '+progress+' · '+detail);
    }
    game.enemies.push(enemy);if(inject)game.waveTotal++;else game.waveSpawned++;
    if(!base.flying&&time-lastGateSurge>1.2&&!lowFX()){lastGateSurge=time;gateSurges.push({x,y,age:0});}
    if(type==='boss'||type==='uprooted'){hideToast();fx.sfx?.('bossSpawn',enemy)}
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
    const aim=interceptPoint(from,target,speed);const d=dist(from,aim)||1;const bullet={heroShot,kind:from.kind||'magic',level:from.level||1,x:from.x,y:from.y,vx:(aim.x-from.x)/d*speed,vy:(aim.y-from.y)/d*speed,r:effect.splash?7:4,damage,life:1.1,color,...effect};
    if(!heroShot)globalThis.TD2TowerArt?.trackShot?.(bullet,(d-(target.r||0)-bullet.r)/speed);
    else saga.trackShot?.(bullet,from,target,(d-(target.r||0)-bullet.r)/speed);
    game.bullets.push(bullet);fx.burst(game,bullet,false,audioOn,reducedMotion,heroShot?from.character:null);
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
    const slowed=(e.slow||0)>0,cannon=slowed&&b.kind==='cannon';
    return {
      impact:cannon?1.25:1,
      splash:b.splash||0,
      splashFactor:(b.splashFactor??.58)*(cannon?1.25:1),
      chain:(b.chain||0)+(slowed&&b.kind==='rift'?1:0),
      chainRange:b.chainRange||108
    };
  }
  // v1.04 first-10-minutes: chapter 1 waves 1-3 wait for the player.
  // v1.06: every campaign build phase is manual (no 5-6 s countdown forcing
  // the wave start, also not after a level-up/perk choice). Endless keeps
  // the finite countdown so AFK runs keep flowing; portal has its own
  // build phase; campaign-pilot stays scripted.
  function manualBuildPhase(){return !!game&&game.mode==='campaign';}
  function startAutoWalk(target){
    autoWalk=target;
    if(game.level===11){
      const via=globalThis.DenkmalBlankenstein.detour(game.hero,target,campaign.levels[11].castleFootprint,campaign.center);
      if(via.length)autoWalk={...target,via};
    }
    showToast(target.tower?'HELD LÄUFT ZUM TURM':'HELD LÄUFT ZUM BAUPLATZ',{key:'auto-walk',duration:4000});
  }
  function launchWave(){if(inPortal()){if(state!=='playing'||portalRun.phase!=='build')return;if(!portalTransition({type:'START'},portalSnapshot()))return;}if(state==='playing'&&!tutorialActive&&game.intermission>0){game.intermission=0;game.spawnTimer=.4;fx.sfx?.('waveLaunch');updateUI();}}
  function collectWaveLoot(){game.essence+=game.loot.length*4;game.loot=[];}
  function nearest(from,range){let best=null,bd=range*range;for(const e of game.enemies){if(e.dead)continue;const dx=from.x-e.x,dy=from.y-e.y,d=dx*dx+dy*dy;if(d<bd){bd=d;best=e}}return best}
  // Object pool for particles to reduce GC pressure
  const particlePool=[],sparkParticles=new WeakSet();
  function getPooledParticle(){
    return particlePool.pop()||{};
  }
  function returnParticle(p){
    if(sparkParticles.has(p)&&particlePool.length<200)particlePool.push(p);
  }
  function spark(x,y,color,n=7){
    if(lowFX())n=Math.min(n,3);else if(medFX())n=Math.min(n,5);
    for(let i=0;i<n&&game.particles.length<fx.MAX_PARTICLES;i++){
      const p=getPooledParticle();sparkParticles.add(p);
      p.x=x;p.y=y;p.vx=rand(-90,90);p.vy=rand(-90,90);
      p.life=rand(.2,.6);p.max=.6;p.r=rand(1,3);p.color=color;
      game.particles.push(p);
    }
  }
  function bossPhaseLabel(phase){return ['I','II','III'][clamp((phase||1)-1,0,2)];}
  function updateEnemyPressure(e){
    if(e.dead)return;
    const ratio=e.hp/e.maxHp;
    if(e.type==='runner'&&!e.enraged&&ratio<=.45){e.enraged=true;e.speed*=1.28;e.damage*=1.08;e.hitKick=1;spark(e.x,e.y,'#ef8b62',12);}
    if(e.type==='guardian'&&!e.shieldBroken&&ratio<=.5){e.shieldBroken=true;e.armor=Math.max(0,e.armor-.2);e.speed*=1.18;e.hitKick=1;spark(e.x,e.y,'#d9c47a',16);}
    if(e.type==='boss'){
      const next=ratio<=.33?3:ratio<=.66?2:1;
      if(next>(e.phase||1)){
        if(game.level===7&&!reducedMotion)globalThis.DenkmalBossFX?.transition?.(e,time);
        while((e.phase||1)<next){e.phase=(e.phase||1)+1;if(e.phase===2){e.speed*=1.18;e.damage*=1.08;e.attackCooldown*=.88;e.armor=Math.max(e.armor,.06);}else if(e.phase===3){e.speed*=1.15;e.damage*=1.12;e.attackCooldown*=.82;e.armor=Math.max(e.armor,.12);}hemerBossPhase(e);}
        e.hitKick=1.4;shake=Math.max(shake,10);spark(e.x,e.y,'#ef7158',28);showWaveBanner(`${blankensteinBossName(game.wave)||'BELAGERER'} · PHASE ${bossPhaseLabel(e.phase)}`);fx.enemySfx?.(e,'phase','bossSpawn');
      }
    }
  }
  function spawnDeathFx(e){if(!game||e.deathFxEmitted)return;e.deathFxEmitted=true;game.deathFx.push({gutSchedeRole:e.gutSchedeRole,x:e.x,y:e.y,type:e.type,visualVariant:e.visualVariant||0,flying:!!e.flying,r:e.r||12,velX:e.velX||0,velY:e.velY||0,targetX:e.targetX,targetY:e.targetY,deathDirection:globalThis.TD2DirectionalActions?.enemyDirection(e,{x:e.targetX,y:e.targetY},e.attackAnim>0?'attack':'hit')||e.direction,direction:e.direction,life:.65,maxLife:.65});}
  function retireEnemy(e){if(e.dead)return;spawnDeathFx(e);e.dead=true;fx.sfx?.('enemyDie',e);game.waveKilled++;if(!inPortal())game.essence+=enemySpecs[e.type]?.bounty||2;spark(e.x,e.y,'#d76b50',18);}
  function portalHit(e,damage,impact){
    if(!inPortal()||impact.effectOrigin==='perk')return damage;
    const ps=perkStats();
    if(impact.heroShot){
      if(ps.mark)e.portalMarkUntil=game.elapsed+2;
      if(game.hero.portalCounter){damage*=1+ps.counter;game.hero.portalCounter=false;}
    }else if(impact.towerShot){
      if(e.portalMarkUntil>game.elapsed){damage*=1+ps.mark;e.portalMarkUntil=0;}
      if(ps.slow){e.slow=Math.max(e.slow||0,1);e.slowFactor=Math.min(e.slowFactor||1,1-ps.slow);}
      if(ps.counter&&game.elapsed>=(game.hero.portalCounterAt||0)){game.hero.portalCounter=true;game.hero.portalCounterAt=game.elapsed+2;}
    }
    return damage;
  }
  // B-Pass Frost-Kombo: verlangsamte (gefrostete) Ziele erleiden +25% Schaden.
  // Der Slow-ausloesende Treffer selbst zaehlt nicht (slow wird nach hurtEnemy gesetzt).
  const FROST_COMBO=1.25;
  function hurtEnemy(e,dmg,impact={}){if(e.dead)return 0;dmg=portalHit(e,dmg,impact);const before=e.hp;const crit=!impact.fixedDamage&&Math.random()<(.09+(impact.heroShot?(game.hero.gear?.crit||0):0));dmg*=crit?2:1;if(impact.heroShot&&game.hero.gear?.powers.wardlight&&e.shield>0)dmg*=1.25;if(!impact.bypassShield&&kirchende&&e.shield>0)dmg=kirchende.applyShieldDamage(e,dmg).hpDamage;dmg*=impact.fixedDamage?1:1-Math.max(0,(e.armor||0)-(impact.heroShot&&game.hero.gear?.powers.splinter?.1:0));if(e.slow>0||e.echoMarkUntil>game.elapsed)dmg*=FROST_COMBO;e.hp-=dmg;if(e.hp<=0)e.dead=true;if(inWesthofenPilot()&&!reducedMotion&&(crit||(!lowFX()&&e.dead)))westhofenPilot.markImpact(e,time,crit);if(e.type==='uprooted')kirchende?.registerBossHit(e,dmg);fx.damage?.(game,e.x,e.y-e.r-10,dmg,{crit,reduced:lowFX()});e.hit=.1;e.hitKick=Math.max(e.hitKick||0,crit?1:.55);spark(e.x,e.y,crit?'#fff1a6':'#e6c57b',crit?12:5);const bossHit=isBoss(e);const impactShake=bossHit?3:(impact.shake||0);if(impactShake>0)shake=Math.max(shake,impactShake);if(!reducedMotion&&(bossHit||impact.hitStop>0))hitStop=Math.max(hitStop,bossHit ? .045 : (impact.hitStop||0));if(e.hp>0){fx.enemySfx?.(e,'hit');updateEnemyPressure(e);}if(impact.heroShot&&game.hero.gear?.powers.grove){game.hero.groveHits=(game.hero.groveHits||0)+1;if(game.hero.groveHits%5===0)for(const other of game.enemies){if(other!==e&&!other.dead&&dist(e,other)<=60)hurtEnemy(other,saga.stats(game.hero).damage*.2);}}if(e.hp<=0){fx.sfx?.('enemyDie',e);game.kills++;game.waveKilled++;if(!inPortal())game.essence+=enemySpecs[e.type]?.bounty||2;spawnDeathFx(e);e.dead=true;saga.onKill(e);
      if(!inPortal()){
        const h=game.hero;
        game.heroProgress.xp+=isBoss(e)?5:1;
        if(game.heroProgress.perks.has('Seelenernte'))h.soul=Math.min(100,h.soul+3);
        if(game.heroProgress.perks.has('Lebensfunke'))h.hp=Math.min(h.maxHp,h.hp+2);
      }
      const drops=inPortal()?0:isBoss(e)?9:1;for(let i=0;i<drops;i++)game.loot.push({x:e.x+rand(-18,18),y:e.y+rand(-18,18),r:isBoss(e)?7:5,life:12,vx:rand(-20,20),vy:rand(-20,20),...lootFor(e,i)});spark(e.x,e.y,isBoss(e)?'#f5a14f':'#72d0c2',isBoss(e)?34:11);if(isBoss(e)){if(!game.developerRun){// Portal-Bossbeute nutzt weiter den Einleitungs-Pool (mapId 1), unabhaengig von der Abschnittskarte.
const request={mapId:inPortal()?1:game.level,wave:game.wave,bossType:e.type,runId:inPortal()?portalRun.runId:game.runId,spawnId:inPortal()?'section-'+portalRun.section+'-boss':e.spawnId};const reward=lootModel.claimBoss(request);if(inPortal())portalRewardPending=reward.persisted?null:request;game.inventory=lootModel.view(selectedCharacter).bag;if(reward.item)showToast(reward.state==='granted'?reward.item.name+' · '+globalThis.DenkmalLoot.rarities[reward.item.rarity].label+' · '+(reward.persisted?'BOSSBEUTE GESICHERT':'NUR IN DIESER SITZUNG'):'BOSSFUND AUSSTEHEND · EXPORT ODER INVENTAR PRÜFEN');fx.sfx?.('bossLoot')}else claimDeveloperDrop(e,true);}else if(!inPortal()){
      // Test runs may not write drops to the normal inventory.
      if(!game.developerRun){
        const reward=lootModel.claimEnemy({mapId:game.level,wave:game.wave,enemyType:e.type,runId:game.runId,spawnId:e.spawnId});
        if(reward.item){game.inventory=lootModel.view(selectedCharacter).bag;showToast(reward.state==='granted'?reward.item.name+' · '+globalThis.DenkmalLoot.rarities[reward.item.rarity].label+' · '+(reward.persisted?'BEUTE GESICHERT':'NUR IN DIESER SITZUNG'):'FUND AUSSTEHEND · EXPORT ODER INVENTAR PRÜFEN');fx.sfx?.('lootItem');}
      }else claimDeveloperDrop(e,false);
    }}return Math.max(0,Math.min(before,dmg));}
  function towerPosition(){const h=game.hero,p={x:h.x+facing.x*58,y:h.y+facing.y*58};return campaign.nearestSlot(p,game.level)||p;}
  function placementPreview(){
    if(!game||state!=='playing')return null;
    const h=game.hero,probe={x:h.x+facing.x*58,y:h.y+facing.y*58},p=autoWalk?.slot||campaign.nearestSlot(probe,game.level);
    if(!p||game.towers.some(t=>dist(t,p)<20))return null;
    const spec=towerSpecs[game.selectedTower],role=towerRoles[game.selectedTower]||{label:'TURM',icon:'▲'};
    return {x:p.x,y:p.y,kind:game.selectedTower,cost:spec.cost,range:spec.range,color:spec.color,role:role.label,icon:role.icon,affordable:game.essence>=spec.cost&&game.towers.length<game.maxTowers,valid:placementError(p)===''};
  }
  function buildContextActive(){if(!buildActionsAllowed())return false;return placementError(towerPosition())==='';}
  function placementError(p){const level=campaign.levels[game.level];if(level.slots.length&&!level.slots.some(s=>dist(s,p)<1))return 'NUR AUF MARKIERTEN BAUPLÄTZEN';if(level.gates.some(g=>dist(g,p)<75))return 'TOR FREIHALTEN';if(p.x<28||p.x>WORLD_W-28||p.y<28||p.y>WORLD_H-28)return 'ZU NAH AM WELTRAND';if(level.paths.some(path=>campaign.pathDistance(p,path)<64))return 'NEBEN DEM WEG BAUEN';if(dist(p,game.monument)<110)return 'ZU NAH AM MONUMENT';if(game.towers.some(t=>dist(p,t)<62))return 'BAUPLATZ BELEGT';return '';}
  function buildTowerAt(p){
    if(!buildActionsAllowed())return;
    if(inPortal()&&!['build','combat'].includes(portalRun.phase))return;
    // Retired towers remain loadable in existing saves, but cannot be built anew.
    if(!enabledTowers.has(game.selectedTower))return;
    const spec=towerSpecs[game.selectedTower];if(game.essence<spec.cost)return showToast('NOCH '+(spec.cost-game.essence)+' ESSENZ NÖTIG');if(game.towers.length>=game.maxTowers)return showToast('TURMLIMIT ERREICHT');
    const error=placementError(p);if(error)return showToast(error);
    if(game.selectedTower==='barracks')globalThis.DenkmalBarracks?.preload();game.essence-=spec.cost;const tower={...p,r:18,damage:spec.damage,baseDamage:spec.damage,fireRate:spec.rate,baseFireRate:spec.rate,fireCd:.1,range:spec.range,baseRange:spec.range,kind:game.selectedTower,level:1,spent:spec.cost,upgrades:{damage:0,range:0,speed:0},recruitCd:0,targetMode:'first'};applyTowerTier(tower);game.towers.push(tower);spark(p.x,p.y,'#d9b66b',18);dismissToast('auto-walk');hideTowerTooltip();showToast(spec.name.toUpperCase()+' ERRICHTET');fx.sfx?.('towerBuild');updateUI();
  }
  function buildTower(){buildTowerAt(towerPosition());}
  function nearbyTower(){let best=null,bd=8464;for(const t of game.towers){const dx=game.hero.x-t.x,dy=game.hero.y-t.y,d=dx*dx+dy*dy;if(d<bd){bd=d;best=t}}return best}
  function cycleTargetMode(t=nearbyTower()){
    if(!buildActionsAllowed())return;
    if(!t||!game.towers.includes(t))return showToast('TURM NICHT MEHR VORHANDEN');
    const index=targetModes.indexOf(t.targetMode||'first');t.targetMode=targetModes[(index+1)%targetModes.length];
    showToast(`ZIELPRIORITÄT · ${targetLabels[t.targetMode]}`);updateUI();
  }
  // Tier-specific mechanics are applied once per level, including towers restored from older saves.
  const towerTierProfiles=Object.freeze({
    bow:Object.freeze([{pierce:1},{pierce:2},{pierce:3},{pierce:4},{pierce:5}]),
    cannon:Object.freeze([{splash:64,splashFactor:.58},{splash:78,splashFactor:.60},{splash:92,splashFactor:.62},{splash:101,splashFactor:.63},{splash:110,splashFactor:.64}]),
    mage:Object.freeze([{slow:.58,slowDuration:1.6,slowSplash:0},{slow:.50,slowDuration:1.9,slowSplash:0},{slow:.44,slowDuration:2.2,slowSplash:46},{slow:.41,slowDuration:2.3,slowSplash:56},{slow:.38,slowDuration:2.4,slowSplash:66}]),
    rift:Object.freeze([{chain:2,chainRange:108},{chain:3,chainRange:120},{chain:4,chainRange:132},{chain:5,chainRange:140},{chain:6,chainRange:148}]),
    boomerang:Object.freeze([{}, {}, {}, {}, {}]),
    barracks:Object.freeze([{}, {}, {}, {}, {}])
  });
  const TOWER_MAX_LEVEL=5;
  const TOWER_UPGRADE_COSTS=Object.freeze([0,20,35,55,80]);
  const STAT_UPGRADE_COSTS=Object.freeze([0,18,28,42,60]);
  function applyTowerTier(t){
    if(!t||!Number.isFinite(t.level))return false;
    const profile=towerTierProfiles[t.kind]?.[clamp(Math.floor(t.level),1,TOWER_MAX_LEVEL)-1];
    if(!profile)return false;
    Object.assign(t,profile);Object.defineProperty(t,'tierProfile',{value:clamp(Math.floor(t.level),1,TOWER_MAX_LEVEL),writable:true,configurable:true,enumerable:false});return true;
  }
  const towerSpending = {
    cannon: [0,20,35,60,88], mage: [0,20,35,55,80],
    rift: [0,20,35,62,92], barracks: [0,20,35,50,73]
  };
  const lateDamage = { bow:[1.77,2.06], cannon:[1.68,1.88], mage:[1.70,1.92], rift:[1.60,1.76] };
  const tierCost=t=> (towerSpending[t.kind]||TOWER_UPGRADE_COSTS)[t.level];
  function normalizeTowerUpgrades(t){
    t.upgrades??={};
    for(const key of ['damage','range','speed']) t.upgrades[key]=clamp(Math.floor(Number(t.upgrades[key])||0),0,4);
    return t.upgrades;
  }
  function applyTowerStats(t){
    const base=towerSpecs[t.kind],u=normalizeTowerUpgrades(t),level=t.level-1;
    const legacy=t.kind==='boomerang';
    const tierDamage=legacy?[16,20,25,31,38][level]:
      (t.baseDamage??base.damage)*(lateDamage[t.kind]?.[level-3]??Math.pow(1.22,level));
    const baseRange=t.baseRange??base.range;
    const tierRange=legacy?[280,300,320,340,365][level]:baseRange+14*level;
    const tierRate=legacy?[.72,.66,.61,.56,.52][level]:(t.baseFireRate??base.rate)*Math.pow(.95,level);
    t.damage=tierDamage*(1+u.damage*.12);
    t.range=tierRange+baseRange*u.range*.06;
    t.fireRate=tierRate*Math.pow(.94,u.speed);
  }
  function upgradeTowerStat(t=nearbyTower(),stat='damage'){
    if(inPortal()&&!['build','combat'].includes(portalRun.phase)||!buildActionsAllowed())return false;
    if(!t||!game.towers.includes(t)||!['damage','range','speed'].includes(stat))return false;
    const u=normalizeTowerUpgrades(t),rank=u[stat];
    if(rank>=4)return showToast('PFAD AUSGEREIZT'),false;
    const cost=STAT_UPGRADE_COSTS[rank+1];if(game.essence<cost)return showToast('NICHT GENUG ESSENZ'),false;
    game.essence-=cost;t.spent+=cost;u[stat]=rank+1;applyTowerStats(t);
    spark(t.x,t.y,stat==='range'?'#76c9ff':stat==='speed'?'#d8e98b':'#edc575',18);showToast(`${stat==='damage'?'SCHADEN':stat==='range'?'REICHWEITE · NUR ZIELFLÄCHE':'TEMPO'} · STUFE ${u[stat]}`);fx.sfx?.('towerUpgrade');updateUI();return true;
  }
  function upgradeTower(t=nearbyTower()){
    if(inPortal()&&!['build','combat'].includes(portalRun.phase)||!buildActionsAllowed())return;
    if(!t||!game.towers.includes(t))return showToast('TURM NICHT MEHR VORHANDEN');
    if(t.level>=TOWER_MAX_LEVEL)return showToast('MAXIMALE AUSBAUSTUFE');
    const cost=tierCost(t);if(game.essence<cost)return showToast('NICHT GENUG ESSENZ');
    game.essence-=cost;t.spent+=cost;t.level++;applyTowerTier(t);applyTowerStats(t);
    if(!reducedMotion)towerUpgradeFx.set(t,game.elapsed);
    spark(t.x,t.y,t.kind==='mage'?'#69bfff':'#edc575',26);
    showToast(`${towerSpecs[t.kind].name} · STUFE ${towerLevelLabel(t)}`);fx.sfx?.('towerUpgrade');updateUI();
  }
  function sellTower(t=nearbyTower()){if(inPortal()&&!['build','combat'].includes(portalRun.phase))return;if(!buildActionsAllowed())return;if(!t||!game.towers.includes(t))return showToast('TURM NICHT MEHR VORHANDEN');const refund=(inPortal()?t.spent*(portalRun.phase==='build'?1:.75):Math.floor(t.spent*.8));game.essence+=refund;game.towers=game.towers.filter(x=>x!==t);spark(t.x,t.y,'#7dd8c8',18);showToast(`TURM VERKAUFT · +${refund}`);fx.sfx?.('towerSell')}
  const towerRoleInfo={
    bow:{role:'Präzise Einzelschüsse gegen einzelne Ziele.',target:'BODEN + LUFT'},
    cannon:{role:'Flächenschaden gegen Gruppen.',target:'BODEN + LUFT'},
    mage:{role:'Verlangsamt getroffene Gegner.',target:'BODEN + LUFT'},
    rift:{role:'Kettenblitz springt auf weitere Gegner über.',target:'BODEN + LUFT'},
    barracks:{role:'Rekrutiert Miliz, die den Weg verteidigt.',target:'BODEN'},
    boomerang:{role:'Kommt zurück und trifft auf dem Rückflug erneut.',target:'BODEN'},
    ballista:{role:'Schwerer Einzelschuss mit langer Reichweite.',target:'BODEN + LUFT'},
    mortar:{role:'Langsamer Flächenschuss, größer als die Kanone.',target:'BODEN + LUFT'},
    shrine:{role:'Heilt Verbündete in der Nähe und schießt leicht.',target:'BODEN + LUFT'},
    frost:{role:'Hält ein Bodenziel kurz an.',target:'BODEN'},
    lightning:{role:'Blitz springt auf weitere Ziele über.',target:'BODEN + LUFT'},
    poison:{role:'Vergiftet Bodenziele im Umkreis.',target:'BODEN'}
  };
  function towerTooltipText(kind){
    const spec=towerSpecs[kind],info=towerRoleInfo[kind]||{role:'Verteidigt das Denkmal.',target:'BODEN'};
    const damage=kind==='barracks'?'Miliz statt Direktangriff':spec.damage;
    const tempo=kind==='barracks'?'—':spec.rate+' s';
    const special=spec.splash?'Fläche '+spec.splash:spec.chain?'Kette +'+spec.chain:spec.slow?'Verlangsamung '+Math.round((1-spec.slow)*100)+'% für '+spec.slowDuration+' s':spec.heal?'Heilung '+spec.heal+'/s':'Einzelziel';return `${spec.name} · ${info.role} Ziel: ${info.target} · Kosten ${spec.cost} Essenz · Schaden ${damage} · Tempo ${tempo} · Reichweite ${spec.range} · Spezial: ${special}`;
  }
  function hideTowerTooltip(){clearTimeout(towerTipTimer);towerTipTimer=0;towerTipUntil=0;const tip=$('towerTooltip');if(tip)setHidden(tip,true);}
  function selectTower(kind){if(!towerSpecs[kind]||!enabledTowers.has(kind))return;game.selectedTower=kind;document.querySelectorAll('.arsenal button').forEach(b=>{b.classList.toggle('selected',b.dataset.tower===kind);b.setAttribute('aria-pressed',String(b.dataset.tower===kind));});$('buildText').textContent=`${towerSpecs[kind].name} BAUEN · ${towerSpecs[kind].cost}`;if(mobileRender){hideTowerTooltip();}else{const tip=$('towerTooltip');if(tip)tip.textContent=towerTooltipText(kind);towerTipUntil=performance.now()+6000;clearTimeout(towerTipTimer);towerTipTimer=setTimeout(hideTowerTooltip,6000);}document.querySelectorAll('.arsenal button').forEach(b=>{if(towerSpecs[b.dataset.tower])b.title=towerTooltipText(b.dataset.tower);});updateUI()}
  let touchContextUI;
  function ensureTouchContext(){
    touchContextUI??=globalThis.DenkmalTouchContext?.create($('touchContext'),{
      isPlaying:()=>buildActionsAllowed()&&!document.querySelector('.modal:not(.hidden)'),
      canBuild:(slot,kind)=>buildActionsAllowed()&&(!inPortal()||['build','combat'].includes(portalRun.phase))&&!!towerSpecs[kind]&&enabledTowers.has(kind)&&game.essence>=towerSpecs[kind].cost&&game.towers.length<game.maxTowers&&placementError(slot)==='',
      build:(slot,kind)=>{if(!enabledTowers.has(kind)||!towerSpecs[kind]||!buildActionsAllowed()||game.essence<towerSpecs[kind].cost||game.towers.length>=game.maxTowers||placementError(slot))return false;selectTower(kind);buildTowerAt(slot);return true;}
    });
    return touchContextUI;
  }
  if(mobileRender)ensureTouchContext();
  function openTouchBuildContext(slot){dismissToast('auto-walk');
    if(!ensureTouchContext()||!game||placementError(slot))return;
    const kinds=[...enabledTowers];
    const heading=elements?.balanceTrial&&enabledTowers.has('frost')
      ? `TEST · SCHADEN FROST ${towerSpecs.frost.damage} / GIFT ${towerSpecs.poison.damage}` : undefined;
    touchContextUI.openBuild(slot,kinds.map(kind=>({kind,label:towerSpecs[kind].name.replace('TURM',''),cost:towerSpecs[kind].cost,enabled:game.essence>=towerSpecs[kind].cost&&game.towers.length<game.maxTowers})),heading);
  }
  function towerUpgradePreview(tower){const clone={...tower,upgrades:{...normalizeTowerUpgrades(tower)}};const before={damage:Math.round(tower.damage),range:Math.round(tower.range),tempo:tower.fireRate.toFixed(2)};if(tower.level<TOWER_MAX_LEVEL){clone.level++;applyTowerTier(clone);applyTowerStats(clone);}return {before,after:{damage:Math.round(clone.damage),range:Math.round(clone.range),tempo:clone.fireRate.toFixed(2)}};}
  function towerLevelLabel(tower){return ['I','II','III','IV','V'][clamp(Math.floor(tower.level)||1,1,TOWER_MAX_LEVEL)-1];}
  function towerPanelHeading(tower){return `${towerSpecs[tower.kind].name} · STUFE ${towerLevelLabel(tower)}`;}
  function openTouchTowerContext(tower){dismissToast('auto-walk');
    if(!tower||!game.towers.includes(tower)||!ensureTouchContext())return;
    const upgradeCost=tierCost(tower)||0;
    // v1.06: the panel always names the exact tower and level (pilot layout
      // keeps its primary/more grouping on top of the same heading).
    const pilotOptions=inWesthofenPilot()?{
      heading:towerPanelHeading(tower),
      primary:[0,4], moreLabel:westhofenPilot.text('Weitere Aktionen','More actions')
    }:{heading:towerPanelHeading(tower)};
    const refund=inPortal()?tower.spent*(portalRun.phase==='build'?1:.75):Math.floor(tower.spent*.8);const preview=towerUpgradePreview(tower);const statPreview=(stat,fmt)=>{const c={...tower,upgrades:{...normalizeTowerUpgrades(tower)}};if(c.upgrades[stat]<4)c.upgrades[stat]++;applyTowerStats(c);return fmt(tower)+' → '+fmt(c);};
    touchContextUI.openTower(tower,[
      {label:tower.level>=TOWER_MAX_LEVEL?'STUFE V':`AUFBAU · ${upgradeCost} · Schaden ${preview.before.damage} → ${preview.after.damage} · Reichweite ${preview.before.range} → ${preview.after.range} · Tempo ${preview.before.tempo}s → ${preview.after.tempo}s`,enabled:tower.level<TOWER_MAX_LEVEL&&game.essence>=upgradeCost,run:t=>{upgradeTower(t);updateUI();}},
      {label:`SCHADEN · ${STAT_UPGRADE_COSTS[(normalizeTowerUpgrades(tower).damage||0)+1]||'MAX'} · ${statPreview('damage',t=>Math.round(t.damage))}`,enabled:tower.upgrades.damage<4&&game.essence>=STAT_UPGRADE_COSTS[tower.upgrades.damage+1],run:t=>upgradeTowerStat(t,'damage')},
      {label:`REICHWEITE · ${STAT_UPGRADE_COSTS[(tower.upgrades.range||0)+1]||'MAX'} · ${statPreview('range',t=>Math.round(t.range))}`,enabled:tower.upgrades.range<4&&game.essence>=STAT_UPGRADE_COSTS[tower.upgrades.range+1],run:t=>upgradeTowerStat(t,'range')},
      {label:`TEMPO · ${STAT_UPGRADE_COSTS[(tower.upgrades.speed||0)+1]||'MAX'} · ${statPreview('speed',t=>t.fireRate.toFixed(2)+'s')}`,enabled:tower.upgrades.speed<4&&game.essence>=STAT_UPGRADE_COSTS[tower.upgrades.speed+1],run:t=>upgradeTowerStat(t,'speed')},
      {label:`ZIEL · ${targetLabels[tower.targetMode||'first']}`,enabled:true,run:t=>{cycleTargetMode(t);updateUI();}},
      {label:`VERKAUFEN · +${refund}`,enabled:true,run:t=>{sellTower(t);updateUI();}},
      // v1.06: walking to the tower is an explicit choice, never a tap side effect.
      {label:'HELD HERHOLEN',enabled:state==='playing',run:t=>{startAutoWalk({x:t.x,y:t.y,tower:t});}}
    ],pilotOptions);
  }
  function endWave(){if(state!=='playing')return;if(pixelpunkDemo&&game.mode==='pixelpunk-demo'&&game.wave===game.firstWave+3){completeLevel();return;}if(game.mode==='campaign-pilot'&&game.wave===8){collectWaveLoot();state='gameover';$('gameoverTitle').textContent='KAMPAGNENPILOT GESCHAFFT';ui.gameoverStats.textContent='8 Wellen · Keine Kampagnenfreischaltungen verändert';ui.gameover.classList.remove('hidden');return;}if(inPortal()){endPortalWave();return;}
    if((game.level===11||game.level===12)&&game.wave===campaign.levels[game.level].lastWave){completeLevel();return;}
    if((game.level===13||game.level===14)&&game.wave===campaign.levels[game.level].lastWave){hemerWaveClear();completeLevel();return;}
    if(!['endless','campaign-pilot'].includes(game.mode)&&(campaign20Plan(game.wave)?game.wave===campaign20Plan(game.wave).lastWave:(game.level===1&&game.wave===5||game.level===2&&game.wave===8||game.level===3&&game.wave===12||game.level===4&&game.wave===16||game.level===5&&game.wave===20||game.level===6&&game.wave===24||game.level===7&&game.wave===28||game.level===8&&game.wave===32||game.level===9&&game.wave===36))){completeLevel();return;}
    saga.stopVoice();
    collectWaveLoot();
    rewardWave();
    hemerWaveClear();
    game.enemies.length=0;
    game.bullets.length=0;
    fx.sfx?.('waveCleared');
    finishWaveBreak();
  }

  function xpForLevel(level){return 8+(level-1)*2;}

  const campaignPerks=[
    {name:'Eiserner Eid',core:true,icon:'shield',desc:'+25 maximale Lebenspunkte und 25 Heilung für deinen Helden.',apply:g=>{g.hero.maxHp+=25;g.hero.hp+=25}},
    {name:'Runenmeister',core:true,available:g=>g.hero.fireRate>.09,icon:'rune',desc:'Dein Held greift 30 % schneller an.',apply:g=>g.hero.fireRate=Math.max(.09,g.hero.fireRate/1.3)},
    {name:'Kraft des Stabes',core:true,icon:'staff',desc:'+6 Schaden pro Geschoss.',apply:g=>g.hero.damage+=6},
    {name:'Steinmetzsegen',available:g=>g.monument.hp<g.monument.maxHp,icon:'masonry',desc:'Stellt 140 Lebenspunkte des Denkmals wieder her.',apply:g=>g.monument.hp=Math.min(g.monument.maxHp,g.monument.hp+140)},
    {name:'Festungsplan',icon:'fortress',desc:'Ein zusätzlicher Turmplatz und 20 Essenz.',apply:g=>{g.maxTowers++;g.essence+=20}},
    {name:'Marschtritt',icon:'boots',desc:'+15 % Bewegungstempo.',apply:g=>g.hero.speed*=1.15},
    {name:'Weitblick',icon:'staff',desc:'Dein Held kann Gegner 60 Einheiten weiter entfernt angreifen.',apply:g=>g.hero.range+=60},
    {name:'Federtritt',icon:'boots',once:true,desc:'Ausweichen ist 20 % früher wieder bereit.'},
    {name:'Lebensfunke',icon:'shield',once:true,desc:'Jeder besiegte Gegner heilt deinen Helden um 2 Lebenspunkte.'},
    {name:'Seelenernte',icon:'rune',once:true,desc:'Jeder besiegte Gegner lädt den Seelenruf um 3 zusätzliche Punkte auf.'},
    {name:'Nachschub',icon:'fortress',once:true,desc:'Ab der nächsten abgeschlossenen Welle erhältst du jedes Mal 12 zusätzliche Essenz.'},
    {name:'Mauerkrone',core:true,icon:'masonry',desc:'Erhöht die maximalen Lebenspunkte des Denkmals um 80 und stellt 80 Punkte wieder her.',apply:g=>{g.monument.maxHp+=80;g.monument.hp+=80}}
  ];

  function drawPerks(){
    const pool=campaignPerks.filter(p=>(!p.once||!game.heroProgress.perks.has(p.name))&&(!p.available||p.available(game)));
    for(let i=pool.length-1;i>0;i--){
      const k=Math.floor(Math.random()*(i+1));
      [pool[i],pool[k]]=[pool[k],pool[i]];
    }
    const fresh=pool.filter(p=>!game.heroProgress.offer.includes(p));
    const offer=fresh.concat(pool.filter(p=>game.heroProgress.offer.includes(p))).slice(0,3);
    if(offer.length&&!offer.some(p=>p.core)){
      const core=pool.filter(p=>p.core&&!offer.includes(p)),freshCore=core.filter(p=>!game.heroProgress.offer.includes(p)),pick=freshCore.length?freshCore:core;
      if(pick.length)offer[offer.length-1]=pick[Math.floor(Math.random()*pick.length)];
    }
    return offer;
  }

  function getPerks(){return game.heroProgress.offer;}

  function finishWaveBreak(){
    const progress=game.heroProgress;
    const cost=xpForLevel(progress.level);
    if(progress.xp<cost){advanceWave();return;}
    progress.xp-=cost;
    progress.level++;
    game.heroProgress.offer=drawPerks();
    state='perk';
    setText($('perkReason'),`HELDENAUFSTIEG · STUFE ${progress.level}`);
    ui.perkGrid.innerHTML='';
    for(const [i,p] of getPerks().entries()){
      const b=document.createElement('button');
      b.className='perk';
      b.innerHTML=`<span class="num">${i+1}</span><img class="perk-icon" src="assets/ui/perks/${p.icon}.svg" alt="" width="44" height="44"><h3>${p.name}</h3><p>${p.desc}</p>`;
      b.onclick=()=>selectPerk(p);
      ui.perkGrid.appendChild(b);
    }
    hideToast();
    ui.perk.classList.remove('hidden');
    focusModal(ui.perk);
  }

  function selectPerk(p){
    if(state!=='perk')return;
    if(inPortal()){choosePortalPerk(typeof p==='string'?p:p.id);return;}
    if(!game.heroProgress.offer.includes(p))return;
    game.heroProgress.perks.add(p.name);
    p.apply?.(game);
    finishWaveBreak();
  }

  function advanceWave(){
    game.wave++;
    game.waveSpawned=0;
    game.developerBossesThisWave=0;
    game.waveKilled=0;
    hemerWaveReset();
    game.waveTotal=waveSize(game.wave);
    game.spawnTimer=1.2;
    game.intermission=6;
    game.hero.hp=Math.min(game.hero.maxHp,game.hero.hp+12);
    if(!harkortCampaign()&&(campaignWaveLabel(game.wave)===4||campaignWaveLabel(game.wave)===8)){game.essence+=35;
      const name=game.level===11?globalThis.DenkmalBlankenstein.waveName(game.wave):chapter().name;
      showToast(`${name} · +35 ESSENZ`);
    }else if(!harkortCampaign())showToast(`WELLE ${campaignWaveLabel(game.wave)}`);
    state='playing';
    ui.perk.classList.add('hidden');
    focusGame();
    if(!pixelpunkDemo&&game.level!==11&&game.level!==12&&game.level!==13&&game.level!==14)saga.chapter(game.wave);
    updateUI();
  }
  function gameOver(){if(state==='gameover')return;autoWalk=null;hideToast();closeHudMenu();globalThis.TD2CrazyGames?.gameplayStop();if(inPortal())portalTransition({type:'FAIL'});collectWaveLoot();saga.stopVoice();state='gameover';$('gameoverTitle').textContent=game.monument.hp<=0?'DAS DENKMAL IST GEFALLEN':'DEIN HELD IST GEFALLEN';const survivedWaves=Math.max(0,campaignWaveLabel(game.wave)-1);ui.gameoverStats.textContent=`${survivedWaves} ${survivedWaves===1?'Welle':'Wellen'} überstanden · ${game.kills} Feinde besiegt · Spielzeit ${Math.floor(game.elapsed/60)}:${String(Math.floor(game.elapsed%60)).padStart(2,'0')} Min.`;if(game.mode==='endless'&&!game.developerRun){const reached=(campaign20Plan(game.wave)?campaignWaveLabel(game.wave)-1:game.wave-1),prev=readEndlessRecord(game.level);if(reached>prev){try{storage.setItem('td2.endless.level'+game.level+'.record',String(reached))}catch{}}if(reached>prev&&reached>0)saga.speak('record');ui.gameoverStats.textContent+=(reached>prev&&reached>0?` · ENDLOS-REKORD: WELLE ${reached} (NEU)`:prev>0?` · ENDLOS-REKORD: WELLE ${prev}`:'');}
    // Defeat closes the pause menu. Keep completed samples accessible until restart.
    const readings=telemetryOn&&frameReport?.lines();
    if(readings?.length){
      showFrameReport(readings);
      $('restartBtn').after($('frameReport'));
    }
    ui.gameover.classList.remove('hidden');focusModal(ui.gameover);fx.sfx?.('defeat',game.hero.hp<=0?game.hero.character:undefined);globalThis.TD2GameMonetize?.showBanner();globalThis.TD2Playgama?.sendMessage('level_failed');globalThis.TD2Playgama?.showInterstitial('game_over');}


  // Masonry blocks the player, even during a dodge. Movement resolves each
  // axis separately so touch controls slide naturally along the masonry.
  function churchBlocks(x,y,r=13){
    const level=campaign.levels[game?.level];
    const q=level?.churchFootprint??level?.castleFootprint;
    if(!q)return false;
    const c=campaign.center;
    return x+r>c.x+q.left&&x-r<c.x+q.right&&
      y+r>c.y+q.top&&y-r<c.y+q.bottom;
  }
  // Perf pass: per-frame compaction without array re-allocation (was 5x .filter() per frame).
  function compactKeep(list,keep){let w=0;for(let i=0;i<list.length;i++){if(keep(list[i]))list[w++]=list[i];}list.length=w;}
  function countAlive(){let n=0;for(const en of game.enemies)if(!en.dead)n++;return n;}
  let routeTick=0;const pierceScratch=[];
  function wavePreviewText(wave=game.wave){const key=game.mode+'|'+game.level+'|'+wave+'|'+(inPortal()?portalRun.section+'|'+portalRun.phase:'');if(wavePreviewTextCache.key===key)return wavePreviewTextCache.text;wavePreviewTextCache={key,text:wavePreview(wave)};return wavePreviewTextCache.text;}
  let wavePreviewTextCache={key:'',text:''};
  function barracksSound(level,event){if(audioOn)globalThis.DenkmalAudio?.tower?.('barracks',level,event,()=>fx.sfx?.(event==='recruit'?'towerBuild':'monumentHit'));}
  const bossWarnings=new WeakSet();
  function update(dt){
    if(state!=='playing'||tutorialPending||tutorialActive)return;if(inPortal()&&portalTick(dt))return;// Hit-Stop als kurze Zeitlupe statt Voll-Freeze: Sim, Wellen-Timer und Eingabe laufen weiter, nur langsamer.
if(hitStop>0){hitStop=Math.max(0,hitStop-dt);dt*=.35;}if(lowFX()&&game.particles.length>60)game.particles.splice(0,game.particles.length-60);else if(medFX()&&game.particles.length>120)game.particles.splice(0,game.particles.length-120);time+=dt;routeTick++;game.elapsed+=dt;const h=game.hero,m=game.monument,heroStats=saga.stats(h);
    h.fireCd-=dt;h.dodgeCd-=dt;h.invuln-=dt;if(h.dodge>0)h.dodge-=dt;
    let dx=((keys.KeyD||keys.ArrowRight)?1:0)-((keys.KeyA||keys.ArrowLeft)?1:0)+touch.x,dy=((keys.KeyS||keys.ArrowDown)?1:0)-((keys.KeyW||keys.ArrowUp)?1:0)+touch.y;let len=Math.hypot(dx,dy);if(len>.15)autoWalk=null,dismissToast('auto-walk');else if(autoWalk){
      let point=autoWalk.via?.[0]??autoWalk;
      if(point!==autoWalk&&dist(point,h)<=6){
        autoWalk.via.shift();
        point=autoWalk.via[0]??autoWalk;
      }
      const ax=point.x-h.x,ay=point.y-h.y,ad=Math.hypot(ax,ay);
      if(point===autoWalk&&ad<=72){
        const target=autoWalk;autoWalk=null;dismissToast('auto-walk');
        if(ad>1)facing={x:ax/ad,y:ay/ad};
        dx=0;dy=0;len=0;
        if(target.tower)openTouchTowerContext(target.tower);
        else if(target.slot)openTouchBuildContext(target.slot);
      }else{
        dx=ax/ad;dy=ay/ad;len=1;
      }
    }if(len>0){dx/=Math.max(1,len);dy/=Math.max(1,len);const fl=Math.hypot(dx,dy)||1;facing={x:dx/fl,y:dy/fl};}const oldX=h.x,oldY=h.y;let sp=heroStats.speed*(inPortal()?1+.05*(portalRun.perkRanks.step||0):1);if(h.dodge>0){dx=h.dodgeX;dy=h.dodgeY;sp*=3.2;}const motion=Math.hypot(dx,dy);moveIntent=motion>0?{x:dx,y:dy}:{x:0,y:0};{const nx=clamp(h.x+dx*sp*dt,26,WORLD_W-26),ny=clamp(h.y+dy*sp*dt,26,WORLD_H-26);
      if(!churchBlocks(nx,h.y,h.r))h.x=nx;
      if(!churchBlocks(h.x,ny,h.r))h.y=ny;
    }updateCamera(dt);saga.update(dt,len>0||h.dodge>0,facing,h.x!==oldX||h.y!==oldY);

    const target=nearest(h,h.range);
    if(target&&h.fireCd<=0){shoot(h,target,heroStats.damage*(inPortal()?1+.08*(portalRun.perkRanks.power||0):1),560,h.equipment.weapon==='echo'?'#9affdf':'#83cfff');saga.onAttack(target);h.fireCd=heroStats.rate}
    else saga.prepareShot?.(target);
    if(game.intermission>0&&!inPortal()&&!manualBuildPhase())game.intermission=Math.max(0,game.intermission-dt);
    else if((!manualBuildPhase()||game.intermission<=0)&&(!inPortal()||portalRun.phase==='combat')&&game.waveSpawned<game.waveTotal&&countAlive()<40){game.spawnTimer-=dt;if(game.spawnTimer<=0){spawnEnemy();game.spawnTimer=campaign20Plan(game.wave)?.interval??(game.level===5?globalThis.DenkmalHohensyburg.campaignWave(game.wave,game.mode)?.interval:game.level===7?globalThis.DenkmalWesthofen.campaignWave(game.wave,game.mode)?.interval:game.level===8?globalThis.DenkmalWittenHeven.campaignWave(game.wave,game.mode)?.interval:harkortCampaign()?globalThis.DenkmalHarkortberg.campaignWave(game.wave)?.interval:game.level===13?globalThis.DenkmalDeilinghofen.spawnInterval(game.wave):game.level===14?globalThis.DenkmalWestig.spawnInterval(game.wave):null)??Math.max(.30,1.02-game.wave*.045)}}
    if(game.mahnPulse>0)game.mahnPulse=Math.max(0,game.mahnPulse-dt*.9);
    if(game.level===3)kirchende?.tickSupport(game.enemies,dt);
    globalThis.DenkmalBarracks?.update(game,dt,{paths:campaign.levels[game.level].paths,sound:barracksSound,hurtEnemy:(e,damage)=>hurtEnemy(e,damage,{towerShot:true})});
    let heroPursuers=0;
    for(const e of game.enemies){
      if(e.dead)continue;e.hit-=dt;e.hitKick=Math.max(0,(e.hitKick||0)-dt*5);e.attackAnim=Math.max(0,(e.attackAnim||0)-dt);e.attackCd-=dt;e.slow=Math.max(0,(e.slow||0)-dt);if(e.slow===0)e.slowFactor=1;
      if(elements?.tick(e,dt,hurtEnemy))continue;
      e.targetX=m.x;e.targetY=m.y;
      const speedMul=(e.slow>0?(e.slowFactor||.58):1)*hemerSpeedFactor(e);
      if(e.flying){
        if(globalThis.FlightEnemies.advance(e,m,dt)&&e.attackCd<=0){fx.enemySfx?.(e,'attack');m.hp-=e.damage;noteMonumentHit();e.attackCd=e.attackCooldown||.85;e.attackAnim=.22;spark(m.x,m.y,'#8cbfc9',8);}
        continue;
      }
      const route=campaign.levels[game.level].paths[e.gateIndex]||campaign.levels[game.level].paths[0];
      // Aggro starts before melee contact, but pursuers stay near the route.
      // The corridor check prevents archers shooting through maze corners.
      const hdx=e.x-h.x,hdy=e.y-h.y,heroDistance2=hdx*hdx+hdy*hdy;
      const segment=Math.max(1,Math.min(Number.isFinite(e.waypoint)?e.waypoint:1,route.length-1));
      const heroOnLane=game.level===1||route.length<2||campaign.pathDistance(h,[route[segment-1],route[segment]])<=(e.attackRange?74:82);
      const aggroRange=e.attackRange?195:(e.type==='runner'||e.type==='rootrunner'?160:135);
      const routeHeroTarget=!e.focusMonument&&e.type!=='uprooted'&&heroPursuers<3&&
        heroDistance2<=aggroRange*aggroRange&&heroOnLane;
      if(routeHeroTarget)heroPursuers++;
      const defender=globalThis.DenkmalBarracks?.aggroTarget(game,e);
      if(defender){
        e.targetX=defender.x;e.targetY=defender.y;
        const ad=dist(e,defender)||1,ar=e.attackRange||e.r+defender.r;
        if(ad>ar+.5){const step=Math.min(e.speed*speedMul*dt,ad-ar);e.x+=(defender.x-e.x)/ad*step;e.y+=(defender.y-e.y)/ad*step;}
        else if(e.attackCd<=0){fx.enemySfx?.(e,'attack');globalThis.DenkmalBarracks.damageAlly(defender,e.damage);e.attackCd=e.attackCooldown||.85;e.attackAnim=.22;}
        continue;
      }
      if(game.level!==1&&e.waypoint<route.length&&!routeHeroTarget){const speed=e.speed;e.speed*=speedMul;campaign.advance(e,dt,route);e.speed=speed;continue;}
      const targetObj=game.level!==1?(routeHeroTarget?h:m):(e.focusMonument?m:(heroDistance2<((e.x-m.x)*(e.x-m.x)+(e.y-m.y)*(e.y-m.y))*.6724?h:m));
      e.targetX=targetObj.x;e.targetY=targetObj.y;
      const d=dist(e,targetObj)||1,attackRange=e.attackRange||e.r+targetObj.r;
      if(game.level===1&&e.type==='archer'&&targetObj===h&&d<92){const step=Math.min(e.speed*speedMul*.7*dt,92-d);e.x-=(targetObj.x-e.x)/d*step;e.y-=(targetObj.y-e.y)/d*step;}
      else if(d>attackRange+.5){const step=Math.min(e.speed*speedMul*dt,d-attackRange);e.x+=(targetObj.x-e.x)/d*step;e.y+=(targetObj.y-e.y)/d*step;}
      if(e.type==='boss'&&d<=attackRange+48&&e.attackCd<=.24&&!bossWarnings.has(e)){
        bossWarnings.add(e);fx.enemySfx?.(e,'warning','bossSpawn');
      }
      if(d<=attackRange+.5&&e.type==='uprooted'){
        const charging=e.charge>0,result=kirchende.tickBoss(e,dt);
        if(!charging&&e.charge>0)fx.enemySfx?.(e,'warning','bossSpawn');
        if(result.attackDamage){m.hp-=result.attackDamage;noteMonumentHit();e.attackAnim=.22;shake=Math.max(shake,3);spark(m.x,m.y,'#b58d60',20);fx.enemySfx?.(e,'attack','monumentHit');}
        if(result.phaseChanged){showWaveBanner(`DER ENTWURZELTE · PHASE ${bossPhaseLabel(e.phase)}`);fx.enemySfx?.(e,'phase','bossSpawn');}
        if(e.interrupted){showToast('LADEANGRIFF UNTERBROCHEN');e.interrupted=false;}
      }
      else if(d<=attackRange+.5&&e.attackCd<=0){
        bossWarnings.delete(e);fx.enemySfx?.(e,'attack');
        if(targetObj===m&&e.type==='sapper'){m.hp-=e.damage*1.65;noteMonumentHit();retireEnemy(e);spark(m.x,m.y,'#e66f52',22);fx.sfx?.('monumentHit');continue;}
        if(targetObj===h&&h.invuln<=0)saga.damage(e.damage*.72*(inPortal()&&game.towers.some(t=>{const cx=t.x-h.x,cy=t.y-h.y,cr=t.range*perkStats().towerRange;return cx*cx+cy*cy<=cr*cr})?1-perkStats().cover:1));else if(targetObj===m){m.hp-=e.damage;noteMonumentHit();}e.attackCd=e.attackCooldown||.85;e.attackAnim=.22;if(e.type==='boss'){shake=Math.max(shake,3);if(!reducedMotion)hitStop=Math.max(hitStop,.045);}spark(targetObj.x,targetObj.y,e.type==='archer'?'#d7c28a':'#b7533d',8);if(targetObj===m||h.invuln<=0)fx.sfx?.(targetObj===h?'heroHurt':'monumentHit',targetObj===h?h.character:undefined);
      }
    }
    compactKeep(game.enemies,e=>!e.dead);
    // V4 alpha.4: measure real per-frame velocity after movement so towers can lead targets.
    for(const e of game.enemies){if(dt>0){e.velX=(e.x-(e.prevX??e.x))/dt;e.velY=(e.y-(e.prevY??e.y))/dt;}e.prevX=e.x;e.prevY=e.y;if(e.ghostHp>e.hp)e.ghostHp=Math.max(e.hp,e.ghostHp-(e.ghostHp-e.hp)*Math.min(1,dt*2.6));else e.ghostHp=e.hp;}
    for(let i=gateSurges.length-1;i>=0;i--){gateSurges[i].age+=dt;if(gateSurges[i].age>1.4)gateSurges.splice(i,1);}
    for(const t of game.towers){
      if(t.kind==='barracks')continue;
      if(towerTierProfiles[t.kind]&&t.tierProfile!==t.level)applyTowerTier(t);
      t.fireCd-=dt;
      const fireAnim=towerFireFx.get(t)||0;
      if(fireAnim>0)towerFireFx.set(t,Math.max(0,fireAnim-dt));
      const e=t.fireCd<=0?towerTarget(t):null,spec=towerSpecs[t.kind];
      if(!spec)continue;
      if(t.kind==='shrine')m.hp=Math.min(m.maxHp,m.hp+spec.heal*dt*t.level);
      if(e&&t.fireCd<=0){
        if(t.kind==='boomerang')shootBoomerang(t,e);
        else{
          const speed=projectileSpeed(t.kind);
          const heavyCannon=(t.kind==='cannon'&&(t.level||1)>=3)||t.kind==='mortar';
          const impactShake=t.kind==='cannon'?(heavyCannon?3:.6):t.kind==='mortar'?3:0;
          // Keep the historical projectile shape for unchanged tower classes.
          if(towerTierProfiles[t.kind])shoot(t,e,t.damage,speed,spec.color,{pierce:t.pierce??spec.pierce,splash:t.splash??spec.splash,splashFactor:t.splashFactor,chain:t.chain??spec.chain,chainRange:t.chainRange,slow:t.kind==='mage'?t.slow:spec.slow,slowDuration:t.slowDuration??spec.slowDuration,slowSplash:t.slowSplash||0,impactShake,hitStop:heavyCannon?.045:0});
          else shoot(t,e,t.damage,speed,spec.color,{pierce:spec.pierce,splash:spec.splash,chain:spec.chain,slow:spec.slow,slowDuration:spec.slowDuration,impactShake,hitStop:heavyCannon?.045:0});
        }
        towerHeading.set(t,Math.atan2((e.y-t.y)*viewDepth,e.x-t.x));
        towerFireFx.set(t,.18);t.fireCd=t.fireRate/(inPortal()?perkStats().towerRate*((t.x-h.x)*(t.x-h.x)+(t.y-h.y)*(t.y-h.y)<=h.r*h.r*36?1+perkStats().circle:1):1);
      }
    }
    for(const b of game.bullets){
      if(b.boomerang)moveBoomerang(b,dt);
      else{b.prevX=b.x;b.prevY=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;}
      const minX=Math.min(b.prevX,b.x),maxX=Math.max(b.prevX,b.x),minY=Math.min(b.prevY,b.y),maxY=Math.max(b.prevY,b.y);
      const segDx=b.x-b.prevX,segDy=b.y-b.prevY,segLen2=segDx*segDx+segDy*segDy||1;
      let hitOrder=game.enemies;if(b.pierce){pierceScratch.length=0;for(const pe of game.enemies)pierceScratch.push(pe);pierceScratch.sort((a,c)=>segmentProjection(a,b)-segmentProjection(c,b));hitOrder=pierceScratch;}
      const hitSet=b.boomerang?(b.collisionPhase==='out'?b.hitOut:b.hitBack):b.hitTargets;
      for(const e of hitOrder){
        if(e.dead||(e.flying&&!globalThis.FlightEnemies?.canHit(b,e))||hitSet?.has(e))continue;
        const radius=e.r+b.r,radius2=radius*radius;
        if(e.x<minX-radius||e.x>maxX+radius||e.y<minY-radius||e.y>maxY+radius)continue;
        {const st=clamp(((e.x-b.prevX)*segDx+(e.y-b.prevY)*segDy)/segLen2,0,1),ex=e.x-(b.prevX+st*segDx),ey=e.y-(b.prevY+st*segDy);if(ex*ex+ey*ey>=radius2)continue;}
        const synergy=projectileSynergy(b,e);
        const shotDamage=b.damage*(b.kind==='bow'&&b.level>=4?Math.pow(.76,b.hitTargets?.size||0):1);
        const dealt=hurtEnemy(e,shotDamage*synergy.impact,{shake:b.impactShake||0,hitStop:b.hitStop||0,heroShot:b.heroShot,towerShot:!b.heroShot,fixedDamage:!!b.boomerang});
        if(elements?.specs[b.kind]){
          const frostApplied=b.kind==='frost'&&!e.dead&&!(e.frostLock>0);
          elements.hit(b,e,game.enemies,hurtEnemy,isBoss,(from,to)=>fx.bolt?.(game,from,to,b.color,lowFX(),b.kind));
          if(frostApplied&&memorialLightActive(1))e.frozen=(e.frozen||0)+.4;
        }
        if(b.heroShot&&h.hp>0)h.hp=Math.min(h.maxHp,h.hp+dealt*(h.gear?.leech||0));
        if(b.slow&&!e.dead){e.slow=Math.max(e.slow||0,hemerSlowDuration(b));e.slowFactor=Math.min(e.slowFactor||1,b.slow);}
        if(b.slow&&b.slowSplash>0){const slowRadius2=b.slowSplash*b.slowSplash;for(const other of game.enemies){if(other!==e&&!other.dead&&(!other.flying||globalThis.FlightEnemies?.canHit(b,other))){const dx=other.x-e.x,dy=other.y-e.y;if(dx*dx+dy*dy<slowRadius2){other.slow=Math.max(other.slow||0,hemerSlowDuration(b));other.slowFactor=Math.min(other.slowFactor||1,b.slow);}}}}
        fx.burst(game,{...b,x:e.x,y:e.y,heroCharacter:b.heroShot?game.hero.character:null},true,audioOn,lowFX());
        if(synergy.splash){const splash2=synergy.splash*synergy.splash;let splashed=0;for(const other of game.enemies){if(other!==e&&!other.dead&&(!other.flying||globalThis.FlightEnemies?.canHit(b,other))){const ox=e.x-other.x,oy=e.y-other.y;if(ox*ox+oy*oy<splash2){hurtEnemy(other,b.damage*synergy.splashFactor);if(b.kind==='cannon'&&b.level>=4&&++splashed>=b.level+1)break;}}}spark(e.x,e.y,b.color,18);}
        if(synergy.chain){let chained=0;for(const other of game.enemies){if(other!==e&&!other.dead&&(!other.flying||globalThis.FlightEnemies?.canHit(b,other))){const ox=e.x-other.x,oy=e.y-other.y;if(ox*ox+oy*oy<synergy.chainRange*synergy.chainRange&&chained++<synergy.chain){hurtEnemy(other,b.damage*.62*(b.level>=4?Math.pow(.85,chained-1):1));fx.bolt?.(game,e,other,b.color,lowFX(),b.kind);}}}}
        if(b.boomerang){hitSet.add(e);continue;}
        if(b.pierce){(b.hitTargets||(b.hitTargets=new Set())).add(e);if(b.hitTargets.size>=b.pierce){b.life=0;break;}}
        else{b.life=0;break;}
      }
    }
    compactKeep(game.bullets,b=>b.life>0);
    for(const l of game.loot){l.life-=dt;const ldx=l.x-h.x,ldy=l.y-h.y,d2=ldx*ldx+ldy*ldy;if(d2<28900){l.x+=(h.x-l.x)*dt*7;l.y+=(h.y-l.y)*dt*7}if(l.life>0&&d2<400){game.essence+=4;l.life=0;fx.sfx?.(l.kind==='item'?'lootItem':'lootPickup')}}compactKeep(game.loot,l=>l.life>0);
    for(const p of game.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt}
    // Return expired particles to pool
    let particleWrite=0;
    for(let i=0;i<game.particles.length;i++){
      const p=game.particles[i];
      if(p.life>0)game.particles[particleWrite++]=p;
      else returnParticle(p);
    }
    game.particles.length=particleWrite;for(const d of game.deathFx)d.life-=dt;compactKeep(game.deathFx,d=>d.life>0);fx.updateDamage?.(game,dt);
    if(h.hp<=0||m.hp<=0)gameOver();else if(game.waveSpawned>=game.waveTotal&&game.enemies.length===0)endWave();hudClock+=dt;if(hudClock>=.12||state!=='playing'){updateUI();hudClock=0;}
  }
  function segmentProjection(e,b){const dx=b.x-b.prevX,dy=b.y-b.prevY;return ((e.x-b.prevX)*dx+(e.y-b.prevY)*dy)/(dx*dx+dy*dy||1);}
  function segmentDistance(e,b){const dx=b.x-b.prevX,dy=b.y-b.prevY;const t=clamp(((e.x-b.prevX)*dx+(e.y-b.prevY)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(e.x-(b.prevX+t*dx),e.y-(b.prevY+t*dy));}
  let musicScene, ambienceScene;
  function syncAudioScene(){
    if(!mixer)return;
    const mode=state==='inventory'?inventoryReturn:state;
    if(mode==='character'||mode==='paused')return;
    const inLevel=['playing','perk','story','paused','levelintro'].includes(mode);
    const ambience=inLevel?mixer.ambience?.(game?.level):null;
    if(ambience!==ambienceScene){
      ambienceScene=ambience;mixer.setTrack('ambient',ambience,true,.54);
    }
    const scene=mode==='start'?'menu':mode==='levelcomplete'?'victory':mode==='gameover'?'defeat':
      inLevel?(game?.enemies.some(e=>isBoss(e)&&!e.dead)?'boss':mode==='playing'&&game?.intermission<=0?'battle':'watch'):null;
    if(scene===musicScene)return;
    musicScene=scene;
    mixer.setTrack('music',scene?'music/'+scene+'.mp3':null,!['victory','defeat'].includes(scene));
  }
  function updateUI(){syncAudioScene();if(!game)return;westhofenPilot?.showState($('app'),inWesthofenPilot()&&state!=='start',state);saga.updateUI();setText($('storageWarning'),lootModel.status);setHidden($('storageWarning'),!lootModel.status);const h=game.hero,m=game.monument,playing=state==='playing'||pauseBuildMode;const {level,xp}=game.heroProgress;
    const threshold=xpForLevel(level);
    const progress=inPortal()?'':xp>=threshold?'Aufstieg nach der Welle':`Stufe ${level} · ${xp}/${threshold} EP`;
    setText($('heroProgress'),progress);
    setText($('compactHeroProgress'),progress);
    const harkortWatch=harkortCampaign();
    const localWave=campaignWaveLabel(game.wave);
    const harkortBossWave=harkortWatch&&enemyTypeForSpawn(game.wave,0)==='boss';
    const waveStart=harkortBossWave?'BOSSWELLE STARTEN':`WELLE ${localWave} STARTEN`;
    const portalExit=inPortal()&&portalRun.phase==='exit';
    const preparingHarkort=harkortWatch&&game.intermission>0&&!pauseBuildMode;
    let compactObjective=portalExit?'↑ PORTAL OBEN · GEHE HINDURCH':'';
    if(preparingHarkort){
      const approaches=campaign.getWaveGates(game.level,game.wave,game.mode);
      const ground=harkortBossWave?`Boss über ${campaign.levels[game.level].gateLabels[approaches[0]]}`:`${approaches.length} Bodenwege`;
      const air=globalThis.DenkmalHarkortberg.hasAirAttack(game.wave,game.mode);
      compactObjective=ground+(air?' · Luft aus Norden':'');
    }
    setHidden($('compactHud'),!playing);setText($('compactHp'),`${Math.ceil(Math.max(0,h.hp))} / ${h.maxHp}`);setText($('compactMonument'),`${Math.ceil(Math.max(0,m.hp))} / ${m.maxHp}`);setText($('compactEssence'),game.essence);setText($('compactWave'),waveLimit()?`${localWave}/${waveLimit()}`:localWave);setText($('compactSoul'),`${Math.ceil(h.soul)}%`);const remainingEnemies=Math.max(0,game.waveTotal-game.waveKilled);const enemyLabel=remainingEnemies===1?'FEIND':'FEINDE';const wavePrefix=game.intermission>0?'NÄCHSTE WELLE · ':'';setText($('compactEnemies'),`${wavePrefix}${remainingEnemies} ${enemyLabel}`);setText($('compactTowers'),`${game.towers.length} / ${game.maxTowers} TÜRME`);setText($('compactDodge'),h.dodgeCd>0?`${h.dodgeCd.toFixed(1)}s`:'BEREIT');setWidth($('compactHpBar'),`${clamp(h.hp/h.maxHp*100,0,100)}%`);setWidth($('compactMonumentBar'),`${clamp(m.hp/m.maxHp*100,0,100)}%`);setHidden($('mobileNextWaveBtn'),!pauseBuildMode&&(!playing||game.intermission<=0||(inPortal()&&portalRun.phase!=='build')));setHidden($('compactObjective'),!playing||!compactObjective);setText($('compactObjective'),compactObjective);const speedBtn=$('speedBtn'),speedAvailable=game.developerRun||game.level>=2||game.mode==='endless';setHidden(speedBtn,!speedAvailable);setDisabled(speedBtn,!playing||pauseBuildMode||!speedAvailable);setText(speedBtn,`TEMPO: ${speedMultiplier}×`);speedBtn.setAttribute('aria-pressed',String(speedMultiplier!==1));const preview=$('wavePreview');if(preview){setText(preview,game.intermission>0?`VORSCHAU · ${wavePlan(game.wave).name} · ${wavePreviewText()}${campaign20Plan(game.wave)?bossAhead(game.wave):game.level===8?' · '+globalThis.DenkmalWittenHeven.warning(game.wave,game.mode):game.level===7?' · '+globalThis.DenkmalWesthofen.warning(game.wave,game.mode):game.level===6?' · '+globalThis.DenkmalGoethe.warning(game.wave):game.level===5?' · '+globalThis.DenkmalHohensyburg.warning(game.wave,game.mode):game.level===13?' · GEDENKLICHTER '+(game.memorialLights||[]).filter(Boolean).length+' / 4':game.level===14?' · ECHO-LADUNG '+(game.echoCharge||0)+' / 3':''}`:`NÄCHSTE WELLE · ${wavePlan(game.wave+1).name} · ${wavePreviewText(game.wave+1)}${campaign20Plan(game.wave+1)?bossAhead(game.wave+1):''}`);setHidden(preview,!playing||inPortal()&&portalRun.phase!=='build');if(playing&&game.intermission>0&&!inPortal()&&bossVoiceSeen!==game.wave&&campaign20Plan(game.wave)&&!campaign20Plan(game.wave).boss&&campaign20Plan(game.wave+1)?.boss){bossVoiceSeen=game.wave;saga.speak('bossnear');}}setText(ui.wave,campaignWaveLabel(game.wave));setText($('levelLabel'),game.developerRun?`DEV · LEVEL ${game.level}`:game.level===1?'EINLEITUNG':`LEVEL ${chapterNumber()}`);const hpPct=clamp(h.hp/h.maxHp*100,0,100);setWidth(ui.playerHp,hpPct+'%');ui.playerHp.classList.toggle('low',hpPct<50&&hpPct>=25);ui.playerHp.classList.toggle('critical',hpPct<25);setText(ui.playerHpText,`${Math.ceil(Math.max(0,h.hp))} / ${h.maxHp}`);const mPct=clamp(m.hp/m.maxHp*100,0,100);setWidth(ui.monumentHp,mPct+'%');ui.monumentHp.classList.toggle('low',mPct<50&&mPct>=25);ui.monumentHp.classList.toggle('critical',mPct<25);setText(ui.monumentHpText,`${Math.ceil(Math.max(0,m.hp))} / ${m.maxHp}`);setText(ui.essence,game.essence);setText($('inventoryCount'),`${lootModel.count} / 30`);setDisabled($('inventoryBtn'),!playing);setText(ui.towerCount,game.towers.length);setText(ui.towerMax,game.maxTowers);setWidth(ui.waveProgress,`${game.waveKilled/game.waveTotal*100}%`);setText(ui.enemyCount,`${Math.max(0,game.waveTotal-game.waveKilled)} FEINDE VERBLEIBEN`);const objPanel=$('objective');objPanel.classList.toggle('urgent',playing&&game.intermission>0&&game.intermission<=5&&!manualBuildPhase()&&!inPortal());setText(ui.objectiveText,state==='perk'?'WELLE ABGESCHLOSSEN':(state==='paused'||hudMenuPaused)?'WACHT PAUSIERT':game.intermission>0?(manualBuildPhase()?`BAUPHASE · WELLE ${campaignWaveLabel(game.wave)}/${waveLimit()||20} BEREIT`:`BAUPAUSE · ${Math.ceil(game.intermission)} s`):(game.level===12?[10,20].includes(game.wave):game.level===11?globalThis.DenkmalBlankenstein.isBossWave(game.wave):game.level===13?globalThis.DenkmalDeilinghofen.isBossWave(game.wave):game.level===14?globalThis.DenkmalWestig.isBossWave(game.wave):campaign20Plan(game.wave)?.boss||game.wave===5||game.level===4&&game.wave===16||game.level===8&&game.wave===32||game.level===9&&game.wave===36)?'BOSSWELLE':`WELLE ${campaignWaveLabel(game.wave)}`);const nextWave=$('nextWaveBtn');setHidden(nextWave,!playing||pauseBuildMode||game.intermission<=0);setText(nextWave,waveStart);setText($('mobileNextWaveBtn'),pauseBuildMode?'WEITER':waveStart);const towerTip=$('towerTooltip');if(towerTip)setHidden(towerTip,mobileRender||!playing||!towerTipUntil||performance.now()>towerTipUntil);setText(ui.storyText,game.level===12?'GUT SCHEDE · TESTLAUF · WEST / SÜD / OBERER WALDWEG':game.level===11?'BURG BLANKENSTEIN · WESTWEG/FREIHEIT/OSTWEG · LUFT AUS DEM NORDEN':game.level===13?'EHRENMAL DEILINGHOFEN · HÖNNETALSTRASSE/BROCKHAUSER WEG/ALTER KIRCHHOF · LUFT ÜBER DEM KIRCHDACH':game.level===14?'EHRENMAL HEMER-WESTIG · DREI PARKWEGE · MAHNRUF DER BOGENWAND · LUFT ÜBER DEN BAUMKRONEN':game.level===9?`HARKORTTURM · WELLE ${campaignWaveLabel(game.wave)}${harkortCampaign()?' / '+waveLimit():''}`:game.level===8?'WITTEN-HEVEN · WALDRAND WEST/OST · ZUGANG SÜD · LUFT AUS DEM NORDEN':game.level===7?'WESTHOFEN · ZWEI STRASSEN · GRÜNZUG · LUFTANGRIFFE':game.level===6?'GOETHESTRASSE · DREI WEGE · LUFTANGRIFFE':game.level===4?'ENDER DORFKIRCHE · SCHLAFENDER LÖWE':game.level===3?'KIRCHENDE · VIER ZULÄUFE':game.level===2?'LABYRINTH · MARKIERTE BAUPLÄTZE':`VIER TORE · MARKIERTE BAUPLÄTZE · WELLE ${campaignWaveLabel(game.wave)} / ${campaign20Plan(game.wave)?20:5}`);setDisabled($('pauseBtn'),!playing);setText($('pauseBtn'),pauseBuildMode?'WEITER':'PAUSE');setDisabled($('menuPauseBtn'),!playing);setText($('menuPauseBtn'),pauseBuildMode?'WEITER VERTEIDIGEN':'PAUSE');setDisabled($('dodgeBtn'),!playing||pauseBuildMode||h.dodgeCd>0);setText($('dodgeText'),h.dodgeCd>0?`BEREIT IN ${h.dodgeCd.toFixed(1)} s`:'AUSWEICHEN');const mahnBtn=$('mahnBtn');if(mahnBtn){const mahnActive=game.level===14&&playing;setHidden(mahnBtn,!mahnActive);if(mahnActive){setDisabled(mahnBtn,pauseBuildMode||game.intermission>0||game.echoUsedWave||!(game.echoCharge>0));setText($('compactMahn'),game.echoUsedWave?'GENUTZT':'LADUNG '+(game.echoCharge||0)+'/3');}}setDisabled($('buildBtn'),!playing||game.essence<towerSpecs[game.selectedTower].cost||game.towers.length>=game.maxTowers);setText($('buildText'),game.towers.length>=game.maxTowers?'TURMLIMIT':`${towerSpecs[game.selectedTower].name.replace('TURM','')} · ${towerSpecs[game.selectedTower].cost}`);const boss=game.enemies.find(e=>isBoss(e)&&!e.dead);setHidden(ui.bossHud,!boss);setText($('bossName'),boss?`${boss.type==='uprooted'?'DER ENTWURZELTE':game.level===8?'DER PFEILERWÄCHTER':game.level===4?'DER GRABWÄCHTER':blankensteinBossName(game.wave)||'DER BELAGERER'} · ${boss.charge>0?'LÄDT '+boss.charge.toFixed(1)+' s':bossPhaseLabel(boss.phase)}`:'DER BELAGERER');ui.bossHud.classList.toggle('phase-2',!!boss&&boss.phase===2);ui.bossHud.classList.toggle('phase-3',!!boss&&boss.phase===3);if(boss)setWidth(ui.bossHp,`${clamp(boss.hp/boss.maxHp*100,0,100)}%`);const buildContext=buildContextActive();$('buildBtn').classList.toggle('build-ready',playing&&buildContext);setHidden($('arsenal'),!playing);setHidden($('buildBtn'),!playing);setDisabled($('buildBtn'),!playing||!buildContext);const nearby=nearbyTower();setHidden($('upgradeBtn'),!nearby);setHidden($('specializeBtn'),!nearby||mobileRender);setHidden($('sellBtn'),!nearby);setHidden($('targetBtn'),!nearby);setDisabled($('upgradeBtn'),!playing||!nearby||nearby.level>=TOWER_MAX_LEVEL||game.essence<tierCost(nearby));setText($('upgradeText'),nearby?(nearby.level>=TOWER_MAX_LEVEL?'STUFE V':`AUFWERTEN · ${tierCost(nearby)}`):'AUFWERTEN');setDisabled($('sellBtn'),!playing||!nearby);setText($('sellText'),nearby?`VERKAUFEN · +${(inPortal()?nearby.spent*(portalRun.phase==='build'?1:.75):Math.floor(nearby.spent*.8))}`:'VERKAUFEN');setDisabled($('targetBtn'),!playing||!nearby);setText($('targetText'),nearby?`ZIEL · ${targetLabels[nearby.targetMode||'first']}`:'ZIEL');if(game.mode==='campaign-pilot'){setText($('levelLabel'),'KAMPAGNENPILOT');setText(ui.storyText,'DREI KAMPFPHASEN · WELLE '+game.wave+' / 8');}if(game.mode==='endless'){const endlessRecord=readEndlessRecord(game.level);if(endlessRecord>0)setText($('levelLabel'),'ENDLOS · REKORD WELLE '+endlessRecord);}if(inPortal()){setText($('wavePreview'),portalRun.phase==='build'?'VORSCHAU · '+wavePreviewText()+' · ZULÄUFE '+portalGates(portalRun.section).map(g=>g+1).join(', '):'');setText($('levelLabel'),'PORTALREISE '+portalRun.section+' / 3'+(readPortalRecord()>0?' · REKORD '+readPortalRecord():''));setText(ui.storyText,portalRun.phase==='exit'?'↑ PORTAL OBEN · GEHE HINDURCH':'VERTEIDIGE DEN SCHUTZPUNKT');setText(ui.objectiveText,portalRun.phase==='exit'?'ABSCHNITT GESICHERT':portalRun.phase==='build'?'BAUPHASE · BEREIT?':'WELLE '+portalRun.waveInSection+' / 2');setText(ui.essence,Number(game.essence.toFixed(2)));setHidden($('nextWaveBtn'),portalRun.phase!=='build');setHidden($('arsenal'),!playing||portalRun.phase==='exit');setHidden($('buildBtn'),!playing||portalRun.phase==='exit');setDisabled($('buildBtn'),!playing||!buildContext||portalRun.phase==='exit');}}

  function diamond(x,y,w,h,fill,stroke){ctx.beginPath();ctx.moveTo(x,y-h);ctx.lineTo(x+w,y);ctx.lineTo(x,y+h);ctx.lineTo(x-w,y);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}}
  let groundCache=null;
  // Shared world bounds for static scenery, padded for camera shake and filtering.
  const sceneryView={left:0,top:0,right:0,bottom:0};
  function drawCompositeGround(layout){
    const pad=32+shake/(zoom*viewDepth);
    sceneryView.left=camera.x-pad;
    sceneryView.top=camera.y-pad;
    sceneryView.right=camera.x+W/zoom+pad;
    sceneryView.bottom=camera.y+H/(zoom*viewDepth)+pad;
    const art=game.level===3?globalThis.KirchendeArt:globalThis.Style2Level4Reference;
    const atlas=game.level===3?art?.image?.('environment'):null;
    return globalThis.DenkmalTerrain?.drawComposite?.(ctx,game.level,layout,sceneryView,lowFX(),art,atlas);
  }
  function drawGround(){
    if((game.level===1||game.level===2)&&globalThis.Style2Maps?.draw?.(ctx,game.level,camera,W/zoom,H/(zoom*viewDepth),polishedLayoutFor(game.level)))return;
    if(game.level===5){globalThis.DenkmalHohensyburgArt?.drawGround(ctx,campaign.levels[5]);return;}
    if(game.level===6){globalThis.DenkmalGoetheArt?.drawGround(ctx,campaign.levels[6]);return;}
    if(game.level===7){globalThis.DenkmalWesthofenArt?.drawGround(ctx,campaign.levels[7],inWesthofenPilot()||!!westhofenPilot?.preview);return;}
    if(game.level===8){globalThis.DenkmalWittenHevenArt?.drawGround(ctx,campaign.levels[8]);return;}
    if(game.level===9){globalThis.DenkmalHarkortbergArt?.drawGround(ctx,campaign.levels[9]);return;}
    if(game.level===12){globalThis.DenkmalGutSchedeArt?.drawGround(ctx,campaign.levels[12],camera,W/zoom,H/(zoom*viewDepth));return;}
    if(game.level===11){
      globalThis.DenkmalBlankensteinArt?.drawGround(ctx,campaign.levels[11],camera,W/zoom,H/(zoom*viewDepth));
      return;
    }
    if(game.level===13){globalThis.DenkmalDeilinghofenArt?.drawGround(ctx,campaign.levels[13],camera,W/zoom,H/(zoom*viewDepth));return;}
    if(game.level===14){globalThis.DenkmalWestigArt?.drawGround(ctx,campaign.levels[14],camera,W/zoom,H/(zoom*viewDepth));return;}
    if(game.level===4){globalThis.DenkmalChurch?.drawGround(ctx,camera,W/zoom,H/(zoom*viewDepth));return;}
    if(game.level===3){const x=Math.max(0,camera.x-64),y=Math.max(0,camera.y-64),w=Math.min(WORLD_W-x,W/zoom+128),h=Math.min(WORLD_H-y,H/(zoom*viewDepth)+128);if(globalThis.DenkmalTerrain?.drawGround)globalThis.DenkmalTerrain.drawGround(ctx,x,y,w,h);else{ctx.fillStyle='#394b34';ctx.fillRect(x,y,w,h);}return;}
    if(!groundCache){
      groundCache=document.createElement('canvas');groundCache.width=1536;groundCache.height=1536;
      const q=groundCache.getContext('2d');q.scale(.5,.5);
      q.fillStyle='#151b1b';q.fillRect(0,0,WORLD_W,WORLD_H);
      const v=q.createRadialGradient(1536,1536,180,1536,1536,WORLD_W*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(7,12,14,.3)');q.fillStyle=v;q.fillRect(0,0,WORLD_W,WORLD_H);
      const fog=q.createLinearGradient(0,WORLD_H*.45,0,WORLD_H);fog.addColorStop(0,'transparent');fog.addColorStop(1,'#66746c12');q.fillStyle=fog;q.fillRect(0,WORLD_H*.4,WORLD_W,WORLD_H*.6);
    }
    const x=Math.max(0,camera.x-32),y=Math.max(0,camera.y-32),w=Math.min(WORLD_W-x,W/zoom+64),h=Math.min(WORLD_H-y,H/(zoom*viewDepth)+64);
    ctx.fillStyle='#151b1b';ctx.fillRect(camera.x-32,camera.y-32,W/zoom+64,H/(zoom*viewDepth)+64);
    ctx.drawImage(groundCache,x/2,y/2,w/2,h/2,x,y,w,h);
    ctx.save();ctx.translate(game.monument.x,game.monument.y);ctx.rotate(time*.015);ctx.strokeStyle='#bca16a28';ctx.lineWidth=2;for(let r of [105,132]){ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke()}for(let i=0;i<8;i++){const a=i*Math.PI/4;diamond(Math.cos(a)*118,Math.sin(a)*118,5,3,'#c4a96b30')}ctx.restore();
  }
  function visible(o,margin=180){return o.x+margin>=camera.x&&o.x-margin<=camera.x+W/zoom&&o.y+margin>=camera.y&&o.y-margin<=camera.y+H/(zoom*viewDepth);}

  function drawRoads(level){
    if(game.level===3)globalThis.KirchendeArt?.drawScenery(ctx,campaign.center,null,{low:lowFX(),view:sceneryView});
    for(const [pathIndex,path] of level.paths.entries()){
      // The cached Style 2 atlas already paints existing Level 1/2 routes.
      if((game.level===1||game.level===2)&&globalThis.Style2Maps)continue;
      // Chapters 5–9 already bake their lanes, including Westhofen's gravel paths.
      if(game.level>=5&&game.level<=9)continue;
      if(game.level===4&&globalThis.DenkmalChurch?.drawRoad){globalThis.DenkmalChurch.drawRoad(ctx,path,pathIndex);continue;}
      if(game.level===3&&globalThis.DenkmalTerrain?.drawRoad){globalThis.DenkmalTerrain.drawRoad(ctx,path,{surface:pathIndex===3?'slabs':'earth'});continue;}
      ctx.beginPath();path.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
      ctx.strokeStyle='#0a0f1188';ctx.lineWidth=94;ctx.stroke();
      ctx.strokeStyle='#cabd9940';ctx.lineWidth=74;ctx.stroke();ctx.strokeStyle='#a49c7a16';ctx.lineWidth=68;ctx.stroke();
      ctx.setLineDash([12,22]);ctx.strokeStyle='#d8bb7755';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([]);
    }
    if(game.level===3)globalThis.KirchendeArt?.drawSite(ctx,campaign.center);
  }
  function drawLevel(cachedRoads){
    const level=campaign.levels[game.level];
    ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
    if(!cachedRoads)drawRoads(level);
    else if(game.level===3)globalThis.KirchendeArt.drawPlaza(ctx,campaign.center);
    if(game.level===4)globalThis.DenkmalChurch?.drawBackdrop(ctx,campaign.center);
    if(game.level===4)globalThis.DenkmalChurch?.drawSite(ctx,campaign.center);
    if(game.level===5)globalThis.DenkmalHohensyburgArt?.drawAirLane(ctx,level,game.intermission>0);
    if(game.level===6)globalThis.DenkmalGoetheArt?.drawAirLane(ctx,level,game.intermission>0);
    if(game.level===7){
      const buildPhase=game.intermission>0;
      const pilot=inWesthofenPilot();
      const preview=pilot&&buildPhase?westhofenPilot.approaches(game.wave,()=>({
        air:Object.keys(waveComposition(game.wave)).some(type=>!!globalThis.FlightEnemies?.specs[type]),
        gates:campaign.getWaveGates(game.level,game.wave,game.mode)
      })):null;
      globalThis.DenkmalWesthofenArt?.drawAirLane(ctx,level,buildPhase&&(!preview||preview.air));
      if(preview)westhofenPilot.drawApproaches(ctx,level.paths,preview.gates,visible);
    }
    if(game.level===8)globalThis.DenkmalWittenHevenArt?.drawAirLane(ctx,level,game.intermission>0);
    if(game.level===9)globalThis.DenkmalHarkortbergArt?.drawAirLane(ctx,level,game.intermission>0&&globalThis.DenkmalHarkortberg.hasAirAttack(game.wave,game.mode));
    if(game.level===11&&game.intermission>0&&globalThis.DenkmalBlankenstein.hasAirAttack(game.wave))
      globalThis.DenkmalBlankensteinArt?.drawAirLane(ctx,level);
    if(game.level===13&&game.intermission>0&&globalThis.DenkmalDeilinghofen.hasAirAttack(game.wave))
      globalThis.DenkmalDeilinghofenArt?.drawAirLane(ctx,level);
    if(game.level===14&&game.intermission>0&&globalThis.DenkmalWestig.hasAirAttack(game.wave))
      globalThis.DenkmalWestigArt?.drawAirLane(ctx,level);
    for(const p of level.slots){if(!visible(p,35))continue;if(game.towers.some(t=>dist(t,p)<20))continue;if(globalThis.Style2Markers?.drawPad(ctx,p))continue;ctx.strokeStyle='#d6c38c';ctx.fillStyle='#14201fdd';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,25,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#e1cc8d';ctx.font='22px sans-serif';ctx.textAlign='center';ctx.fillText('+',p.x,p.y+8);}
    const spawnIndex=nextWaveSpawnIndex();
    level.gates.forEach((p,i)=>{if(!visible(p))return;const gates=campaign.getWaveGates(game.level,game.wave,game.mode),active=game.intermission<=0&&game.waveSpawned<game.waveTotal&&i===gates[spawnIndex%gates.length]&&!(level.airGate&&enemySpecs[enemyTypeForSpawn(game.wave,spawnIndex)]?.flying);if(game.level===3||game.level===4||game.level===5||game.level===6||game.level===7||game.level===8||game.level===9||game.level===11||game.level===12||game.level===13||game.level===14){ctx.fillStyle=active?'#efce8a':'#bfb897';ctx.font='700 15px sans-serif';ctx.textAlign='center';ctx.fillText((level.gateLabels?level.gateLabels:['FUSSWEG','DORFWEG LINKS','DORFWEG RECHTS','KIRCHWEG'])[i],p.x,p.y-30);if(!globalThis.Style2Markers?.drawGate(ctx,p,level.paths[i]?.[1]||campaign.center,active)){ctx.strokeStyle=active?'#efce8a':'#bfb89755';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,35,0,7);ctx.stroke();}return;}ctx.strokeStyle=active?'#f0b873cc':'#bda66c55';ctx.lineWidth=active?4:2;ctx.beginPath();ctx.arc(p.x,p.y,54+(active?Math.sin(time*4)*5:0),0,Math.PI*2);ctx.stroke();ctx.fillStyle=active?'#f0c982':'#b9aa7a';ctx.font='700 13px sans-serif';ctx.textAlign='center';ctx.fillText(game.level===1?`TOR ${i+1}`:'EINGANG',p.x,p.y+72);if(active){ctx.strokeStyle='#d6886388';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,48+Math.sin(time*4)*4,0,Math.PI*2);ctx.stroke();}if(globalThis.DenkmalArt?.draw(ctx,'gate',p.x,p.y,116)){ctx.fillStyle='#d7c8a1';ctx.textAlign='center';ctx.font='600 16px sans-serif';ctx.fillText(game.level===1?['NORDTOR','OSTTOR','SÜDTOR','WESTTOR'][i]:'MAZE-EINGANG',p.x,p.y-115);return;}ctx.fillStyle='#171719';ctx.strokeStyle='#cf8d52';ctx.lineWidth=5;ctx.fillRect(p.x-38,p.y-38,76,76);ctx.strokeRect(p.x-38,p.y-38,76,76);ctx.fillStyle='#a64b2b';ctx.fillRect(p.x-23,p.y-29,46,58);ctx.fillStyle='#ffe0a1';ctx.textAlign='center';ctx.font='bold 15px sans-serif';ctx.fillText(game.level===1?['NORDTOR','OSTTOR','SÜDTOR','WESTTOR'][i]:'MAZE-EINGANG',p.x,p.y-52);});
    ctx.restore();
  }
  // Hot path (once per actor per frame): no save()/restore() state-stack churn —
  // fillStyle is the only state touched, so restore it directly.
  // Soft directed ground shadow (45 degrees, ~30 % alpha) lifts every actor off the floor.
  function shadow(x,y,r){
    const prevFill=ctx.fillStyle;
    const hasGradient=typeof ctx.createRadialGradient==='function';
    if(!lowFX()&&hasGradient){
      try{
        const grad=ctx.createRadialGradient(x+4,y+4,1,x+4,y+4,r*1.6);
        grad.addColorStop(0,'rgba(16,27,28,0.35)');
        grad.addColorStop(.6,'rgba(16,27,28,0.2)');
        grad.addColorStop(1,'rgba(16,27,28,0)');
        ctx.fillStyle=grad;
        ctx.beginPath();ctx.ellipse(x+4,y+4,r*1.6,r*.55,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#0a151b59';
        ctx.beginPath();ctx.ellipse(x+2,y+3,r,r*.27,0,0,Math.PI*2);ctx.fill();
      }catch{
        ctx.fillStyle='#101b1c4d';
        ctx.beginPath();ctx.ellipse(x+4,y+4,r*1.4,r*.45,0,0,Math.PI*2);ctx.fill();
        if(!lowFX()){
          ctx.fillStyle='#0a151b59';
          ctx.beginPath();ctx.ellipse(x+2,y+3,r,r*.27,0,0,Math.PI*2);ctx.fill();
        }
      }
    }else{
      ctx.fillStyle='#101b1c4d';
      ctx.beginPath();ctx.ellipse(x+4,y+4,r*1.4,r*.45,0,0,Math.PI*2);ctx.fill();
      if(!lowFX()){
        ctx.fillStyle='#0a151b59';
        ctx.beginPath();ctx.ellipse(x+2,y+3,r,r*.27,0,0,Math.PI*2);ctx.fill();
      }
    }
    ctx.fillStyle=prevFill;
  }
  const gateSurges=[];let lastGateSurge=-9;
  const runeAnchorCache={};
  function runeAnchor(x,y,r,seed=0){if(lowFX())return;const p=.75+.25*Math.sin(time*3.4+seed);ctx.save();let g=runeAnchorCache[r];if(!g){g=runeAnchorCache[r]=ctx.createRadialGradient(0,0,2,0,0,r);g.addColorStop(0,'rgba(63,143,140,1)');g.addColorStop(.65,'rgba(63,143,140,.43)');g.addColorStop(1,'rgba(63,143,140,0)');}ctx.translate(x,y);ctx.globalAlpha=.42*p;ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,r,r*.45,0,0,Math.PI*2);ctx.fill();if(!medFX()){ctx.strokeStyle=`rgba(142,202,196,${.28*p})`;ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,0,r*.82,r*.37,0,0,Math.PI*2);ctx.stroke();}ctx.restore()}
  const monumentAuraCache={};
  function monumentAura(m){if(lowFX())return;const ratio=clamp(m.hp/m.maxHp,0,1),k=.7+.3*Math.sin(time*3),col=ratio<.25?'216,112,75':ratio<.5?'228,155,97':'233,200,130',warm=(.26+(1-ratio)*.16)*k;ctx.save();ctx.translate(m.x,m.y-58);let g=monumentAuraCache[col];if(!g){g=monumentAuraCache[col]=ctx.createRadialGradient(0,0,6,0,0,95);g.addColorStop(0,`rgba(${col},1)`);g.addColorStop(.6,`rgba(${col},.38)`);g.addColorStop(1,`rgba(${col},0)`);}ctx.globalAlpha=warm;ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,95,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;if(!medFX()){ctx.strokeStyle=`rgba(${col},${(.26+(1-ratio)*.2)*k})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,64,36+(1-ratio)*6,12,0,0,Math.PI*2);ctx.stroke();}ctx.restore()}
  function drawGateSurges(){for(const s of gateSurges){if(!visible(s,90))continue;const k=s.age/1.4;ctx.strokeStyle=`rgba(216,112,75,${(1-k)*.85})`;ctx.lineWidth=3*(1-k)+.5;ctx.beginPath();ctx.arc(s.x,s.y-20,10+k*62,0,Math.PI*2);ctx.stroke();for(let i=0;i<9;i++){const a=(i/9)*Math.PI*2+s.age*2,r=70-k*58;ctx.fillStyle=`rgba(232,150,110,${(1-k)*.5})`;ctx.beginPath();ctx.arc(s.x+Math.cos(a)*r,s.y-20+Math.sin(a)*r,1.8,0,Math.PI*2);ctx.fill();}}}
  function drawMonument(m){monumentAura(m);runeAnchor(m.x,m.y+6,42,1.7);if(game.level===5&&globalThis.DenkmalHohensyburgArt){globalThis.DenkmalHohensyburgArt.drawMonument(ctx,m);return;}if(game.level===6&&globalThis.DenkmalGoetheArt){globalThis.DenkmalGoetheArt.drawMonument(ctx,m);return;}if(game.level===7&&globalThis.DenkmalWesthofenArt){globalThis.DenkmalWesthofenArt.drawMonument(ctx,m,mobileRender&&qualityTier==='low');return;}
    if(game.level===8&&globalThis.DenkmalWittenHevenArt){globalThis.DenkmalWittenHevenArt.drawMonument(ctx,m);return;}
    if(game.level===12&&globalThis.DenkmalGutSchedeArt?.drawMonument(ctx,m))return;
    if(game.level===11&&globalThis.DenkmalBlankensteinArt?.drawMonument(ctx,m))return;
    if(game.level===13&&globalThis.DenkmalDeilinghofenArt?.drawMonument(ctx,m,memorialLightState()))return;
    if(game.level===14&&globalThis.DenkmalWestigArt?.drawMonument(ctx,m,{echo:game.echoCharge||0,pulse:mahnPulse()}))return;
    if(game.level===9){globalThis.DenkmalHarkortbergArt.drawMonument(ctx,m);return;}if(game.level===4&&globalThis.DenkmalChurch?.drawLion){globalThis.DenkmalChurch.drawLion(ctx,m);return;}if(game.level===3){const memorialHeight=globalThis.KirchendeArt?.monumentHeight||192;ctx.save();ctx.fillStyle='#1b211f45';ctx.beginPath();ctx.ellipse(m.x,m.y+7,memorialHeight>200?58:48,memorialHeight>200?15:13,0,0,Math.PI*2);ctx.fill();ctx.restore();if(!globalThis.KirchendeArt?.draw(ctx,'monument',m.x,m.y,memorialHeight)){ctx.save();ctx.fillStyle='#68675b';ctx.fillRect(m.x-40,m.y-150,80,160);ctx.fillRect(m.x-58,m.y,116,20);ctx.fillStyle='#9a9077';ctx.fillRect(m.x-27,m.y-125,54,96);ctx.fillStyle='#777669';ctx.beginPath();ctx.arc(m.x,m.y-160,24,Math.PI,0);ctx.fill();ctx.restore();}globalThis.KirchendeArt?.drawCracks(ctx,m);return;}shadow(m.x,m.y,60);if(game.level!==1&&globalThis.DenkmalArt?.draw(ctx,'monument',m.x,m.y,178))return;if(game.level===1&&monumentImage?.complete&&monumentImage.naturalWidth>0){ctx.save();ctx.translate(m.x,m.y+10);ctx.shadowBlur=blurFor(25);ctx.shadowColor='#d0ad5a55';ctx.drawImage(monumentImage,-96,-112,192,218);ctx.restore();return;}if(art.monument){ctx.save();ctx.translate(m.x,m.y+10);ctx.shadowBlur=blurFor(25);ctx.shadowColor='#d0ad5a55';ctx.drawImage(art.monument,-96,-112,192,218);ctx.restore();return}ctx.save();ctx.translate(m.x,m.y);for(let i=0;i<3;i++)diamond(0,20-i*7,58-i*8,24-i*5,i===0?'#343a37':i===1?'#4b4f49':'#61625a','#8d816866');ctx.fillStyle='#74736a';ctx.fillRect(-14,-68,28,82);ctx.restore()}
  function drawHero(h){saga.draw(ctx,h);if(h.hp>0&&h.hp<h.maxHp){const r=clamp(h.hp/h.maxHp,0,1);ctx.fillStyle='#111a1d';ctx.fillRect(h.x-18,h.y+16,36,4);ctx.fillStyle=r<.25?'#d88559':r<.5?'#e49b61':'#8fd0a8';ctx.fillRect(h.x-18,h.y+16,36*r,4);}}
  function drawEnemy(e,deathProgress=null){
    const target=Number.isFinite(e.targetX)?{x:e.targetX,y:e.targetY}:game.monument;
    const dx=e.attackAnim>0||Math.abs(e.velX||0)<.5?target.x-e.x:e.velX;
    const face=dx<0?-1:1;
    const attack=e.attackAnim>0?Math.sin(Math.PI*clamp(1-e.attackAnim/.22,0,1)):0;
    const opacity=ctx.globalAlpha;
    if(deathProgress!==null)ctx.globalAlpha*=1-deathProgress;
    if(e.flying){
      ctx.globalAlpha*=.62;
      shadow(e.x+6,e.y+1,e.r*1.14);
    }else shadow(e.x,e.y-3,e.r*(e.type==='runner'||e.type==='rootrunner'?1.65:1.12));
    ctx.globalAlpha=opacity;
    if(deathProgress===null&&isBoss(e))globalThis.DenkmalBossFX?.ground?.(ctx,e,game.level,time,bossWarnings.has(e),reducedMotion);
    const key=e.type==='boss'?'boss':e.type==='brute'||e.type==='guardian'?'brute':e.type==='archer'?'archer':'infantry';
    const height=(e.type==='boss'?108:e.type==='brute'||e.type==='guardian'?78:e.type==='runner'?50:58)*1.2;
    ctx.save();
    // Dark 1px-class outline: the sprite silhouette must separate from the desaturated ground.
    ctx.shadowColor='rgba(6,10,8,.9)';ctx.shadowBlur=blurFor(2);
    if(deathProgress!==null){ctx.globalAlpha=(ctx.globalAlpha==null?1:ctx.globalAlpha)*(1-deathProgress);if(!reducedMotion&&!globalThis.V2Expansion){ctx.translate(e.x,e.y);ctx.scale(1,1-deathProgress*.78);ctx.translate(-e.x,-e.y);}}
    if(!reducedMotion&&e.hitKick>0)ctx.translate(-face*e.hitKick*3,0);
    if(game.level===8&&e.type==='boss'&&!reducedMotion){
      // A grounded swing around the feet of Heven's heavy stone figure.
      ctx.translate(e.x,e.y);
      ctx.rotate(face*(deathProgress!==null?deathProgress*1.35:attack*.14));
      ctx.translate(-e.x,-e.y);
    }
    if(e.miniBoss&&!isBoss(e)){
      ctx.strokeStyle='#ffcf70';ctx.lineWidth=3;ctx.beginPath();
      ctx.ellipse(e.x,e.y,e.r+12,e.r*.55+4,0,0,Math.PI*2);ctx.stroke();
    }
    if(e.hit>0)ctx.filter='brightness(1.7)';
    else if(e.frozen>0)ctx.filter='sepia(.7) hue-rotate(145deg) saturate(2) brightness(1.3)';
    else if(e.slow>0)ctx.filter='hue-rotate(155deg) brightness(1.15)';
    else if(e.type==='wraith')ctx.filter='sepia(.65) hue-rotate(130deg) saturate(1.5) brightness(1.27)';
    else if(e.type==='rootrunner')ctx.filter='sepia(.65) hue-rotate(42deg) saturate(1.8) brightness(1.16)';
    else if(e.type==='shadowwing')ctx.filter='hue-rotate(48deg) saturate(1.5) brightness(1.18)';
    else if(e.type==='gargoyle')ctx.filter='saturate(.6) brightness(1.3)';
    else if(e.type==='boss'&&e.phase>=2)ctx.filter=e.phase===3?'sepia(.55) hue-rotate(320deg) saturate(2) brightness(1.3)':'brightness(1.22) saturate(1.4)';
    else if(e.type==='runner'&&e.enraged)ctx.filter='sepia(.55) saturate(2) brightness(1.18)';
    else if(e.type==='guardian'&&e.shieldBroken)ctx.filter='grayscale(.15) contrast(1.12) brightness(1.06)';
    else if(e.type==='runner')ctx.filter='sepia(.35) saturate(1.45) brightness(1.12)';
    else if(e.type==='guardian')ctx.filter='grayscale(.4) contrast(1.25) brightness(.9)';
    else if(e.type==='sapper')ctx.filter='sepia(.6) saturate(1.6)';
    const newMob=['rootrunner','stoneguard','mistcaller','uprooted'].includes(e.type);const drawn=(game.level===12&&globalThis.DenkmalGutSchedeArt?.drawEnemy(ctx,e,face,time,deathProgress))||(game.level===7&&e.type==='boss'&&globalThis.DenkmalBossFX?.draw?.(ctx,e,time,deathProgress))||(game.level===8&&e.type==='boss'&&globalThis.DenkmalWittenHevenArt?.drawBoss?.(ctx,e,time))||globalThis.DenkmalEnemyAnimations?.draw(ctx,e,face,time,{level:game.level,target,low:lowFX(),reduced:reducedMotion,attack:deathProgress===null?attack:0,hitKick:deathProgress===null?e.hitKick:0,deathProgress,alphaApplied:deathProgress!==null})||globalThis.FlightEnemies?.draw(ctx,e,time,lowFX())||globalThis.Style2Enemies?.draw(ctx,e,e.x<game.monument.x?1:-1,time)||(newMob?globalThis.KirchendeArt?.draw(ctx,e.type,e.x,e.y,e.type==='uprooted'?135:e.type==='stoneguard'?82:65,{face:e.x<game.monument.x?1:-1}):globalThis.DenkmalArt?.draw(ctx,key,e.x,e.y,height,e.x<game.monument.x?1:-1));if(newMob&&!drawn){ctx.fillStyle=e.type==='stoneguard'?'#92907b':e.type==='mistcaller'?'#7a915c':'#79634a';ctx.beginPath();ctx.arc(e.x,e.y-e.r,e.r,0,7);ctx.fill();}
    if(!drawn&&!newMob){
      const sprite=art[key];
      if(sprite)ctx.drawImage(sprite,e.x-height/2,e.y+12-height,height,height);
      else{
        if(!globalThis.V2Expansion?.legacyPending?.(key))requestBackupAtlas();
        // Keep the target visible even if both image sources are unavailable.
        ctx.fillStyle='#522d30';ctx.strokeStyle='#edc398';ctx.lineWidth=2;
        ctx.beginPath();ctx.arc(e.x,e.y-e.r,e.r,0,Math.PI*2);ctx.fill();ctx.stroke();
      }
    }
    ctx.restore();
    if(deathProgress!==null)return;
    elements?.status(ctx,e,time,reducedMotion);
    if(e.shield>0){ctx.strokeStyle='#e8c574';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y-e.r,e.r+6,0,7);ctx.stroke();}if(e.type==='uprooted'&&e.charge>0){ctx.strokeStyle='#ef9a57';ctx.lineWidth=5;ctx.beginPath();ctx.arc(e.x,e.y,60,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-e.charge/2));ctx.stroke();}
    if(!isBoss(e)&&e.hp<e.maxHp){const hpRatio=clamp(e.hp/e.maxHp,0,1),ghRatio=clamp((e.ghostHp??e.hp)/e.maxHp,0,1);ctx.fillStyle='#111a1d';ctx.fillRect(e.x-e.r,e.y+18,e.r*2,4);ctx.fillStyle=e.armor?'#b6a56c':e.slow>0?'#72b9d5':hpRatio<.25?'#d88559':hpRatio<.5?'#e49b61':'#e0bd76';ctx.fillRect(e.x-e.r,e.y+18,e.r*2*hpRatio,4);if(ghRatio>hpRatio){ctx.fillStyle='#fff8e1c0';ctx.fillRect(e.x-e.r+e.r*2*hpRatio,e.y+18,Math.max(.5,e.r*2*(ghRatio-hpRatio)),4);}}
    if(isBoss(e)&&e.hp<e.maxHp){const hpRatio=clamp(e.hp/e.maxHp,0,1),bw=78,by=e.y-(game.level===8?200:e.type==='uprooted'||game.level===7?176:152);ctx.fillStyle='#0d1417';ctx.fillRect(e.x-bw/2,by,bw,6);ctx.fillStyle=e.phase>=3?'#e0533d':e.phase===2?'#e89a4e':'#d8b45e';ctx.fillRect(e.x-bw/2,by,bw*hpRatio,6);ctx.strokeStyle='#f2dca055';ctx.lineWidth=1;ctx.strokeRect(e.x-bw/2+.5,by+.5,bw-1,5);}
    if(e.type!=='boss'&&e.armor>0){const sx=e.x+e.r+8,sy=e.y+20,prevFill=ctx.fillStyle;ctx.translate(sx,sy);ctx.fillStyle=e.shieldBroken?'#817b68':'#d4bd72';ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(5,-3);ctx.lineTo(4,3);ctx.lineTo(0,7);ctx.lineTo(-4,3);ctx.lineTo(-5,-3);ctx.closePath();ctx.fill();ctx.translate(-sx,-sy);ctx.fillStyle=prevFill;}
  }
  const towerFireFx=new WeakMap(),towerHeading=new WeakMap();
  const towerUpgradeFx=new WeakMap();
  function drawTower(t){
    const fireAnim=towerFireFx.get(t)||0;
    const recoil=!reducedMotion&&fireAnim>0?Math.sin(Math.PI*clamp(1-fireAnim/.18,0,1))*.055:0;
    if(!globalThis.TD2TowerArt?.drawContact?.(ctx,t.kind,t.x,t.y,t.level))shadow(t.x,t.y,24);
    runeAnchor(t.x,t.y+4,30,(t.x+t.y)*.01);
    if(recoil<=0)drawTowerBody(t);
    else{
      // Keep the foundation fixed while the top recoils against the shot.
      const angle=towerHeading.get(t)||0,kick=recoil*(t.kind==='cannon'?1.1:.58);
      ctx.save();ctx.translate(t.x,t.y);
      ctx.transform(1,0,kick*Math.cos(angle),1+kick*Math.sin(angle),0,0);
      ctx.translate(-t.x,-t.y);
      drawTowerBody(t);ctx.restore();
    }
    const start=towerUpgradeFx.get(t);
    if(start!==undefined){
      const progress=(game.elapsed-start)/.85;
      if(progress>=1)towerUpgradeFx.delete(t);
      else globalThis.TD2TowerArt?.drawUpgrade?.(ctx,t,progress,lowFX());
    }
  }
  function drawTowerBody(t){
    if(elements?.specs[t.kind]){
      elements.draw(ctx,t);
      globalThis.DenkmalTerrain?.drawStars(ctx,t.x,t.y,t.level,lowFX());
      return;
    }
    globalThis.UserStyle2Towers?.warmProjectile?.(t.kind,t.level);
    if(globalThis.TD2TowerArt?.drawTower(ctx,t.kind,t.x,t.y,t.level)){
      globalThis.DenkmalTerrain?.drawStars(ctx,t.x,t.y,t.level,lowFX());return;
    }
    // Exactly one approved Style-2 family per tower. Until its tier image is
    // decoded, draw the same neutral shape for every kind; do not swap art.
    // Towers read as massive, orthogonal, cool structures against warm organic enemies.
    ctx.save();ctx.translate(t.x,t.y);
    diamond(0,8,23,12,'#3d4a54','#8fb0c4');ctx.fillStyle='#2b3742';
    ctx.fillRect(-11,-27,22,34);ctx.restore();globalThis.DenkmalTerrain?.drawStars(ctx,t.x,t.y,t.level,lowFX());
  }

  function drawBoomerangProjectile(b){
    const level=clamp(Math.floor(b.level||1),1,3);ctx.save();ctx.translate(b.x,b.y);ctx.rotate(time*13);ctx.lineCap='round';ctx.lineJoin='round';
    if(level===3){ctx.fillStyle='#626e73';ctx.strokeStyle='#c7ced0';ctx.lineWidth=1.5;ctx.beginPath();for(let i=0;i<32;i++){const a=i*Math.PI/16,r=i%2?12:17;i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#c3a165';ctx.beginPath();ctx.arc(0,0,4,0,Math.PI*2);ctx.fill();}
    else{ctx.strokeStyle=level===2?'#9f461e':'#694e2c';ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(-15,7);ctx.lineTo(0,-10);ctx.lineTo(15,7);ctx.stroke();ctx.strokeStyle=level===2?'#ff8b24':'#c69b60';ctx.lineWidth=6;ctx.stroke();}ctx.restore();
  }
  function drawPlacementPreview(preview){
    if(!preview)return;
    if(globalThis.Style2Markers?.drawPreview(ctx,preview,()=>{
      const paint=()=>drawTower({kind:preview.kind,x:0,y:0,level:1});
      if(globalThis.Style2Phase6)globalThis.Style2Phase6.upright(ctx,{x:0,y:0},paint);else paint();
      return true;
    }))return;
    ctx.save();ctx.translate(preview.x,preview.y);
    const ok=preview.valid&&preview.affordable;
    ctx.globalAlpha=ok?.18:.12;ctx.fillStyle=ok?preview.color:'#c56c5d';ctx.beginPath();ctx.arc(0,0,preview.range,0,Math.PI*2);ctx.fill();
    ctx.globalAlpha=.82;ctx.strokeStyle=ok?preview.color:'#d66b5e';ctx.lineWidth=2;ctx.setLineDash([10,12]);ctx.beginPath();ctx.arc(0,0,preview.range,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
    ctx.globalAlpha=.92;ctx.fillStyle='#101719dd';ctx.strokeStyle=ok?'#e8cb8c':'#d66b5e';ctx.beginPath();ctx.arc(0,0,30,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle=ok?'#f0ddb0':'#e59a8e';ctx.textAlign='center';ctx.font='700 18px sans-serif';ctx.fillText(preview.icon,0,6);
    ctx.font='700 10px sans-serif';ctx.fillText(preview.role,0,46);ctx.restore();
  }
  function worldToScreen(p){return {x:(p.x-camera.x)*zoom,y:(p.y-camera.y)*zoom*viewDepth};}
  let vignetteCache=null,vignetteKey='';
  function drawVignette(){if(lowFX())return;const key=W+'x'+H;if(vignetteKey!==key){vignetteKey=key;const c=document.createElement('canvas');c.width=Math.max(2,Math.ceil(W/2));c.height=Math.max(2,Math.ceil(H/2));const g=c.getContext('2d');const rg=g.createRadialGradient(c.width/2,c.height/2,Math.min(c.width,c.height)*.38,c.width/2,c.height/2,Math.max(c.width,c.height)*.62);rg.addColorStop(0,'rgba(4,9,11,0)');rg.addColorStop(.72,'rgba(4,9,11,.10)');rg.addColorStop(1,'rgba(3,8,10,.38)');g.fillStyle=rg;g.fillRect(0,0,c.width,c.height);vignetteCache=c;}ctx.drawImage(vignetteCache,0,0,W,H);}
  function threatIndicators(){
    if(!game||state!=='playing')return [];
    const out=[],level=campaign.levels[game.level];
    if(game.intermission<=0&&game.waveSpawned<game.waveTotal){
      const spawnIndex=nextWaveSpawnIndex();
      const activeGates=inPortal()?[[2],[1,3],[1,2,3]][portalRun.section-1]:game.mode==='campaign-pilot'?(game.wave<=2?[2]:game.wave<=5?[1,3]:[0,1,2,3]):campaign.getWaveGates(game.level,game.wave,game.mode),gateIndex=activeGates[spawnIndex%activeGates.length],air=level.airGate&&enemySpecs[enemyTypeForSpawn(game.wave,spawnIndex)]?.flying,gate=air?level.airGate:level.gates[gateIndex];
      if(!visible(gate,70))out.push({kind:'gate',label:air?'LUFTZULAUF':game.level===1?`TOR ${gateIndex+1}`:'EINGANG',x:gate.x,y:gate.y});
    }
    const boss=game.enemies.find(e=>isBoss(e)&&!e.dead);
    if(boss&&!visible(boss,100))out.push({kind:'boss',label:'BOSS',x:boss.x,y:boss.y});
    return out;
  }
  function drawThreatIndicators(){
    const indicators=threatIndicators();if(!indicators.length)return;
    const cx=W*.5,cy=H*.5,inset=34;
    for(const indicator of indicators){
      const s=worldToScreen(indicator),dx=s.x-cx,dy=s.y-cy;
      const scale=Math.min((cx-inset)/Math.max(Math.abs(dx),.001),(cy-inset)/Math.max(Math.abs(dy),.001));
      const x=cx+dx*scale,y=cy+dy*scale,a=Math.atan2(dy,dx);
      ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=indicator.kind==='boss'?'#cf6657':'#d9bc80';ctx.shadowBlur=blurFor(10);ctx.shadowColor=ctx.fillStyle;ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(-9,-8);ctx.lineTo(-5,0);ctx.lineTo(-9,8);ctx.closePath();ctx.fill();ctx.restore();
      ctx.save();ctx.fillStyle='#eee2c8';ctx.font='700 10px sans-serif';ctx.textAlign='center';ctx.fillText(indicator.label,x,y+20);ctx.restore();
    }
  }
  const layoutCache={},drawObjs=[],wrapPool=[];
  // Canopy occlusion needs the original actor order, but no fresh large arrays
  // on every rendered frame (important for long sessions and 4-GB devices).
  const canopyActors=[],canopyShielded=[];
  let wrapUsed=0,uprightCurrent=null,selectedTowerFrame=null;
  function polishedLayoutFor(level){return layoutCache[level]||(layoutCache[level]={...campaign.levels[level],center:campaign.center});}
  function wrapObj(o,t){let w=wrapPool[wrapUsed];if(!w)w=wrapPool[wrapUsed]={o:null,t:''};wrapUsed++;w.o=o;w.t=t;return w}
  function paintObj(a){if(a.t==='t')drawTower(a.o);else if(a.t==='u')globalThis.DenkmalBarracks?.drawUnit(ctx,a.o);else if(a.t==='e')drawEnemy(a.o);else if(a.t==='d')drawEnemy(a.o,1-a.o.life/a.o.maxLife);else if(a.t==='m')drawMonument(a.o);else drawHero(a.o)}
  const uprightPaint=()=>paintObj(uprightCurrent);
  function collectCanopyActors(){
    canopyActors.length=0;canopyShielded.length=0;
    canopyActors.push(game.hero,game.monument);
    canopyShielded.push(game.monument);
    for(const tower of game.towers){canopyActors.push(tower);canopyShielded.push(tower);}
    for(const enemy of game.enemies)canopyActors.push(enemy);
  }
  function drawMap(layout){
    const width=W/zoom,height=H/(zoom*viewDepth);
    const polish=globalThis.DenkmalMapPolish;
    let cachedRoads=false,splitLayers=false;
    // Bilinear sampling for the large terrain copies. Restore the selected
    // filter before drawing the steps, monuments, markers and moving actors.
    ctx.save();
    try{
      ctx.imageSmoothingQuality='low';
      if(game.level===3||game.level===4)cachedRoads=drawCompositeGround(layout);
      if(!cachedRoads)drawGround();
      if(game.level===11||game.level===12)cachedRoads=true;
      if(game.level!==9&&!cachedRoads&&!polish?.isBaked?.(game.level,layout)){
        splitLayers=polish?.drawGround(ctx,game.level,layout,camera,width,height,{low:lowFX(),reduced:reducedMotion});
        if(!splitLayers)globalThis.Style2Phase6?.draw(ctx,game.level,layout,camera,width,height);
      }
    }finally{ctx.restore();}
    drawLevel(cachedRoads);
    if(splitLayers)polish.drawDetails(ctx,game.level,layout,camera,width,height,{low:lowFX(),reduced:reducedMotion});
  }
  function draw(){
    if(!game)return;
    ctx.save();
    if(shake>0&&!reducedMotion){
      ctx.translate(rand(-shake,shake),rand(-shake,shake));
      shake*=.82;
      if(shake<.3)shake=0;
    }
    ctx.scale(zoom,zoom*viewDepth);
    fx.setViewZoom?.(zoom);
    ctx.translate(-camera.x,-camera.y);
    const polishedLayout=polishedLayoutFor(game.level);
    drawMap(polishedLayout);
    if(inWesthofenPilot())westhofenPilot.drawRange(ctx,touchContextUI?.target?.());
    globalThis.V2Expansion?.environment(ctx,game.level,polishedLayout,lowFX());drawPortal();globalThis.Style2Ambience?.drawGround(ctx,game.level,polishedLayout,time,{low:lowFX()});drawGateSurges();for(const l of game.loot){if(!visible(l,35))continue;if(globalThis.Style2Ambience?.drawLoot(ctx,l,time,lowFX()))continue;ctx.save();const item=l.kind==='item';ctx.shadowBlur=blurFor(item?20:13);ctx.shadowColor=item?'#efb85b':'#69d4c5';diamond(l.x,l.y,item?7:5,item?10:8,item?'#f0bd62':'#79d1c5');if(item){ctx.strokeStyle='#fff0b0';ctx.beginPath();ctx.arc(l.x,l.y,12+Math.sin(time*5)*2,0,7);ctx.stroke()}ctx.restore()}
    if(drawStart!==null)mapEnd=performance.now();
    wrapUsed=0;drawObjs.length=0;selectedTowerFrame=typeof nearbyTower==='function'?nearbyTower():null;if(visible(game.monument,game.level===11?430:180))drawObjs.push(wrapObj(game.monument,'m'));for(const o of game.towers)if(visible(o,o.range))drawObjs.push(wrapObj(o,'t'));for(const o of game.enemies)if(visible(o,180))drawObjs.push(wrapObj(o,'e'));for(const o of game.militia||[])if(visible(o,120))drawObjs.push(wrapObj(o,'u'));for(const o of game.deathFx)if(visible(o,180))drawObjs.push(wrapObj(o,'d'));if(visible(game.hero,180))drawObjs.push(wrapObj(game.hero,'h'));drawObjs.sort((a,b)=>a.o.y-b.o.y);for(let ai=0;ai<drawObjs.length;ai++){const a=drawObjs[ai];if(globalThis.Style2Phase6){uprightCurrent=a;globalThis.Style2Phase6.upright(ctx,a.o,uprightPaint);}else paintObj(a);}
    if(drawStart!==null)objectsEnd=performance.now();
    if(game.level===3||game.level===4)collectCanopyActors();if(game.level===3)globalThis.KirchendeArt?.drawScenery(ctx,campaign.center,canopyActors,{crowns:true,low:lowFX(),shielded:canopyShielded,view:sceneryView});if(game.level===4)globalThis.DenkmalChurch?.drawCanopies(ctx,campaign.center,canopyActors,canopyShielded);globalThis.Style2Ambience?.drawAir(ctx,game.level,camera,W/zoom,H/(zoom*viewDepth),time,{low:lowFX()});for(const shot of game.bullets){const b=globalThis.TD2TowerArt?.projectileView?.(shot)||shot;if(!visible(b,50))continue;if(globalThis.UserStyle2Towers?.drawProjectile?.(ctx,b,time,lowFX()))continue;if(b.boomerang)drawBoomerangProjectile(b);else fx.draw(ctx,b,lowFX(),game.hero.character);}for(const p of game.particles){if(!visible(p,30))continue;if(fx.drawParticle?.(ctx,p))continue;ctx.globalAlpha=clamp(p.life/p.max,0,1);ctx.fillStyle=p.color;if(p.smoke){ctx.globalAlpha*=.35;ctx.beginPath();ctx.arc(p.x,p.y,p.r*(2-p.life/p.max),0,7);ctx.fill()}else ctx.fillRect(p.x,p.y,p.r,p.r)}fx.drawDamage?.(ctx,game);ctx.globalAlpha=1;
    if(inWesthofenPilot()&&!reducedMotion)westhofenPilot.drawImpacts(ctx,time);
    drawPlacementPreview(placementPreview());ctx.restore();drawVignette();drawThreatIndicators()}
  let lastIdleDraw=0,lastGameplayDraw=0;
  // Mobile AUTO and SPARMODUS both target 60 fps; LOW still reduces canvas resolution and visual effects.
  // HIGH remains uncapped for displays above 60 Hz. Simulation always uses its separate fixed timestep.
  function targetRenderInterval(){return mobileRender&&graphicsMode!=='high'?1000/60:0;}
  // Fixer Timestep: Logik läuft immer in 1/60-s-Ticks; 2x-Tempo verdoppelt die Ticks.
  const FIXED_STEP=1/60,MAX_FRAME_SECONDS=.25;let loopAccumulator=0;
  function resetFrameTelemetry(){
    frameCount=0;frameCursor=0;framePrevious=0;
    telemetryFrames=0;telemetryLast=0;
    simulationTimeTotal=0;drawTimeTotal=0;simulationSamples=0;drawSamples=0;
    mapTotal=objectsTotal=0;drawStart=null;
  }
  function recordCpuFrame(simulationMs,renderMs,didDraw){
    if(!telemetryOn||document.hidden||state!=='playing')return;
    if(globalThis.TD2FrameReport){
      frameReport??=globalThis.TD2FrameReport.create();
      frameReport.record(last,game,graphicsMode,canvas,speedMultiplier,simulationMs,didDraw,renderMs,
        didDraw&&drawStart!==null?mapEnd-drawStart:0,didDraw&&drawStart!==null?objectsEnd-mapEnd:0);
    }
    simulationTimeTotal+=Math.max(0,simulationMs);
    simulationSamples++;
    if(didDraw){
      drawTimeTotal+=Math.max(0,renderMs);drawSamples++;
      if(drawStart!==null){
        mapTotal+=mapEnd-drawStart;
        objectsTotal+=objectsEnd-mapEnd;
      }
    }
    drawStart=null;
  }
  function frameTelemetryStats(){
    if(!frameCount)return {p95:0,stutters:0,frameCount:0};
    let stutters=0;
    for(let i=0;i<frameCount;i++){
      const value=frameSamples[i];
      frameSorted[i]=value;
      if(value>50)stutters++;
    }
    const sorted=frameSorted.subarray(0,frameCount);
    sorted.sort();
    return {p95:sorted[Math.ceil(frameCount*.95)-1],stutters,frameCount};
  }
  function updateTelemetry(now,didDraw=true){
    const overlay=$('fpsOverlay');
    if(!telemetryOn||document.hidden||state!=='playing'){
      frameReport?.interrupt();
      overlay.classList.add('hidden');
      resetFrameTelemetry();
      return;
    }
    overlay.classList.remove('hidden');
    // Count completed canvas draws, not rAF callbacks: the 30 FPS fallback must not report fake 60 FPS.
    if(didDraw&&framePrevious){
      const delta=now-framePrevious;
      if(delta>0&&delta<=1000){
        frameSamples[frameCursor]=delta;
        frameCursor=(frameCursor+1)%frameSamples.length;
        frameCount=Math.min(frameCount+1,frameSamples.length);
      }
    }
    if(didDraw)framePrevious=now;
    if(!telemetryLast)telemetryLast=now;
    if(didDraw)telemetryFrames++;
    const span=now-telemetryLast;
    if(span>=500){
      telemetryFps=Math.round(telemetryFrames*1000/span);
      telemetryFrames=0;telemetryLast=now;
      const stats=frameTelemetryStats();
      const heap=performance.memory?.usedJSHeapSize;
      const simMs=simulationSamples?simulationTimeTotal/simulationSamples:0;
      const renderMs=drawSamples?drawTimeTotal/drawSamples:0;
      // The final pass includes crowns, projectiles, particles and indicators.
      const phases=drawSamples
        ? ` · MAP ${(mapTotal/drawSamples).toFixed(1)} · OBJ ${(objectsTotal/drawSamples).toFixed(1)} · REST ${(Math.max(0,drawTimeTotal-mapTotal-objectsTotal)/drawSamples).toFixed(1)} ms · ${graphicsMode.toUpperCase()} ${canvas.width}×${canvas.height}`
        : '';
      overlay.textContent=`FPS ${telemetryFps} · P95 ${stats.p95.toFixed(1)}ms · SIM ${simMs.toFixed(1)}ms · DRAW ${renderMs.toFixed(1)}ms · >50ms ${stats.stutters}/${stats.frameCount} · E ${game?.enemies.length||0} · FX ${game?.particles.length||0}${heap?' · JS '+Math.round(heap/1048576)+' MiB':''}${phases}`;
      simulationTimeTotal=0;drawTimeTotal=0;simulationSamples=0;drawSamples=0;
      mapTotal=objectsTotal=0;drawStart=null;
    }
  }
  // Adapt only the game canvas on touch devices in AUTO mode, never simulation time.
  // Sustained slow frames downgrade quickly; recovery requires much longer headroom.
  function updateAdaptiveResolution(now){
    if(!mobileRender||graphicsMode!=='auto'||document.hidden||state!=='playing'){
      adaptivePrevious=0;adaptiveWindowMs=0;adaptiveWindowFrames=0;adaptiveFastWindows=0;
      return;
    }
    if(!adaptivePrevious){adaptivePrevious=now;return;}
    const elapsed=now-adaptivePrevious;
    adaptivePrevious=now;
    // Keep consecutive slow foreground frames. Cap each contribution so one
    // stall cannot dominate the window. Discard gaps beyond the HUD sample range.
    if(elapsed<=0||elapsed>1000){adaptiveWindowMs=0;adaptiveWindowFrames=0;adaptiveFastWindows=0;return;}
    adaptiveWindowMs+=Math.min(elapsed,200);
    adaptiveWindowFrames++;
    const fps=adaptiveWindowFrames*1000/adaptiveWindowMs;
    // At severe load, act after at least a second and six observations.
    // Normal downshifts and recovery still require full 3.5 s windows.
    if(adaptiveWindowMs<3500&&(adaptiveWindowMs<1000||adaptiveWindowFrames<6||fps>=12))return;
    const enoughCooldown=!adaptiveLastChange||now-adaptiveLastChange>=12000;
    if(fps<45&&enoughCooldown&&adaptiveScale>.85){
      // When the actual callback rate collapses below 28 FPS, drop directly
      // to the mobile pixel floor instead of requiring two 12 s cooldowns.
      // This only changes Canvas backing resolution, not simulation speed.
      const reduction=fps<28?.30:.15;
      adaptiveScale=Math.max(.85,Math.round((adaptiveScale-reduction)*100)/100);
      adaptiveLastChange=now;adaptiveFastWindows=0;resize(false);
    }else if(fps>=56&&adaptiveScale<1){
      adaptiveFastWindows++;
      if(adaptiveFastWindows>=6&&enoughCooldown){
        adaptiveScale=Math.min(1,Math.round((adaptiveScale+.15)*100)/100);
        adaptiveLastChange=now;adaptiveFastWindows=0;resize(false);
      }
    }else adaptiveFastWindows=0;
    adaptiveWindowMs=0;adaptiveWindowFrames=0;
  }
  function simulationStepsPerFrame(){return state==='playing'&&game&&(game.developerRun||game.level>=2||game.mode==='endless')?speedMultiplier:1;}
  function toggleSpeed(){
    if(state!=='playing'||!game||(!game.developerRun&&game.level<2&&game.mode!=='endless'))return false;
    const limit=game.developerRun?3:2;
    speedMultiplier=speedMultiplier>=limit?1:speedMultiplier+1;savePreference('speed',speedMultiplier);
    $('speedBtn').setAttribute('aria-label',`Spieltempo auf ${speedMultiplier>=limit?'1×':(speedMultiplier+1)+'×'} umschalten`);
    updateUI();return true;
  }
  // Fixer Timestep: Der Akkumulator sammelt Frame-Zeit und arbeitet Logik-Ticks in
  // fester Größe (FIXED_STEP=1/60 s) ab, unabhängig von der Bildrate. 2x-Tempo
  // verdoppelt die update()-Aufrufe pro Tick (simulationStepsPerFrame bleibt
  // die einzige Tempo-Quelle). Frame-Clamp + Tick-Deckel verhindern den Spiral
  // of Death nach Tab-/App-Pausen; Per-Frame-Systeme (Telemetrie, Qualitäts-
  // monitor, adaptive Auflösung, Idle-Draw-Drossel) bleiben außerhalb der
  // Tick-Schleife. Interpolation fürs Rendering ist Phase 2 (separater Patch).
  function loop(now){
    const rawFrameSeconds=(now-last)/1000||0;
    last=now;
    const frameSeconds=rawFrameSeconds>MAX_FRAME_SECONDS?MAX_FRAME_SECONDS:rawFrameSeconds;
    const profile=telemetryOn&&state==='playing'&&!document.hidden;
    const simulationStart=profile?performance.now():0;
    if(state==='playing'&&!hudMenuPaused){
      loopAccumulator+=frameSeconds;
      const steps=simulationStepsPerFrame();
      let ticks=0;
      while(loopAccumulator>=FIXED_STEP&&ticks<15){
        for(let s=0;s<steps;s++)update(FIXED_STEP);
        loopAccumulator-=FIXED_STEP;ticks++;
      }
      if(ticks>=15)loopAccumulator=0;
    }else{
      loopAccumulator=0;
      if(state==='gameover'&&game?.hero.hp<=0&&!document.hidden)saga.advanceFall?.(frameSeconds);
    }
    const renderStart=profile?performance.now():0;
    const renderInterval=targetRenderInterval();
    // Keep the fractional render interval; resetting to now drifts below 30 fps.
    // 60 Hz mobile rAF timestamps jitter around 16.67 ms: a 1 ms scheduling
    // tolerance prevents one early callback from halving the visible frame rate.
    const renderTolerance=renderInterval&&renderInterval<=1000/60?1:.01;
    const renderElapsed=now-lastGameplayDraw;
    const gameplayDrawDue=state!=='playing'||!renderInterval||renderElapsed+renderTolerance>=renderInterval;
    const shouldDraw=!document.hidden&&!menuCoversWorld()&&state!=='levelintro'&&(state==='playing'?gameplayDrawDue:now-lastIdleDraw>=100);
    if(shouldDraw){
      if(profile)drawStart=renderStart;
      draw();lastIdleDraw=now;
      if(state==='playing')lastGameplayDraw=renderInterval
        ?lastGameplayDraw+Math.floor((renderElapsed+renderTolerance)/renderInterval)*renderInterval
        :now;
    }
    if(profile)recordCpuFrame(renderStart-simulationStart,shouldDraw?performance.now()-renderStart:0,shouldDraw);
    if(state==='playing'&&!hudMenuPaused){advanceQualityMonitor(rawFrameSeconds);updateAdaptiveResolution(now);}
    updateTelemetry(now,shouldDraw);
    requestAnimationFrame(loop);
  }
  // The menu owns its background. In-game overlays still need their map.
  function menuCoversWorld(){
    return state==='start'||(state==='inventory'&&inventoryReturn==='start')||
      (state==='character'&&assetLevel===0);
  }
  function tone(){if(audioOn)fx.sfx?.('uiClick');}
  addEventListener('resize',()=>{resize(false);positionTutorialArrow();});
  addEventListener('blur',()=>{clearInput();saga.stopVoice();pauseGame();});
  document.addEventListener('visibilitychange',()=>{globalThis.DenkmalAudio?.setHidden(document.hidden);if(document.hidden){clearInput();saga.stopVoice();pauseGame();}});
  addEventListener('keydown',e=>{
    const active=document.querySelector('.modal:not(.hidden)');
    if(tutorialActive){if(e.code==='Escape'){e.preventDefault();finishIntroTutorial();return;}if(e.code==='Tab'){}else if(e.code==='Enter'||e.code==='Space')return;else{e.preventDefault();return;}}
    if(e.code==='Tab'&&active){const buttons=[...active.querySelectorAll('button,select,input,a[href],summary,[tabindex="0"]')].filter(b=>!b.disabled&&!b.hidden&&!b.closest?.('[inert]')&&b.getClientRects().length);if(buttons.length){const i=buttons.indexOf(document.activeElement);e.preventDefault();buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus();}return;}
    if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&state==='playing')e.preventDefault();
    if(e.code==='KeyI'&&!e.repeat){e.preventDefault();if(state==='inventory')closeInventory();else openInventory();return;}
    if(e.code==='KeyH'&&!e.repeat){e.preventDefault();if(state==='character')saga.closeCharacter();else saga.openCharacter();return;}
    if(e.code==='Escape'&&state==='start'&&menuPanel!=='home'){e.preventDefault();showMenuPanel('home');return;}
    if((e.code==='Escape'||e.key==='BrowserBack'||e.key==='GoBack')&&state==='inventory'){e.preventDefault();if(!lootUI?.dismiss?.())closeInventory();return;}
    if(e.code==='Escape'&&state==='levelintro'){e.preventDefault();globalThis.DenkmalLevelIntro?.close();return;}
    if(e.code==='Escape'&&state==='playing'&&inWesthofenPilot()&&touchContextUI?.isOpen()){e.preventDefault();touchContextUI.close();canvas.focus();return;}
    if(e.code==='Escape'&&state==='character'){saga.closeCharacter();return;}
    if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat){e.preventDefault();const menu=$('hudMenu');if(menu?.open&&e.code==='Escape')closeHudMenu();else state==='paused'?resumeGame():pauseGame();}return;}
    if(state==='playing')keys[e.code]=true;
    if(e.repeat)return;
    if(e.code==='Space'&&state==='playing')dodge();
    if(e.code==='KeyF'&&state==='playing')saga.unleash();
    if(e.code==='KeyG'&&state==='playing')callMahnruf();
    if(e.code==='KeyE'&&buildActionsAllowed())buildTower();
    if(e.code==='KeyQ'&&buildActionsAllowed()){if(e.shiftKey)openTouchTowerContext(nearbyTower());else upgradeTower();}
    if(e.code==='KeyX'&&buildActionsAllowed())sellTower();
    if(e.code==='KeyT'&&buildActionsAllowed())cycleTargetMode();
    if(buildActionsAllowed()&&elements&&/^Digit[6-8]$/.test(e.code))selectTower(elements.kinds[Number(e.code[5])-6]);
    if(buildActionsAllowed()&&/^Digit[1-5]$/.test(e.code))selectTower(({Digit1:'bow',Digit2:'cannon',Digit3:'mage',Digit4:'rift',Digit5:'barracks'})[e.code]);
    if(e.code==='KeyR'&&state==='gameover')startGame(game.level);
    if(state==='perk'&&['Digit1','Digit2','Digit3'].includes(e.code))ui.perkGrid.children[+e.code.slice(-1)-1]?.click();
  });
  addEventListener('keyup',e=>keys[e.code]=false);
  canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mouse=screenToWorld(e.clientX,e.clientY);const d=dist(mouse,game.hero);if(d>5)facing={x:(mouse.x-game.hero.x)/d,y:(mouse.y-game.hero.y)/d};});
  const stick=$('joystick');let pointerId=null,activeTouchId=null;
  function joystickVector(dx,dy,radius){
    const len=Math.hypot(dx,dy),dead=radius*.14;if(len<=dead)return {x:0,y:0,knobX:0,knobY:0};
    const limited=Math.min(len,radius),nx=dx/(len||1),ny=dy/(len||1),magnitude=clamp((limited-dead)/(radius-dead),0,1),response=Math.pow(magnitude,.82);
    return {x:nx*response,y:ny*response,knobX:nx*limited,knobY:ny*limited};
  }
  function setStick(clientX,clientY){
    const r=stick.getBoundingClientRect(),radius=Math.max(30,Math.min(r.width,r.height)*.36);
    const v=joystickVector(clientX-r.left-r.width/2,clientY-r.top-r.height/2,radius);
    touch={x:v.x,y:v.y};stick.classList.add('active');stick.firstElementChild.style.transform=`translate(${v.knobX}px,${v.knobY}px)`;
  }
  function resetStick(){pointerId=null;activeTouchId=null;touch={x:0,y:0};stick.classList.remove('active');stick.firstElementChild.style.transform='translate(0,0)';}
  function moveStick(e){if(e.pointerId!==pointerId)return;e.preventDefault();setStick(e.clientX,e.clientY);}
  if('PointerEvent' in window){
    stick.addEventListener('pointerdown',e=>{
      if(state!=='playing'||pointerId!==null)return;
      e.preventDefault();pointerId=e.pointerId;
      try{stick.setPointerCapture(pointerId);}catch{}
      setStick(e.clientX,e.clientY);
    });
    stick.addEventListener('pointermove',moveStick);
    const releaseStick=e=>{if(e.pointerId!==pointerId)return;e.preventDefault();resetStick();};
    for(const event of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(event,releaseStick);
  }else{
    stick.addEventListener('touchstart',e=>{
      if(state!=='playing'||activeTouchId!==null)return;
      const t=e.changedTouches[0];if(!t)return;e.preventDefault();activeTouchId=t.identifier;setStick(t.clientX,t.clientY);
    },{passive:false});
    stick.addEventListener('touchmove',e=>{
      const t=[...e.changedTouches].find(x=>x.identifier===activeTouchId);if(!t)return;e.preventDefault();setStick(t.clientX,t.clientY);
    },{passive:false});
    const releaseTouch=e=>{if(![...e.changedTouches].some(x=>x.identifier===activeTouchId))return;e.preventDefault();resetStick();};
    stick.addEventListener('touchend',releaseTouch,{passive:false});
    stick.addEventListener('touchcancel',releaseTouch,{passive:false});
  }
  if($('campaignPilotBtn')){$('campaignPilotBtn').hidden=!/(?:[?&])td2CampaignPilot(?:=1)?(?:&|$)/.test(globalThis.location?.search||'');$('campaignPilotBtn').onclick=()=>startGame(1,'campaign-pilot');}
  if($('portalNewBtn'))$('portalNewBtn').onclick=()=>startPortalRun({resume:false});if($('portalResumeBtn'))$('portalResumeBtn').onclick=()=>startPortalRun({resume:true});
  $('startBtn').onclick=()=>startGame(1);$('level2Btn').onclick=()=>startGame(2);$('nextLevelBtn').onclick=()=>{
    if(pixelpunkDemo){
      if(state!=='levelcomplete')return;
      demoStage=(demoLevels.indexOf(game.level)+1)%demoLevels.length;
      return startGame(demoLevels[demoStage],'pixelpunk-demo');
    }
    if(game.level===11||game.level===12){
      if(state==='levelcomplete')startGame(game.level);
      return;
    }
    const next=nextChapter();
    if(next)startGame(next);else continueEndless();
  };
  $('continueEndlessBtn').onclick=continueEndless;$('level3Btn').onclick=()=>startGame(3);$('level4Btn').onclick=()=>startGame(4);$('level5Btn').onclick=()=>startGame(5);$('level6Btn').onclick=()=>startGame(6);$('level7Btn').onclick=()=>startGame(7);$('level8Btn').onclick=()=>startGame(8);$('level9Btn').onclick=()=>startGame(9);$('level11Btn').onclick=()=>startGame(11);$('endless6Btn').onclick=()=>startGame(6,'endless');$('endless7Btn').onclick=()=>startGame(7,'endless');$('endless8Btn').onclick=()=>startGame(8,'endless');$('endless9Btn').onclick=()=>startGame(9,'endless');$('endless1Btn').onclick=()=>startGame(1,'endless');$('endlessBtn').onclick=()=>startGame(2,'endless');$('endless3Btn').onclick=()=>startGame(3,'endless');$('endless4Btn').onclick=()=>startGame(4,'endless');$('endless5Btn').onclick=()=>startGame(5,'endless');$('completeMenuBtn').onclick=mainMenu;$('pauseMenuBtn').onclick=mainMenu;$('gameoverMenuBtn').onclick=mainMenu;$('restartBtn').onclick=()=>startGame(game.level,game.mode);$('pauseBtn').onclick=()=>state==='paused'?resumeGame():pauseGame();$('speedBtn').onclick=toggleSpeed;$('resumeBtn').onclick=resumeGame;$('pauseBuildBtn').onclick=enterPauseBuild;$('dodgeBtn').onclick=()=>{dodge();canvas.focus();};$('mahnBtn').onclick=()=>{callMahnruf();canvas.focus();};$('buildBtn').onclick=()=>{buildTower();canvas.focus();};
  elements?.kinds.forEach((kind,index)=>{
    const button=document.createElement('button'),spec=towerSpecs[kind];
    button.dataset.tower=kind;
    button.title=spec.name+' · '+towerRoles[kind].label;
    button.innerHTML=`<kbd>${6+index}</kbd><span>${spec.name.replace('TURM','')}</span><b>${spec.cost}</b>`;
    $('arsenal').append(button);
  });
  document.querySelectorAll('.arsenal button').forEach(b=>b.onclick=()=>{if(buildActionsAllowed()){selectTower(b.dataset.tower);canvas.focus();}});
  $('mobileNextWaveBtn').onclick=()=>pauseBuildMode?resumeGame():launchWave();
  $('specializeBtn').onclick=()=>openTouchTowerContext(nearbyTower());
  $('upgradeBtn').onclick=()=>{upgradeTower();updateUI();canvas.focus();};$('sellBtn').onclick=()=>{sellTower();updateUI();canvas.focus();};$('targetBtn').onclick=()=>{cycleTargetMode();canvas.focus();};$('inventoryBtn').onclick=openInventory;$('collectionBtn').onclick=openInventory;$('nextWaveBtn').onclick=launchWave;$('menuPauseBtn').onclick=()=>pauseBuildMode?resumeGame():pauseGame();$('hudMenu').addEventListener('toggle',e=>setHudMenuPaused(e.target.open));
  // V4 alpha.4 touch: tapping the playfield closes an open HUD menu; long-press menus stay off the canvas.
  let tapDown=null;
  canvas.addEventListener('pointerdown',e=>{
    tapDown=null;
    if(document.querySelector('.modal:not(.hidden)'))return;
    // Suppress compatibility clicks even when this press closes the HUD.
    if(e.pointerType!=='mouse'&&e.cancelable)e.preventDefault();
    const menu=$('hudMenu');
    if(menu?.open&&!menu.contains(e.target)){menu.open=false;return;}
    tapDown={x:e.clientX,y:e.clientY};
  });
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  // HUD 2.0: first tap opens a contextual choice. Never spend essence on a single canvas tap.
  canvas.addEventListener('pointerup',e=>{
    if(!buildActionsAllowed()||!tapDown)return;
    if(Math.hypot(e.clientX-tapDown.x,e.clientY-tapDown.y)>14){tapDown=null;return;}
    tapDown=null;
    if(document.querySelector('.modal:not(.hidden)'))return;
    const menu=$('hudMenu');if(menu?.open)return;
    if(touchContextUI?.isOpen?.()){touchContextUI.close();return;}
    const world=screenToWorld(e.clientX,e.clientY);
    const tower=game.towers.filter(t=>Math.hypot(t.x-world.x,t.y-world.y)<=82).sort((a,b)=>Math.hypot(a.x-world.x,a.y-world.y)-Math.hypot(b.x-world.x,b.y-world.y))[0];
    const slot=campaign.nearestSlot(world,game.level,120);
    // builtbytim: a pad under/near the hero must stay tappable - if the tap is
    // closer to a free pad than to any tower, the pad wins over the tower.
    const padFirst=slot&&(!tower||Math.hypot(slot.x-world.x,slot.y-world.y)<Math.hypot(tower.x-world.x,tower.y-world.y));
    // v1.06: tapping a tower while a wave runs (or in pause-build) opens
    // its panel in place; the hero only walks on the explicit panel entry.
    // In the build phase the v1.04 auto-walk hybrid stays as it was.
    if(tower&&!padFirst){if(pauseBuildMode||game.intermission<=0||dist(game.hero,tower)<=92)openTouchTowerContext(tower);else startAutoWalk({x:tower.x,y:tower.y,tower});}
    else if(slot){if(pauseBuildMode||dist(game.hero,slot)<=92)openTouchBuildContext(slot);else startAutoWalk({x:slot.x,y:slot.y,slot});}
    else {autoWalk=null;dismissToast('auto-walk');}
  });
  function lowFX(){return reducedMotion||qualityTier==='low';}
  function medFX(){return qualityTier==='medium'&&!reducedMotion;}
  function blurFor(base){return lowFX()?0:medFX()?base*.5:base;}
  function updateFullscreenButtons(){
    const active=!!document.fullscreenElement;
    for(const id of ['fullscreenBtn','menuFullscreenBtn']){
      const button=$(id);if(!button)continue;
      button.textContent=active?'VOLLBILD: AN':'VOLLBILD: AUS';
      button.setAttribute('aria-pressed',String(active));
      button.setAttribute('aria-label',active?'Vollbild beenden':'Vollbild aktivieren');
    }
  }
  async function toggleFullscreen(){
    // requestFullscreen must be invoked synchronously from the user's click.
    // Mobile browsers that forbid element fullscreen provide a clear fallback.
    try{
      if(document.fullscreenElement){
        if(!document.exitFullscreen)throw new Error('Fullscreen exit not supported');
        await document.exitFullscreen();
      }else{
        if(!document.documentElement.requestFullscreen)throw new Error('Fullscreen unavailable');
        await document.documentElement.requestFullscreen();
      }
      const hud=$('hudMenu');if(hud)hud.open=false;
    }catch{
      showToast('Vollbild nicht verfügbar · Browser-Menü: Zum Startbildschirm hinzufügen');
    }
    updateFullscreenButtons();
  }
  document.addEventListener('fullscreenchange',()=>{
    updateFullscreenButtons();
    resize(false);
    positionTutorialArrow();
  });
  function graphicsLabel(){$('menuGraphicsBtn').textContent=$('graphicsBtn').textContent=`GRAFIK: ${{auto:'STANDARD',low:'SPARMODUS',high:'HOCH'}[graphicsMode]}`;}
  function cycleGraphics(){setGraphicsPreference(graphicsMode==='auto'?'low':graphicsMode==='low'?'high':'auto');adaptiveScale=1;adaptivePrevious=0;adaptiveWindowMs=0;adaptiveWindowFrames=0;adaptiveFastWindows=0;adaptiveLastChange=0;}
  function zoomLabel(){$('menuZoomBtn').textContent=$('zoomBtn').textContent=`KAMERA: ${zoomMode==='wide'?'WEIT':'STANDARD'}`;}
  function cycleZoom(){zoomMode=zoomMode==='wide'?'standard':'wide';zoom=zoomForMode();savePreference('zoom',zoomMode);zoomLabel();updateCamera();}
  function telemetryLabel(){$('menuTelemetryBtn').setAttribute('aria-pressed',String(telemetryOn));$('menuTelemetryBtn').textContent=$('telemetryBtn').textContent=`FPS: ${telemetryOn?'AN':'AUS'}`;$('telemetryBtn').setAttribute('aria-pressed',String(telemetryOn));$('fpsOverlay').classList.toggle('hidden',!telemetryOn);}
  function toggleTelemetry(){telemetryOn=!telemetryOn;frameReport=null;resetFrameTelemetry();savePreference('telemetry',telemetryOn);telemetryLabel();}
  function volumeLabel(){
    const mix=mixer?.settings(), percent=Math.round((mix?.master??volume)*100);
    $('menuVolumeBtn').textContent=$('volumeBtn').textContent=`LAUTSTÄRKE: ${percent} %`;
    for(const id of ['menuVolumeBtn','volumeBtn'])$(id).setAttribute('aria-label',`Lautstärke wechseln (${percent} %)`);
    if(mix)document.querySelectorAll('input[data-audio-bus]').forEach(input=>{input.value=Math.round(mix[input.dataset.audioBus]*100);});
  }
  function cycleVolume(){const steps=[1,.7,.4];volume=steps[(steps.indexOf(volume)+1)%steps.length];fx.setVolume?.(volume);mixer?.setVolume('master',volume);globalThis.TD2_AUDIO_VOLUME=voiceVolume();saga.syncVoiceVolume?.();savePreference('volume',volume);volumeLabel();if(audioOn)fx.sfx?.('uiClick');}
  function soundLabel(){$('menuSoundBtn').setAttribute('aria-pressed',String(audioOn));$('menuSoundBtn').textContent=$('soundBtn').textContent=`TON: ${audioOn?'AN':'AUS'}`;$('soundBtn').setAttribute('aria-pressed',String(audioOn));$('pauseSoundBtn').textContent=`TON: ${audioOn?'AN':'AUS'}`;$('pauseSoundBtn').setAttribute('aria-pressed',String(audioOn));}
  let menuPanel='home';
  const menuEntries={campaign:'menuCampaignBtn',arcade:'menuArcadeBtn',hero:'menuCharacterBtn',options:'menuOptionsBtn'};
  function showMenuPanel(panel,moveFocus=true){
    if(state!=='start')return;
    levelLoadRequest++;
    globalThis.TD2PrepareMap?.cancel?.();
    const previous=menuPanel;
    const chronicle=$('portraitChronicle');
    menuPanel=panel==='chronicle'&&chronicle&&ui.start.classList.contains('td2-portrait-menu')?panel:panel in menuEntries?panel:'home';
    ui.start.dataset.menuPanel=menuPanel;
    $('menuHomeActions').hidden=menuPanel!=='home';
    $('menuBackBtn').hidden=menuPanel==='home';
    for(const [name,id] of Object.entries({campaign:'campaignMenu',arcade:'endlessMenu',hero:'heroMenu',options:'optionsMenu'}))$(id).hidden=menuPanel!==name;
    if(chronicle)chronicle.hidden=menuPanel!=='chronicle';
    if(moveFocus)(menuPanel==='chronicle'?$('portraitChronicleTitle'):menuPanel==='home'?$(menuEntries[previous]||'menuCampaignBtn'):$('menuBackBtn')).focus();
  }
  function chooseCharacter(character){
    if(state!=='start'&&!(state==='inventory'&&inventoryReturn==='start'))return;
    selectedCharacter=character==='kim'?'kim':'marcel';
    const kim=selectedCharacter==='kim';
    for(const id of ['marcel','kim'])$('choose'+(id==='kim'?'Kim':'Marcel')).setAttribute('aria-pressed',String(selectedCharacter===id));
    $('heroDisplayName').textContent=kim?'KIM':'MARCEL';
    const portraitUrl=globalThis.TD2CanonicalHeroArt?.[selectedCharacter]?.portrait||
      (kim?'assets/menu/v5-avatars/kim-marksman-v6.webp?v=portrait-v6-clean-20261117':'assets/menu/v5-avatars/marcel-guardian-v7.webp?v=portrait-v7-wand-20261122');
    globalThis.DenkmalAssets?.load(portraitUrl).then(img=>{
      if(img&&selectedCharacter===(kim?'kim':'marcel'))$('heroHudPortrait').style.backgroundImage=`url('${portraitUrl}')`;
    });
    if(!globalThis.DenkmalAssets)$('heroHudPortrait').style.backgroundImage=`url('${portraitUrl}')`;
    const companion=$('menuHeroCompanion');
    const otherCharacter=kim?'marcel':'kim';
    // Menu-only illustration: do not change HUD/armory portrait or game atlases.
    const menuMarcelPortrait='assets/menu/v6/marcel-wand-menu-portrait-20261117-refined.webp?v=wand-menu-refined-20261117';
    const companionUrl=otherCharacter==='marcel'?menuMarcelPortrait:
      (globalThis.TD2CanonicalHeroArt?.kim?.portrait||'assets/menu/v5-avatars/kim-marksman-v6.webp?v=portrait-v6-clean-20261117');
    // The other existing hero stays visible while character selection changes.
    const selectedAtCall=selectedCharacter;
    if(globalThis.DenkmalAssets){
      globalThis.DenkmalAssets.load(companionUrl).then(async img=>{
        if(!img||selectedCharacter!==selectedAtCall)return;
        try{await img.decode?.();}catch{return;}
        if(selectedCharacter===selectedAtCall)companion.src=companionUrl;
      });
    }else companion.src=companionUrl;
    companion.alt=otherCharacter==='kim'?'Kim · Die Treffsichere':'Marcel · Der Beschützer';
    const banner=$('menuHeroBanner');
    const bannerUrl=kim?portraitUrl:menuMarcelPortrait;
    globalThis.DenkmalAssets?.load(bannerUrl).then(async img=>{
      if(!img||selectedCharacter!==(kim?'kim':'marcel'))return;
      try{await img.decode?.();}catch{return;}
      if(selectedCharacter===(kim?'kim':'marcel'))banner.src=bannerUrl;
    });
    if(!globalThis.DenkmalAssets)banner.src=bannerUrl;
    banner.alt=(kim?'Kim':'Marcel')+' · '+(kim?'Die Treffsichere':'Der Beschützer');
    $('menuHeroCaption').textContent=kim?'Kim · Die Treffsichere':'Marcel · Der Beschützer';
    $('menuHeroName').textContent=kim?'KIM · DIE TREFFSICHERE':'MARCEL · DER BESCHÜTZER';
    savePreference('character',selectedCharacter);
  }
  // Sandbox tools are available only in a paused, explicitly opted-in run.
  // Never apply them to portal runs or the separate campaign pilot.
  function createDeveloperLoot(){
    // Deliberately never pass browser storage: isolated in-memory collection.
    const data=new Map();
    return globalThis.DenkmalLoot.create({storage:{
      getItem:key=>data.get(key)??null,
      setItem:(key,value)=>data.set(key,String(value))
    },getHero:()=>game.hero.character});
  }
  function claimDeveloperDrop(enemy,boss){
    if(!game?.developerRun||!game.developerDrops||!game.developerLoot||!['campaign','endless'].includes(game.mode))return;
    const context={mapId:game.level,wave:game.wave,runId:game.runId,spawnId:enemy.spawnId};
    const reward=boss?game.developerLoot.claimBoss({...context,bossType:enemy.type}):game.developerLoot.claimEnemy({...context,enemyType:enemy.type});
    if(reward.state==='granted'&&reward.item){
      showToast('DEV · '+reward.item.name+' · '+globalThis.DenkmalLoot.rarities[reward.item.rarity].label+' · TESTBEUTE');
      fx.sfx?.(boss?'bossLoot':'lootItem');
    }
  }
  function developerToolsAvailable(){
    return state==='paused'&&!!game?.developerRun&&['campaign','endless'].includes(game.mode);
  }
  function developerWaveRange(){
    const definition=campaign.levels[game.level],chapterPlan=game.mode==='campaign'?campaign20?.chapter(game.level):null;
    const first=chapterPlan?.firstWave??definition.firstWave;
    const last=chapterPlan?.lastWave??definition.lastWave??(game.level===1?5:8);
    return {first,last,count:last-first+1};
  }
  function syncDeveloperPanel(){
    const panel=$('developerPanel');
    if(!panel)return;
    const available=developerToolsAvailable();
    panel.hidden=!available;
    if(!available){panel.open=false;return;}
    const range=developerWaveRange(),jump=$('developerWave');
    jump.min=1;jump.max=range.count;
    jump.value=String(clamp(game.wave-range.first+1,1,range.count));
    jump.disabled=game.mode!=='campaign';
    $('developerJumpBtn').disabled=jump.disabled;
    $('developerBossBtn').disabled=countAlive()>=40;
    const drops=$('developerDropsBtn');
    drops.textContent='ITEMDROPS: '+(game.developerDrops?'AN':'AUS');
    drops.setAttribute('aria-pressed',String(game.developerDrops));
    const items=game.developerLoot?.view()?.all||[];
    const testItems=items.filter(item=>item.id.startsWith('enemy-')||item.id.startsWith('boss-'));
    $('developerLootStatus').textContent='Testbeute: '+testItems.length+' · '+(testItems.length?testItems.slice(-6).map(item=>item.name+' ('+globalThis.DenkmalLoot.rarities[item.rarity].label+')').join(' · '):'Noch keine Gegenstände');
    $('developerRunStatus').textContent='Level '+game.level+' · Welle '+campaignWaveLabel(game.wave)+' · '+countAlive()+' aktive Gegner · '+game.essence+' Essenz';
  }
  function developerAction(action,value){
    if(!developerToolsAvailable())return false;
    switch(action){
      case 'essence':game.essence=Math.min(999999,game.essence+500);break;
      case 'heal':game.hero.hp=game.hero.maxHp;game.monument.hp=game.monument.maxHp;break;
      case 'soul':game.hero.soul=100;break;
      case 'drops':
        game.developerDrops=!game.developerDrops;
        if(game.developerDrops&&!game.developerLoot)game.developerLoot=createDeveloperLoot();
        break;
      case 'boss':{
        if(countAlive()>=40)return false;
        const before=game.waveSpawned;
        spawnEnemy(game.level===3?'uprooted':'boss');
        if(game.waveSpawned===before)return false;
        game.developerBossesThisWave++;
        game.waveTotal++;break;
      }
      case 'jump':{
        const {first,count}=developerWaveRange(),local=Number(value);
        if(game.mode!=='campaign'||!Number.isInteger(local)||local<1||local>count)return false;
        game.wave=first+local-1;
        game.enemies.length=0;game.bullets.length=0;game.loot.length=0;
        game.deathFx.length=0;game.particles.length=0;game.damageTexts.length=0;
        game.waveSpawned=0;game.developerBossesThisWave=0;game.waveKilled=0;game.waveTotal=waveSize(game.wave);
        game.spawnTimer=1.2;game.intermission=5;break;
      }
      default:return false;
    }
    syncDeveloperPanel();updateUI();return true;
  }
  function developerLabel(){
    const button=$('menuDeveloperBtn');
    if(!button)return;
    button.textContent=`DEVELOPER-MODUS: ${developerMode?'AN':'AUS'}`;
    button.setAttribute('aria-pressed',String(developerMode));
    $('menuDeveloperInfo').textContent=developerMode?'Alle dreizehn Levels und Endloskarten testweise frei · Tempo 1× / 2× / 3× · Testwerkzeuge im Pausenmenü · Optionale Itemdrops nur als flüchtige Testbeute · Keine regulären Fortschritte oder Endlosrekorde.':'Aus · Normale Freischaltungen und reguläres 1× / 2×-Tempo.';
  }
  function toggleDeveloperMode(){
    if(state!=='start')return false;
    developerMode=!developerMode;
    try{storage?.setItem(developerStorageKey,developerMode?'enabled':'disabled');}catch{}
    developerLabel();menuStatus();
    const overlay=$('menuDeveloperToast');
    if(overlay){
      overlay.hidden=!developerMode;
      clearTimeout(developerToastTimer);
      if(developerMode)developerToastTimer=setTimeout(()=>{overlay.hidden=true;},1600);
    }
    if(developerMode)tone(960,.13,.05);
    return true;
  }
  for(const [panel,id] of Object.entries(menuEntries))$(id).onclick=()=>showMenuPanel(panel);
  ui.start.addEventListener('td2:open-chronicle',()=>showMenuPanel('chronicle'));
  $('menuBackBtn').onclick=()=>showMenuPanel(menuPanel==='arcade'||menuPanel==='chronicle'?'campaign':'home');
  $('chooseMarcel').onclick=()=>chooseCharacter('marcel');$('chooseKim').onclick=()=>chooseCharacter('kim');
  chooseCharacter(selectedCharacter);showMenuPanel('home',false);
  $('menuDeveloperBtn').onclick=toggleDeveloperMode;developerLabel();
  for(const [id,action] of [['developerEssenceBtn','essence'],['developerHealBtn','heal'],['developerSoulBtn','soul'],['developerBossBtn','boss'],['developerDropsBtn','drops']]){
    const button=$(id);if(button)button.onclick=()=>developerAction(action);
  }
  if($('developerJumpBtn'))$('developerJumpBtn').onclick=()=>developerAction('jump',$('developerWave').value);
  for(const [menu,hud] of [['menuSoundBtn','soundBtn'],['menuVolumeBtn','volumeBtn'],['menuGraphicsBtn','graphicsBtn'],['menuZoomBtn','zoomBtn'],['menuTelemetryBtn','telemetryBtn']])$(menu).onclick=()=>$(hud).onclick();
  $('tutorialNext').onclick=nextIntroTutorial;$('tutorialSkip').onclick=finishIntroTutorial;
  $('volumeBtn').onclick=cycleVolume;$('soundBtn').onclick=()=>{audioOn=!audioOn;fx.mute(!audioOn);mixer?.mute(!audioOn);if(!audioOn)saga.stopVoice();soundLabel();savePreference('sound',audioOn);if(audioOn)fx.sfx?.('uiToggle');};$('graphicsBtn').onclick=cycleGraphics;$('zoomBtn').onclick=cycleZoom;$('telemetryBtn').onclick=toggleTelemetry;$('fullscreenBtn').onclick=toggleFullscreen;$('menuFullscreenBtn').onclick=toggleFullscreen;soundLabel();volumeLabel();graphicsLabel();zoomLabel();telemetryLabel();updateFullscreenButtons();
  $('pauseSoundBtn').onclick=$('soundBtn').onclick;
  document.querySelectorAll('input[data-audio-bus]').forEach(input=>{
    input.addEventListener('input',()=>{
      mixer?.setVolume(input.dataset.audioBus,input.valueAsNumber/100);
      globalThis.TD2_AUDIO_VOLUME=voiceVolume();saga.syncVoiceVolume?.();volumeLabel();
    });
  });
  syncAudioScene();
  saga.init({getCharacter:()=>selectedCharacter,waveLabel:campaignWaveLabel,openInventory,getGame:()=>game,getState:()=>state,setState:s=>{state=s;last=performance.now();},focusModal,focusGame,clearInput,updateUI,soundOn:()=>audioOn,hurtEnemy,spark,nearest,shoot});
  globalThis.DenkmalLevelIntro?.init({getState:()=>state,setState:s=>{state=s;last=performance.now();},focusModal,focusGame,clearInput,updateUI,showToast,soundOn:()=>audioOn});
  $('storyContinue').addEventListener('click',()=>{if(!tutorialSeen()&&game?.level===1){tutorialPending=true;requestAnimationFrame(()=>{if(state==='playing'&&game?.level===1)showIntroTutorial();else tutorialPending=false;});}},true);
  globalThis.DenkmalTestHooks={manualBuildPhase,startAutoWalk,getAutoWalk:()=>autoWalk,towerTooltipText,startPortalRun,enterPortal,launchWave,getPortalRun:()=>portalRun,portalHit,projectileSynergy,wavePlan,applyWavePlan,enemyTypeForSpawn,wavePreview,placementError,resetGame:reset,getGame:()=>game,getView:()=>({camera:{...camera},zoom,viewDepth,width:W,height:H}),towerTarget,startGame,spawnEnemy,endWave,update,getState:()=>state,frameReadings:()=>frameReport?.lines()||[],simulationStepsPerFrame,toggleSpeed,getSpeedMultiplier:()=>speedMultiplier,toggleDeveloperMode,getDeveloperMode:()=>developerMode,developerAction,developerToolsAvailable,interceptPoint,projectileSpeed,shootBoomerang,moveBoomerang,closeHudMenu,hudMenuIsPaused,setHudMenuPaused,pauseGame,resumeGame,enterPauseBuild,buildActionsAllowed,getPauseBuildMode:()=>pauseBuildMode,upgradeTower,buildTowerAt,openTouchTowerContext,towerPanelHeading,selectPerk,getPerks,advanceWave,showToast,dismissToast,hideToast,getToastState:()=>({active:toastActive?.text||null,queued:toastQueue.map(item=>item.text)}),renderScaleFloor,churchBlocks,qualityTier:()=>qualityTier,medFX,advanceQualityMonitor,setGraphicsPreference,graphicsPreference:()=>graphicsMode};
  resize();reset();menuStatus();
  if(pixelpunkDemo){
    document.title='Denkmal TD2 · PixelPunk Demo';
    const start=$('menuCampaignBtn');
    start.removeAttribute('aria-controls');
    start.querySelector('strong').textContent='PixelPunk-Demo starten';
    start.querySelector('small').textContent='3 Schauplätze · je 4 Wellen';
    start.onclick=()=>{demoStage=0;startGame(demoLevels[0]);};
    $('menuOptionsBtn').querySelector('small').textContent='Ton und Grafik';
    for(const node of document.querySelectorAll('#menuDeveloperBtn,#menuDeveloperInfo,.menu-save-details,.v095-bottom-nav,#menuCompactStatus'))node.style.setProperty('display','none','important');
  }
  if(globalThis.TD2Journey)document.addEventListener('DOMContentLoaded',()=>{
    journey=globalThis.TD2Journey({
      screen:ui.start, campaignState, readRestoration, readEndlessRecord, startGame, chooseCharacter,
      active:()=>state==='start',
      developer:()=>developerMode,
      getSettings:()=>({character:selectedCharacter,sound:audioOn,graphics:graphicsMode,zoom:zoomMode,
        telemetry:telemetryOn,volume:mixer?.settings().master??volume}),
      cancelLoad(){levelLoadRequest++;globalThis.TD2PrepareMap?.cancel?.();},
      memories:()=>saga.memories(selectedCharacter),
      gear:()=>lootModel.view(selectedCharacter),
      getEssence:()=>lootModel.profile.essence,
      upgradePreview:id=>lootModel.upgradePreview(id),
      storageWarning:()=>lootModel.status,
      manage(tab,id,saveLabels){
        if(state!=='start')return;
        const saves=tab==='saves';
        $('inventoryScreen').classList.add(saves?'journey-saves':'journey-gear');
        openInventory();
        if(saves){
          $('inventoryTitle').textContent=saveLabels.title;
          $('journeySaveHint').textContent=saveLabels.hint;
          $('journeySaveHint').hidden=false;
        }else lootUI?.inspect(tab,id);
      }
    });
  },{once:true});
  focusModal(ui.start);requestAnimationFrame(loop);
})();
