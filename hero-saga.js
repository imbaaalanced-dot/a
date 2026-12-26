/* Single-player hero equipment, dialogue and animation. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const equipment = {
    weapon: [
      {id:'ember', name:'Abendrot', label:'Runenstab', wave:1, desc:'Verdichtete Seelengeschosse. +25 % Angriffsschaden.', detail:'Der Denkmalstab bündelt das Licht der bewahrten Erinnerungen.', color:'#ffb36c'},
      {id:'echo', name:'Nachhall', label:'Echo-Stab', wave:4, desc:'30 % kürzere Angriffspausen. Zwei zusätzliche Seelenechos beim Ruf.', detail:'Jeder Schuss antwortet einer Stimme, die du zurückgeholt hast.', color:'#9af8ed'}
    ],
    armor: [
      {id:'oath', name:'Steinwacht', label:'Schutzrune', wave:1, desc:'25 % weniger erlittener Schaden.', detail:'Eine Rune schützt Marcel, ohne seine Bewegungsfreiheit einzuschränken.', color:'#e3c489'},
      {id:'ash', name:'Aschenläufer', label:'Bewegungsrune', wave:3, desc:'+20 % Lauftempo. Ausweichen lädt 30 % schneller nach.', detail:'Die Bewegungsrune macht Marcel schneller und beweglicher.', color:'#d87663'}
    ],
    relic: [
      {id:'lantern', name:'Erinnerungslicht', label:'Seelenlicht', wave:1, desc:'Der Seelenruf heilt dich um 25 LP.', detail:'Eine Flamme, die selbst unter der Asche noch deinen Namen kennt.', color:'#8cf0dc'},
      {id:'bell', name:'Die letzte Glocke', label:'Namenreliquie', wave:8, desc:'+40 % Seelenruf-Schaden. Jeder besiegte Feind lädt 1 Punkt zusätzlich.', detail:'Sie läutet erst, wenn der letzte vergessene Name gesprochen wurde.', color:'#f4c671'}
    ]
  };
  const lines = {
    intro:'Ich bin Marcel, der Denkmalschützer. Wir halten die Wacht.',
    chapter2:'Die Gegner werden stärker. Unsere Türme auch.',
    chapter3:'Sie drängen durch das Labyrinth. Wir halten sie am Weg auf.',
    ultimate:'Kein Name geht verloren!',lowhp:'Ich halte noch durch.',
    ending:'Das Denkmal steht. Die Erinnerung bleibt.',
    // B-Pass: Chronik-Stimme der Portalreise (Abschnittsthemen + Portalwächter).
    // Noch ohne Aufnahmen -> TTS-Fallback, bis Clips nachgereicht werden.
    portal1:'Erster Abschnitt der Portalreise. Wir gehen hindurch, wo die Steine sprechen.',
    portal2:'Das Labyrinth. Jeder unserer Schritte bleibt hier erhalten.',
    portal3:'Die Kirchende. Hier endet die Reise – oder beginnt sie von vorn.',
    portalBoss:'Der Wächter des Portals greift an!',
    record:'Ein neuer Rekord für das Denkmal.',
    bossnear:'Er kommt. Stell dich ihm.',
    portalsecure:'Ein Abschnitt mehr, der Erinnerung bewahrt.'
  };
  const story = [
    {wave:1,id:'intro',kicker:'KAPITEL I · DEINE ERSTE WACHT',title:'Vier Tore. Eine Wacht.',text:'Verteidige das Denkmal mit deinem Runenstab und Türmen entlang der Wege. Dein Held greift von selbst an. Zwischen zwei Wellen hast du Zeit, neue Türme zu bauen.',objective:'Nach Welle 20 wird das Labyrinth freigeschaltet. Auf dem Handy steuerst du deinen Helden mit dem Joystick und baust Türme über die Aktionsleiste.',reward:'Beute bleibt erhalten · Ausrüstung im Hauptmenü wechseln · Rucksack mit I öffnen'},
    {wave:4,id:'chapter2',kicker:'WELLE 4 · DIE TORE ERWACHEN',title:'Das nächste Siegel.',text:'Sammle Beute für deinen nächsten Durchlauf. Bogentürme sind stark gegen einzelne Gegner, Kanonen gegen Gruppen. Verstärke deine Türme, bevor der Belagerer kommt.',objective:'Bereite dich auf den ersten Kapitelboss in Welle 10 vor.',reward:'WELLE 4 · NACHHALL FÜR DEN NÄCHSTEN DURCHLAUF'},
    {wave:8,id:'chapter3',kicker:'WELLE 8 · DER WEG ZUM LABYRINTH',title:'Halte die Stellung.',text:'Die Gegner folgen festen Wegen zum Denkmal. Deine Türme greifen zuerst Gegner an, die dem Denkmal schon nahe sind.',objective:'Nutze die markierten Bauplätze und kombiniere Bogentürme mit Kanonen.',reward:'NACH WELLE 8 · DIE LETZTE GLOCKE FÜR DEN NÄCHSTEN DURCHLAUF'},
    {wave:20,id:'ending',kicker:'WELLE 20 · DIE LETZTE WACHT',title:'Jetzt entscheidet sich alles.',text:'Der Boss greift zum letzten Mal an. Setze alle Türme ein, um dein Denkmal zu schützen.',objective:'Besiege den Kapitelboss und überstehe die 20. Welle.',reward:'DIE NAMEN SIND FREI'}
  ];
  // A single on-demand movement atlas. The V5b 768x1024 sheets need only
  // 3 MiB each decoded, versus about 6.75 MiB for the earlier 1152x1536 art.
  const walkPaths={
    marcel:globalThis.TD2CanonicalHeroArt?.marcel?.walk||'assets/hero/v101/marcel-walk-v5b.webp?v=v101-wand-04cf1e2',
    kim:globalThis.TD2CanonicalHeroArt?.kim?.walk||'assets/hero/kim-walk-v5b.webp?v=v5b-alpha-20261112'
  };
  const portraitFor=actor=>globalThis.TD2CanonicalHeroArt?.[actor]?.portrait||
    (actor==='kim'?'assets/menu/v5-avatars/kim-marksman-v6.webp?v=portrait-v6-clean-20261117':'assets/menu/v5-avatars/marcel-guardian-v7.webp?v=portrait-v7-wand-20261122');
  const isKim=()=> (api.getGame?.()?.hero?.character||api.getCharacter?.())==='kim';
  const lineFor=(id,kim=isKim())=>kim&&id==='intro'?'Ich bin Kim, die Treffsichere. Wir halten die Wacht.':lines[id];
  const storyFor=(entry,kim)=>kim&&entry.id==='intro'
    ? 'Verteidige das Denkmal mit deinem Bogen und Türmen entlang der Wege. Kim schießt von selbst. Zwischen zwei Wellen hast du Zeit, neue Türme zu bauen.'
    : entry.text;
  let activeWalkActor=null,activeWalkImage=null,walkRetryAt=0;
  function walkAtlas(actor){
    if(!walkPaths[actor])return null;
    if(activeWalkActor!==actor){
      activeWalkActor=actor;activeWalkImage=null;walkRetryAt=0;
      if(!globalThis.TD2PrepareMap)globalThis.TD2DirectionalActions?.preloadHeroSide?.(actor);
    }
    // An interrupted download must not leave the hero stuck as an ellipse for
    // the rest of the run. Retry only after a cooldown, never once per frame.
    if(!activeWalkImage&&Date.now()>=walkRetryAt){
      const image=new Image();image.decoding='async';
      image.onerror=()=>{
        if(activeWalkImage===image){activeWalkImage=null;walkRetryAt=Date.now()+5000;}
      };
      activeWalkImage=image;image.src=walkPaths[actor];
    }
    return activeWalkImage;
  }
  const walkRows={down:0,up:1,left:2,right:3};
  let api, currentAudio=null, voiceEnabled=true, captionTimer=0, voiceGeneration=0, currentStory=null, returnState='playing', currentVoice={id:null,priority:0};
  let selectedTab='equipment', lowHpSpoken=false, storySeen=new Set(), animationTime=0;
  let pulse=null, cast=null, echoes=[], trail=[], attackTime=0, walkTime=0;
  const getHero = () => api.getGame().hero;
  const ready = img => img && img.complete && img.naturalWidth > 0;
  const item = (h, slot) => equipment[slot].find(i=>i.id===h.equipment[slot])||{name:'Unbelegt',color:'#83cfff'};

  /* 2026-11-22: intro/chapter2/ending/lowhp lines were reworded; their recorded
     clips would no longer match the text, so they use the TTS fallback until new
     clips exist. chapter3 and ultimate are unchanged and keep their recordings. */
  const VOICE_CLIPS={intro:'',chapter2:'',chapter3:'heroes/voice/chapter3.mp3',ending:'',ultimate:'heroes/voice/ultimate.mp3',lowhp:'',portal1:'',portal2:'',portal3:'',portalBoss:''};
  const VOICE_PRIORITY={intro:3,chapter2:3,chapter3:3,ending:3,ultimate:2,lowhp:1,record:2,bossnear:2,portalsecure:2,portal1:3,portal2:3,portal3:3,portalBoss:3};
  // Chronik-Pacing: Meilenstein-Stimmen hoechstens alle 30 s, nie in Story-Situationen.
  const CHRONIK_IDS={record:1,bossnear:1,portalsecure:1},CHRONIK_COOLDOWN_MS=30000;
  let lastChronikAt=0,lastChronikId=null;

  function reset(h,loadout) {
    stopVoice();
    h.loadout=loadout||[];h.gear=globalThis.DenkmalLoot.totals(h.loadout);const p=h.gear.powers;
    h.equipment={weapon:p.echo?'echo':p.ember?'ember':'none',armor:p.ash?'ash':p.oath?'oath':'none',relic:p.bell?'bell':p.lantern?'lantern':'none'};h.maxHp+=h.gear.health;h.hp=h.maxHp;
    h.soul=100;h.moving=false;h.faceX=0;h.faceY=1;h.direction='down';h.attackDirection=null;h.hitFlash=0;
    lowHpSpoken=false;storySeen=new Set();pulse=null;cast=null;echoes=[];trail=[];attackTime=0;walkTime=0;animationTime=0;lastChronikAt=0;lastChronikId=null;
    $('storyScreen').classList.add('hidden');$('characterScreen').classList.add('hidden');
    $('subtitle').classList.add('hidden');$('sagaComplete').classList.add('hidden');
  }
  function stats(h) {
    return {damage:(h.damage+(h.gear?.damage||0))*(h.equipment.weapon==='ember'?1.25:1), rate:h.fireRate*(h.equipment.weapon==='echo'?.7:1)/(1+(h.gear?.haste||0)), speed:h.speed*(h.equipment.armor==='ash'?1.2:1)*(1+(h.gear?.speed||0)), armor:(h.equipment.armor==='oath'?.75:1)*(1-(h.gear?.defense||0)), dodge:h.equipment.armor==='ash'?.7:1};
  }
  function stopVoice() {
    voiceGeneration++;
    globalThis.DenkmalAudio?.stopSpeech();
    if(currentAudio){currentAudio.pause();currentAudio=null;}
    currentVoice={id:null,priority:0};
    if(globalThis.speechSynthesis)globalThis.speechSynthesis.cancel();
    clearTimeout(captionTimer);
    $('subtitle').classList.add('hidden');
  }
  function voiceLabel() {
    $('voiceBtn').textContent=`STIMME: ${voiceEnabled?'AN':'AUS'}`;
    $('voiceBtn').setAttribute('aria-pressed',String(voiceEnabled));
  }
  function syncVoiceVolume(){
    if(currentAudio)currentAudio.volume=globalThis.TD2_AUDIO_VOLUME??1;
    if(globalThis.TD2_AUDIO_VOLUME===0)stopVoice();
  }
  function speakTts(text) {
    if(!globalThis.speechSynthesis||!globalThis.SpeechSynthesisUtterance){currentVoice={id:null,priority:0};return;}
    const english=globalThis.TD2_LANGUAGE==='en';
    const utterance=new SpeechSynthesisUtterance(english?globalThis.TD2_TRANSLATE(text):text);utterance.lang=english?'en-GB':'de-DE';utterance.volume=globalThis.TD2_AUDIO_VOLUME??1;utterance.rate=.92;utterance.pitch=isKim()?1.04:.85;
    const mixer=globalThis.DenkmalAudio;
    utterance.voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith(english?'en':'de')&&(!mixer||v.localService))||null;
    if(mixer&&!utterance.voice){currentVoice={id:null,priority:0};return;}
    mixer?.setSpeech(true);
    const generation=voiceGeneration;
    utterance.onend=utterance.onerror=()=>{if(generation===voiceGeneration){currentVoice={id:null,priority:0};mixer?.setSpeech(false);}};
    speechSynthesis.speak(utterance);
  }
  function say(id, inStory=false) {
    if(!lines[id])return;
    if(!inStory&&CHRONIK_IDS[id]){if(Date.now()-lastChronikAt<CHRONIK_COOLDOWN_MS)return;lastChronikAt=Date.now();lastChronikId=id;}
    if(!inStory&&currentVoice.id&&currentVoice.priority>(VOICE_PRIORITY[id]||0))return;
    stopVoice();
    const text=lineFor(id),speaker=$('subtitle').querySelector?.('b');
    if(speaker)speaker.textContent=isKim()?'KIM':'MARCEL';
    if(!inStory){$('subtitleText').textContent=text;$('subtitle').classList.remove('hidden');captionTimer=setTimeout(()=>$('subtitle').classList.add('hidden'),Math.max(4500,text.length*62));}
    if(!voiceEnabled||!api.soundOn()||globalThis.TD2_AUDIO_VOLUME===0)return;
    currentVoice={id,priority:VOICE_PRIORITY[id]||0};
    const generation=voiceGeneration;
    const tts=()=>{if(generation===voiceGeneration){globalThis.DenkmalAudio?.setSpeech(false);speakTts(text);}};
    if(isKim()||globalThis.TD2_LANGUAGE==='en'||typeof Audio!=='function')return tts();
    try{
      const clipSrc=VOICE_CLIPS[id];
      if(!clipSrc){tts();return;}
      if(globalThis.DenkmalAudio?.speak(clipSrc,tts,()=>{if(generation===voiceGeneration)currentVoice={id:null,priority:0};}))return;
      const clip=new Audio('assets/audio/'+clipSrc);
      let handled=false;
      clip.volume=globalThis.TD2_AUDIO_VOLUME??1;clip.onended=()=>{if(currentAudio===clip){currentAudio=null;currentVoice={id:null,priority:0};globalThis.DenkmalAudio?.setSpeech(false);}};
      globalThis.DenkmalAudio?.setSpeech(true);
      clip.onerror=()=>{if(!handled){handled=true;tts();}};
      const playing=clip.play();
      if(playing&&playing.catch)playing.catch(()=>{if(!handled){handled=true;tts();}});
      currentAudio=clip;
    }catch{tts();}
  }

  function chapter(wave) {
    const entry=story.find(s=>s.wave===wave);
    if(!entry||storySeen.has(entry.id))return false;
    const kim=(api.getCharacter?.()||api.getGame?.()?.hero?.character)==='kim';
    const portrait=$('storyPortrait');
    if(portrait){portrait.src=portraitFor(kim?'kim':'marcel');portrait.alt=kim?'Kim die Treffsichere':'Marcel der Beschützer';}
    stopVoice();storySeen.add(entry.id);currentStory=entry;
    api.setState('story');api.clearInput();
    $('storyKicker').textContent=entry.kicker;$('storyTitle').textContent=entry.title;
    $('storyBody').textContent=storyFor(entry,kim);$('storyQuote').textContent=`„${lineFor(entry.id)}“`;
    $('storyObjective').textContent=entry.objective;$('storyReward').textContent=entry.reward;
    $('storyContinue').textContent=entry.id==='ending'?'ENDLOSE WACHT BEGINNEN':'WEITER ZUR WACHT';
    $('storyScreen').classList.remove('hidden');api.focusModal($('storyScreen'));say(entry.id,true);return true;
  }
  function continueStory() {
    if(api.getState()!=='story')return;
    stopVoice();$('storyScreen').classList.add('hidden');api.setState('playing');api.focusGame();
    if(currentStory?.id==='ending')$('sagaComplete').classList.remove('hidden');
    currentStory=null;api.updateUI();
  }
  function renderCharacter() {
    const h=getHero(), g=api.getGame(), s=stats(h);
    const kim=(api.getCharacter?.()||h.character)==='kim';
    $('characterTitle').textContent=kim?'KIM':'MARCEL';
    const portrait=$('characterPortrait');
    portrait.src=portraitFor(kim?'kim':'marcel');
    portrait.alt=kim?'Kim die Treffsichere':'Marcel der Beschützer';
    $('characterStats').textContent=`${Math.round(s.damage)} Schaden · ${(1/s.rate).toFixed(1)} Angriffe/s · ${Math.round(s.speed)} Tempo`;
    $('characterLevel').textContent=`WELLE ${api.waveLabel?.(g.wave)??g.wave} · ${storySeen.has('ending')?(kim?'HÜTERIN DER ERINNERUNG':'HÜTER DER ERINNERUNG'):(kim?'DIE TREFFSICHERE':'DER BESCHÜTZER')}`;
    $('equippedNames').textContent=Object.keys(equipment).map(slot=>item(h,slot).name).join(' · ');
    const display=$('characterPreview');display.dataset.armor=h.equipment.armor;display.dataset.weapon=h.equipment.weapon;
    display.dataset.relic=h.equipment.relic;
    $('equipmentPanel').classList.toggle('hidden',selectedTab!=='equipment');$('journalPanel').classList.toggle('hidden',selectedTab!=='journal');
    $('equipmentTab').setAttribute('aria-selected',String(selectedTab==='equipment'));$('journalTab').setAttribute('aria-selected',String(selectedTab==='journal'));
    const grid=$('gearGrid');grid.innerHTML='';
    const profile=document.createElement('p');profile.className='hero-combat-overview';
    profile.textContent=`Lebenspunkte: ${Math.ceil(h.hp)} / ${h.maxHp} · Schaden: ${Math.round(s.damage)} · Tempo: ${Math.round(s.speed)} · Angriffe/s: ${(1/s.rate).toFixed(1)}. Deine Beute und angelegte Ausrüstung verwaltest du ausschließlich im BEUTE-Menü des Hauptmenüs.`;
    grid.appendChild(profile);
    const journal=$('journalEntries');journal.innerHTML='';
    for(const entry of story){const block=document.createElement('article');const known=storySeen.has(entry.id);block.className='journal-entry';block.innerHTML=`<small>${known?entry.kicker:`ERINNERUNG · AB WELLE ${entry.wave}`}</small><h3>${known?entry.title:'Noch unter Asche verborgen'}</h3><p>${known?storyFor(entry,kim):'Setze deine Wacht fort, um diese Erinnerung zu finden.'}</p>`;journal.appendChild(block);}
  }
  function equip(){return false;} // Legacy wardrobe is read-only; management lives in the main-menu inventory.
  function openCharacter() {
    if(!['start','playing','paused'].includes(api.getState()))return;
    returnState=api.getState();api.setState('character');api.clearInput();stopVoice();
    $('startScreen').classList.add('hidden');$('pauseScreen').classList.add('hidden');renderCharacter();
    $('characterScreen').classList.remove('hidden');api.focusModal($('characterScreen'));api.updateUI();
  }
  function closeCharacter() {
    if(api.getState()!=='character')return;
    $('characterScreen').classList.add('hidden');api.setState(returnState);
    if(returnState==='paused'){$('pauseScreen').classList.remove('hidden');api.focusModal($('pauseScreen'));}
    else if(returnState==='start'){$('startScreen').classList.remove('hidden');api.focusModal($('startScreen'));}
    else api.focusGame();api.updateUI();
  }
  function onKill(enemy) { const h=getHero();h.soul=clamp(h.soul+(enemy.type==='boss'?25:8)+(h.equipment.relic==='bell'?1:0),0,100); }
  function onAttack(target) {
    attackTime=.24;
    const h=api?.getGame?.()?.hero;if(!h)return;
    h.attackDirection=directionFromFace({x:target?.x-h.x,y:target?.y-h.y},h.direction||'down');
  }
  // Wind up only when there is a target. Never postpone the simulation's shot.
  function prepareShot(target){
    const h=getHero();
    if(!target||h.fireCd>.14){
      if(attackTime>.24){attackTime=0;h.attackDirection=null;}
      return;
    }
    if(reduced||attackTime>0&&attackTime<=.24)return;
    h.attackDirection=directionFromFace({x:target.x-h.x,y:target.y-h.y},h.direction);
    attackTime=.24+h.fireCd;
  }
  // These offsets are measured in upright sprite pixels at the release pose.
  const tips={
    marcel:{left:[-40,-52],right:[30,-60],up:[19,-73],down:[-4,-28]},
    kim:{left:[-22,-53],right:[30,-53],up:[-13,-51],down:[16,-34]}
  };
  // Artwork only. Keep the segment tested by the simulation and its save data intact.
  const shots=new WeakMap();
  function trackShot(b,h,target,duration){
    const dir=directionFromFace({x:target.x-h.x,y:target.y-h.y},h.direction);
    const tip=tips[h.character]?.[dir];
    if(!tip)return;
    const depth=globalThis.Style2Phase6?.depth||1;
    shots.set(b,{tip,duration,life:b.life,dx:tip[0],dy:tip[1]/depth,view:{...b}});
  }
  function shotTip(b){return shots.get(b)?.tip;}
  function projectileView(b){
    const shot=shots.get(b);
    if(!shot||!(shot.duration>0))return b;
    const left=1-(shot.life-b.life)/shot.duration;
    if(left<=0)return b;
    const v=shot.view;
    v.x=b.x+shot.dx*left;v.y=b.y+shot.dy*left;
    v.vx=b.vx-shot.dx/shot.duration;v.vy=b.vy-shot.dy/shot.duration;
    v.life=b.life;
    return v;
  }
  function advanceFall(dt){
    // The combat clock stops at defeat, only the last pose may finish.
    animationTime+=Math.max(0,dt);
  }
  function damage(amount) {
    const h=getHero();h.hp-=amount*stats(h).armor;h.hitFlash=.16;
    if(h.hp>0&&h.hp/h.maxHp<.3&&!lowHpSpoken){lowHpSpoken=true;say('lowhp');}
  }
  function unleash() {
    const h=getHero();if(api.getState()!=='playing'||h.soul<100)return false;
    let abilitySound='ability';
    h.soul=0;h.invuln=Math.max(h.invuln,1.1);const power=h.equipment.relic==='bell'?1.4:1;
    if(h.equipment.relic==='lantern')h.hp=Math.min(h.maxHp,h.hp+25);
    if((api.getCharacter?.()||h.character)==='marcel'){
      // Marcel fires a directed blue staff spell instead of a melee-range shockwave.
      // Lock the target at cast time; damage and impact appear when the bolt arrives.
      const target=api.nearest(h,520),fx=h.faceX??0,fy=h.faceY??1;
      const length=Math.hypot(fx,fy)||1;
      onAttack(target);
      const tip=tips.marcel[h.attackDirection];
      cast={sx:h.x+tip[0],sy:h.y+tip[1],
        tx:target?.x??h.x+fx/length*340,ty:target?.y??h.y+fy/length*340,
        life:.28,max:.28,radius:150,damage:(70+h.damage*2)*power};
    }else{
      // Kim retains her existing close-range Seelenruf until her own skill review.
      pulse={x:h.x,y:h.y,life:.8,max:.8,radius:270,color:'#ffdb87'};
      for(const enemy of api.getGame().enemies){if(!enemy.dead&&distance(h,enemy)<270){api.hurtEnemy(enemy,(70+h.damage*2)*power);abilitySound='burst';}}
    }
    const count=h.equipment.weapon==='echo'?5:3;
    echoes=Array.from({length:count},(_,i)=>({angle:i*Math.PI*2/count,life:5,fire:.3+i*.14}));
    say('ultimate');api.spark(h.x,h.y,'#96ffdf',32);globalThis.DenkmalCombatFX?.heroSfx?.(h.character,abilitySound);api.updateUI();return true;
  }
  function directionFromFace(face,fallback='down') {
    const x=face?.x||0,y=face?.y||0;
    if(Math.abs(x)<.12&&Math.abs(y)<.12)return fallback;
    if(Math.abs(y)>=Math.abs(x))return y<0?'up':'down';
    return x<0?'left':'right';
  }
  function update(dt,moving,face,displaced=moving) {
    const h=getHero();animationTime+=dt;h.moving=moving&&displaced;
    if(Math.abs(face.x)>.12||Math.abs(face.y)>.12){
      const len=Math.hypot(face.x,face.y)||1;
      h.faceX=face.x/len;h.faceY=face.y/len;
      // A small dead band keeps stick noise near a diagonal from flipping sheets.
      const along=h.direction==='left'?-h.faceX:h.direction==='right'?h.faceX:h.direction==='up'?-h.faceY:h.faceY;
      if(along<.65)h.direction=directionFromFace(face,h.direction||'down');
    }
    if (h.moving) {
      const step = Math.floor(walkTime * 3);
      walkTime += dt;
      if (displaced && h.dodge <= 0 && Math.floor(walkTime * 3) !== step)
        globalThis.DenkmalCombatFX?.heroSfx?.(h.character, 'step');
    } else walkTime = 0;
    attackTime=Math.max(0,attackTime-dt);if(attackTime<=0)h.attackDirection=null;h.hitFlash=Math.max(0,h.hitFlash-dt);
    if(h.hp/h.maxHp>.6)lowHpSpoken=false;
    if(h.dodge>0&&!reduced&&displaced&&(!trail.length||trail[trail.length-1].life<.115)){
      trail.push({x:h.x,y:h.y,life:.16,direction:h.direction||'down',step:walkTime});
    }
    for(const t of trail)t.life-=dt;
    while(trail.length&&trail[0].life<=0)trail.shift();
    if(pulse){pulse.life-=dt;if(pulse.life<=0)pulse=null;}
    if(cast){
      cast.life-=dt;
      if(cast.life<=0){
        const impact=cast;cast=null;
        pulse={x:impact.tx,y:impact.ty,life:.7,max:.7,radius:impact.radius,color:'#64ddff'};
        for(const enemy of api.getGame().enemies){
          if(!enemy.dead&&distance({x:impact.tx,y:impact.ty},enemy)<impact.radius)
            api.hurtEnemy(enemy,impact.damage);
        }
        api.spark(impact.tx,impact.ty,'#64ddff',12);
        globalThis.DenkmalCombatFX?.heroSfx?.(h.character, 'burst');
      }
    }
    for(const echo of echoes){
      echo.life-=dt;if(!reduced)echo.angle+=dt*1.7;echo.fire-=dt;
      const from={x:h.x+Math.cos(echo.angle)*70,y:h.y+Math.sin(echo.angle)*42};
      const enemy=api.nearest(from,300);
      if(enemy&&echo.fire<=0){api.shoot(from,enemy,14,520,'#94ffe1');echo.fire=.65;}
    }if(echoes.length&&echoes[0].life<=0)echoes.length=0;
  }
  function drawSprite(ctx,x,y,direction='down',opacity=1,size=86,actor='marcel') {
    const walk=walkAtlas(actor);
    if(ready(walk)&&walk.naturalWidth%3===0&&walk.naturalHeight%4===0&&walk.naturalWidth>=384&&walk.naturalHeight>=512){
      const width=walk.naturalWidth/3,height=walk.naturalHeight/4;
      const frame=walkTime>0&&!reduced?Math.floor(walkTime*9)%3:1;
      ctx.save();
      try{
        ctx.translate(x,y);ctx.globalAlpha=opacity;
        if(actor==='kim'&&direction==='left'&&globalThis.TD2DirectionalActions?.kimStride?.(ctx,reduced?0:walkTime,size*.88))return true;
        ctx.drawImage(walk,frame*width,(walkRows[direction]??0)*height,width,height,-size/2,12-size,size,size);
        return true;
      }catch{
        // A decoded-but-undrawable atlas must not corrupt the Canvas stack.
        if(activeWalkImage===walk){activeWalkImage=null;walkRetryAt=Date.now()+5000;}
        return false;
      }finally{ctx.restore();}
    }
    // Keep the actor visually stable while the canonical walk sheet decodes.
    // The caller paints a neutral loading marker; no other hero art is loaded.
    return false;
  }
  function draw(ctx,h) {
    const moving=h.moving&&!reduced,direction=h.direction||'down';
    for(const t of trail)drawSprite(ctx,t.x,t.y,t.direction,t.life/.2*.28,86,h.character);
    ctx.save();ctx.translate(h.x,h.y);
    ctx.fillStyle='#0009';ctx.beginPath();ctx.ellipse(0,11,22,8,0,0,Math.PI*2);ctx.fill();
    const relicColor=h.equipment.relic==='bell'?'#f5c572':'#79dfff';
    ctx.strokeStyle=relicColor;ctx.globalAlpha=.4;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,12,27,11,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
    if(h.equipment.armor==='oath'){ctx.strokeStyle='#dfc79155';ctx.beginPath();ctx.arc(0,-20,34,-.8,.8);ctx.stroke();}
    const bob=reduced?0:moving?0:Math.sin(animationTime*2.4)*.35;
    ctx.translate(0,bob);if(!reduced&&h.dodge>0)ctx.rotate((h.faceX||0)*.14);
    ctx.shadowColor=relicColor;ctx.shadowBlur=globalThis.DenkmalMobileRender?0:(h.dodge>0?20:6);
    if(h.hitFlash>0)ctx.filter='brightness(1.8)';
    const action=(h.hp<=0||h.hitFlash>0||attackTime>0)&&globalThis.TD2DirectionalActions?.hero(ctx,h,attackTime,reduced,animationTime);
    if(!action&&!drawSprite(ctx,0,0,direction,1,90,h.character)){
      ctx.save();ctx.globalAlpha=.65;ctx.fillStyle=h.character==='kim'?'#91c4d5':'#d5b881';
      ctx.beginPath();ctx.ellipse(0,-29,9,17,0,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    ctx.filter='none';ctx.shadowBlur=0;
    if(attackTime>0&&h.hp>0){
      const dir=h.attackDirection||direction;
      const [x,y]=tips[h.character]?.[dir]||[0,-40];
      const draw=Math.max(0,Math.min(1,1-(attackTime-.24)/.14));
      ctx.save();
      ctx.globalAlpha=Math.min(1,attackTime/.18);
      ctx.translate(x,y);
      if(h.character==='kim'){
        // Draw the nock back during wind-up and let the string snap forward.
        const side=dir==='left'?-1:1;
        const pull=attackTime>.24?draw:Math.max(0,1-(.24-attackTime)*32);
        const span=dir==='up'||dir==='down'?10:20;
        ctx.strokeStyle='#ffedbd';ctx.lineWidth=1.2;
        ctx.beginPath();ctx.moveTo(-side*5,-span);ctx.lineTo(-side*(5+pull*14),0);
        ctx.lineTo(-side*5,span);ctx.stroke();
      }else{
        ctx.fillStyle='#78dbff';ctx.shadowColor='#258ef9';ctx.shadowBlur=globalThis.DenkmalMobileRender?0:10;
        ctx.beginPath();ctx.arc(0,0,2+draw*3,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#f0feff';ctx.beginPath();ctx.arc(0,0,2,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    }
    if(h.equipment.weapon==='echo'){ctx.fillStyle='#a4ffed';ctx.beginPath();ctx.arc((h.faceX||0)*25,-24+(h.faceY||0)*14,3,0,Math.PI*2);ctx.fill();}
    ctx.restore();
    for(const echo of echoes)drawSprite(ctx,h.x+Math.cos(echo.angle)*70,h.y+Math.sin(echo.angle)*42,direction,Math.min(.42,echo.life*.42),78,h.character);
    if(cast){
      const progress=clamp(1-cast.life/cast.max,0,1),x=cast.sx+(cast.tx-cast.sx)*progress,y=cast.sy+(cast.ty-cast.sy)*progress;
      const previous=Math.max(0,progress-.08),px=cast.sx+(cast.tx-cast.sx)*previous,py=cast.sy+(cast.ty-cast.sy)*previous;
      ctx.save();ctx.strokeStyle='#4dcfff';ctx.lineWidth=3;ctx.globalAlpha=.86;
      ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.stroke();
      ctx.fillStyle='#b8f7ff';ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    if(pulse){ctx.save();ctx.globalAlpha=pulse.life/pulse.max;ctx.strokeStyle=pulse.color||'#9affdf';ctx.lineWidth=4;ctx.beginPath();ctx.arc(pulse.x,pulse.y,reduced?pulse.radius:pulse.radius*(1-pulse.life/pulse.max),0,Math.PI*2);ctx.stroke();ctx.restore();}
  }
  function updateUI() {
    const h=getHero(),playing=api.getState()==='playing';
    $('soulFill').style.width=`${h.soul}%`;$('soulValue').textContent=`${Math.floor(h.soul)} / 100`;
    $('soulBtn').disabled=!playing||h.soul<100;$('soulBtn').classList.toggle('ready',playing&&h.soul>=100);
    $('soulText').textContent=h.soul>=100?'SEELENRUF':`SEELENRUF · ${Math.floor(h.soul)} %`;
    $('heroBtn').disabled=!['playing','paused','character'].includes(api.getState());
    $('heroGearLabel').textContent=`${item(h,'weapon').name} · ${item(h,'relic').name}`;
  }
  function init(callbacks) {
    api=callbacks;
    try{voiceEnabled=localStorage.getItem('denkmal-voice')==='on';}catch{}
    voiceLabel();
    $('heroBtn').onclick=openCharacter;
    const menuHero=$('menuHeroBtn');if(menuHero)menuHero.onclick=openCharacter;
    $('characterClose').onclick=closeCharacter;$('storyContinue').onclick=continueStory;
    $('storyReplay').onclick=()=>{if(currentStory)say(currentStory.id,true);};
    $('soulBtn').onclick=()=>{unleash();$('game').focus();};
    $('equipmentTab').onclick=()=>{selectedTab='equipment';renderCharacter();};
    $('journalTab').onclick=()=>{selectedTab='journal';renderCharacter();};
    $('voiceBtn').onclick=()=>{voiceEnabled=!voiceEnabled;stopVoice();voiceLabel();try{localStorage.setItem('denkmal-voice',voiceEnabled?'on':'off');}catch{}if(voiceEnabled&&currentStory)say(currentStory.id,true);};
  }
  // The journal belongs to the current run. Switching heroes in the menu
  // must neither reveal the other hero's journal nor change storySeen.
  function memories(actor) {
    const sameHero=api.getGame()?.hero?.character===actor;
    return story.filter(entry=>entry.id==='intro'||(sameHero&&storySeen.has(entry.id)))
      .map(entry=>lineFor(entry.id,actor==='kim'));
  }
  globalThis.HeroSaga={memories,walkAtlas,init,reset,stats,chapter,continueStory,openCharacter,closeCharacter,equip,update,draw,updateUI,onKill,onAttack,prepareShot,trackShot,shotTip,projectileView,advanceFall,damage,syncVoiceVolume,unleash,stopVoice,say,speak:say,lines};
})();
