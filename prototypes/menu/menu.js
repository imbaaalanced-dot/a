const root = document.getElementById('menu');
const t = (de,en) => window.TD2_LANGUAGE === 'de' ? de : en;
const escapeText = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;');
const localize = value => escapeText(window.TD2_TRANSLATE?.(value) || value);
const heroName = () => preferences.character === 'kim' ? 'Kim' : 'Marcel';
const role = id => id === 'kim' ? t('Bogenschützin','Archer') : t('Runenmagier','Rune mage');
const tabs = () => ({
  journey:t('Reise','Journey'), atlas:'Atlas', heroes:t('Helden','Heroes'),
  armory:t('Rüstkammer','Armory'), options:t('Optionen','Options')
});
const stateText = state => ({
  complete:t('Abgeschlossen','Completed'), locked:t('Gesperrt','Locked'), open:t('Verfügbar','Available')
})[state];
const journeyTitle = () => t('Kapitelreise','Chapters');
const endlessTitle = () => t('Endlosmodus','Endless mode');
const watchTitle = () => t('Wacht beginnen','Begin the Watch');
const roman = ['I','II','III','IV','V','VI','VII'];
const chapterTitle = c => t('Kapitel ','Chapter ')+roman[c.index];
const waveText = c => c.waves+t(' Wellen',' waves');
const backLabel = () => t('Zurück','Back');
const art = {3:'kirchende',5:'syburg',6:'goethe',7:'west',8:'heven',9:'tower'};
const picture = (key,cls='') => `<img class="${cls}" data-img="${key}" alt="" decoding="sync">`;
const primary = (action,text,symbol='shield') =>
  `<button class="gold" data-action="${action}">${icon(symbol)}${text}</button>`;
const barButton = (action,symbol,text,extra='') =>
  `<button class="row" data-action="${action}">${icon(symbol)}<span>${text}</span>${extra}${icon('right')}</button>`;
const viewKey = 'td2Menu20';
let route = history.state?.[viewKey] || {page:'journey'};
if (preferences.volume === undefined) preferences.volume = 1;
let inventoryTab='gear';
let developer = localStorage.getItem('td2-developer-mode-v2')==='enabled';

function chapters() {
  const {open,complete} = campaignState();
  return campaign.route.map((id,index)=>{
    const data = DenkmalCampaign20.chapter(id) || campaign.levels[id];
    const meta = TD2LevelGallery.levelMeta.find(entry=>entry.id===id);
    return {...meta,index,name:id===8?'Witten-Heven':meta.name, open:open[id], complete:complete[id],
      status:complete[id]?'complete':open[id]?'open':'locked', restored:Math.max(0,readRestoration(id)),
      waves:data.lastWave-data.firstWave+1};
  });
}
function scene(c,cls='') {
  return `<div class="scene ${cls} place-${c.id}" data-fallback="${c.id}" aria-hidden="true">
    ${picture(art[c.id]|| (images[c.id]?c.id:"valley"),art[c.id]?'monument':'landscape')}
  </div>`;
}
function facts(c) {
  return `<div class="facts">${icon('pin')}${c.city}<i></i>${icon('waves')}${waveText(c)}</div>`;
}
function progress(list,link) {
  const count=list.filter(c=>c.complete).length;
  const inner=`<span>${link?journeyTitle():t("Verteidigt","Defended")} <b>${count} / ${list.length}</b></span>
    <div class="meter" aria-hidden="true">${list.map(c=>'<i class="'+c.status+'"></i>').join('')}</div>`;
  return link ? `<button class="progress" data-go="chapters">${inner}${icon('right')}</button>` :
    `<div class="progress">${inner}</div>`;
}
function heroSwitch() {
  const other=preferences.character==='kim'?'Marcel':'Kim';
  return `<button class="hero-switch" data-action="switch" aria-label="${t('Held wechseln','Switch hero')} · ${heroName()} → ${other}">
    <span class="portrait ${preferences.character}">${picture(preferences.character)}</span>
    <span><strong>${heroName()}</strong><small>${role(preferences.character)}</small></span>
    <span class="switch-label">${icon('switch')}${t('Wechseln','Switch')}</span></button>`;
}
function home(list,c) {
  return `<section class="home">
    <div class="vista">${scene(c)}
      <div class="caption">
        <div class="eyebrow ornament">${chapterTitle(c)}</div>
        <h1 class="${c.name.length>12?'long':''}">${c.name}</h1>${facts(c)}
      </div>
    </div>
    <div class="controls">
      ${progress(list,true)}
      ${heroSwitch()}
      ${primary('start-'+c.id,c.complete?t('Erneut verteidigen','Defend again'):watchTitle())}
      <div class="modes">
        <button data-go="endless">${icon('endless')}${endlessTitle()}</button>
        <button data-go="rush">${icon('rush')}${t('Denkmal-Ansturm','Monument Rush')}</button>
      </div>
    </div>
  </section>`;
}
function cards(list,historyText=false) {
  return `<div class="cards">${list.map(c=>`
    <button class="chapter ${c.status}" data-chapter="${c.id}">
      <div class="card-art">${scene(c)}
        <span class="badge">${icon(c.complete?'check':c.open?'journey':'lock')}${stateText(c.status)}</span>
        <div class="card-caption"><div class="eyebrow">${chapterTitle(c)}</div>
          <h2>${c.name}</h2>${facts(c)}${icon('right')}</div>
      </div>
      <div class="restored">${t('Restaurierung','Restoration')} <b>${c.restored} / 3</b></div>
      ${historyText?'<p>'+t(...places[c.id])+'</p>':''}
    </button>`).join('')}</div>`;
}
function details(list,c) {
  const previous=list[c.index-1];
  return `<section class="detail">
    <div class="vista">${scene(c)}<div class="caption"><div class="eyebrow ornament">${chapterTitle(c)}</div>
    <h1 class="${c.name.length>12?'long':''}">${c.name}</h1>${facts(c)}</div></div>
    <div class="stack">
    ${c.open ? heroSwitch()+primary('start-'+c.id,c.complete?t('Erneut verteidigen','Defend again'):watchTitle()):
      `<div class="notice">${icon('lock')}<div><strong>${stateText('locked')}</strong>
      <p>${t('Verteidige zuerst ','First defend ')}${previous.name}.</p></div></div>`}
    <article><h3>${t('Chronik','Chronicle')}</h3><p>${t(...places[c.id])}</p>
    <p>${t('Restaurierung','Restoration')} · ${c.restored} / 3</p></article></div>
  </section>`;
}
function run(c,mode) {
  const regular=mode==='watch';
  const label=regular?chapterTitle(c):mode==='survival'?endlessTitle():t('Entwicklerlauf','Developer run');
  return `<section class="detail">
    <div class="vista">${scene(c)}<div class="caption"><div class="eyebrow ornament">${label}</div><h1 class="long">${c.name}</h1></div></div>
    <div class="stack"><article>
      <h2>${heroName()} · ${regular?waveText(c):label}</h2>
      <p>${t('Menüvorschau · Hier beginnt im Spiel der Kampf. Dein Spielstand bleibt unverändert.',
      'Menu preview · Combat begins here in the game. Your save remains unchanged.')}</p>
    </article>
    ${regular?primary('victory-'+c.id,t('Sieg simulieren','Simulate victory'),'check'):''}
    ${barButton('home','journey',t('Zur Reise','Return to journey'))}
    </div></section>`;
}
function heroes() {
  const kim=preferences.character==='kim';
  return `<div class="heroes">
    <div class="hero-choices">${['marcel','kim'].map(id=>`
      <button data-hero="${id}" aria-pressed="${preferences.character===id}">
        ${picture(id)}<strong>${id==='kim'?'Kim':'Marcel'}</strong>
        <small>${role(id)}</small>${preferences.character===id?icon('check'):''}
      </button>`).join('')}</div>
    <div class="stack">
    <article><h3>${icon('shield')}${t('Kampfprofil','Combat profile')}</h3>
      <p>${kim?t('Kim schießt mit dem Bogen. Ihr Schutzruf trifft Gegner in ihrer Nähe.',
        'Kim fires a bow. Her protective call hits nearby enemies.'):
        t('Marcel kämpft mit dem Runenstab. Sein Seelenruf trifft ein entferntes Ziel und Gegner in dessen Nähe.',
        'Marcel wields a rune staff. His Soul Call hits a distant target and nearby enemies.')}</p></article>
    <article><h3>${icon('book')}${t('Erinnerungen','Memories')}</h3>
      <blockquote>“${kim?t('Ich bin Kim, die Treffsichere. Wir halten die Wacht.','I’m Kim, the Sharpshooter. We stand watch.'):
        t('Ich bin Marcel, der Denkmalschützer. Wir halten die Wacht.','I’m Marcel, the Monument Guardian. We stand watch.')}”</blockquote></article>
    </div></div>`;
}
function armory() {
  const {items,bag,overflow,all}=lootModel.view(preferences.character);
  const tabs={gear:t('Ausrüstung','Equipment'),bag:t('Rucksack','Backpack'),forge:t('Schmiede','Forge')};
  const slots=Object.keys(DenkmalLoot.slots);
  const labels=t(Object.values(DenkmalLoot.slots),['Weapon','Head','Armor','Gloves','Boots','Amulet','Ring I','Ring II']);
  const gear=inventoryTab==='gear', forge=inventoryTab==='forge';
  const list=gear?items:forge?all:[...bag,...overflow];
  return `<div class="armory"><div class="stack">
    ${heroSwitch()}
    <div class="segments">${Object.entries(tabs).map(([k,label])=>`
      <button data-kit="${k}" aria-pressed="${inventoryTab===k}">${label}</button>`).join('')}</div>
    <h3>${forge?lootModel.profile.essence+t(' Schmiedessenz',' forge essence'):
      gear?t("Angelegt","Equipped"):bag.length+' / '+DenkmalLoot.CAPACITY}</h3>
    ${!list.length?`<article><p>${t('Dein Rucksack ist leer. Sammle Beute während der Wacht.','Your backpack is empty. Collect loot during the watch.')}</p></article>`:''}
    ${list.map(item=>{
      const slot=slots.indexOf(item.slot);
      const upgrade=forge?lootModel.upgradePreview(item.id):null;
      const title=localize(item.name);
      const hint=forge?(upgrade.allowed?upgrade.cost+t(' Essenz',' essence'):localize(upgrade.reason)):labels[slot];
      return `<button class="item" data-item="${escapeText(item.id)}" ${forge&&!upgrade.allowed?'disabled':''}>
        <i style="background-position:${slot%4*100/3}% ${slot<4?0:100}%"></i>
        <span><strong>${title}</strong><small>${hint}</small></span>
        <b>${forge?'+'+item.upgradeRank:gear?t('Ablegen','Remove'):t('Anlegen','Equip')}</b></button>`;
    }).join('')}
  </div></div>`;
}

const settings = () => [
  ['sound','sound','Audio',[true,false],[t('An','On'),t('Aus','Off')]],
  ['volume','sound',t('Lautstärke','Volume'),[1,.7,.4],['100%','70%','40%']],
  ['graphics','screen',t('Grafik','Graphics'),['auto','low','high'],['Auto',t('Sparmodus','Low'),t('Hoch','High')]],
  ['zoom','camera',t('Kamera','Camera'),['wide','standard'],[t('Weit','Wide'),'Standard']],
  ['telemetry','fps','FPS',[true,false],[t('An','On'),t('Aus','Off')]]
];
function options() {
  return `<div class="stack options">
    ${settings().map(([key,symbol,label,values,labels])=>barButton('pref-'+key,symbol,label,
      '<b>'+labels[values.indexOf(preferences[key])]+'</b>')).join('')}
    ${barButton('language','globe',t('Sprache','Language'),'<b>'+t('Deutsch','English')+'</b>')}
    ${barButton('saves','save',t('Spielstand','Save data'))}
    ${barButton('developer','dev',t('Entwickleroptionen','Developer options'))}
    ${barButton('help','book',t('Anleitung','How to play'))}
    <a class="row" href="https://www.youtube.com/@denk-malnach" target="_blank" rel="noopener noreferrer">${icon('play')}YouTube ↗</a>
    <p>${t('Vorschau · Nur die Sprache wird dauerhaft gespeichert.','Preview · Only your language is saved permanently.')}</p>
  </div>`;
}
function secondary(page,list) {
  switch(page) {
    case 'endless': {
      const maps=list.filter(c=>c.complete);
      return `<div class="stack"><article><h3>${icon('endless')}${endlessTitle()}</h3>
        <p>${t('Verteidige ein Denkmal in der Kampagne, um es hier ohne Wellenlimit zu spielen.',
        'Defend a monument in the campaign to play it here with unlimited waves.')}</p></article>
        ${maps.map(c=>barButton('survival-'+c.id,'endless',c.name,'<b>'+t('Rekord ','Best ')+readEndlessRecord(c.id)+'</b>')).join('')}
        ${!maps.length?barButton('chapters','journey',journeyTitle()):''}</div>`;
    }
    case 'rush': return `<div class="rush stack"><article><h2>${t('Denkmal-Ansturm','Monument Rush')}</h2>
      <p>${t('Verteidige das Denkmal ohne Helden. Der Ansturm öffnet sich als eigenes Spiel.',
      'Defend the monument without a hero. Rush opens as a separate game.')}</p></article>
      <a class="gold" href="https://imbaaalanced-dot.github.io/a/ansturm/" target="_blank" rel="noopener noreferrer">${icon('rush')}${t('Ansturm starten','Start Rush')} ↗</a></div>`;
    case 'help': return `<div class="stack"><article><h3>${t('Deine erste Wacht','Your first watch')}</h3>
      <p>${t('Tippe auf einen Bauplatz und wähle einen Turm. Dein Held läuft dorthin. Starte die Welle, sobald du bereit bist.',
        'Tap a build pad and choose a tower. Your hero walks there. Start the wave when you are ready.')}</p>
      <p>${t('Bewege deinen Helden mit dem Joystick oder WASD. Er greift automatisch an. Löse den Seelenruf per Touch oder mit F aus.',
      'Move with the joystick or WASD. Your hero attacks automatically. Tap Soul Call or press F to activate it.')}</p></article></div>`;
    case 'saves': return `<div class="stack"><article><h3>${t('Spielstand','Save data')}</h3>
      <p>${t('Die Vorschau liest deinen lokalen Spielstand. Simulierte Siege und Ausrüstung gelten nur bis zum Neuladen.',
        'This preview reads your local save. Simulated victories and gear changes last until you reload.')}</p></article>
        ${progress(list,false)}
        ${barButton('reset','back',t('Vorschau zurücksetzen','Reset preview'))}</div>`;
    case 'developer': return `<div class="stack"><article>
      <p>${t('Testläufe geben keine Beute und schalten keine Kapitel frei.','Test runs grant no loot or chapter unlocks.')}</p></article>
      ${barButton('toggleDev','dev',t('Entwicklermodus','Developer mode'),'<b>'+(developer?t('An','On'):t('Aus','Off'))+'</b>')}
      ${developer?Object.keys(campaign.levels).map(id=>barButton('test-'+id,'dev',devStage(Number(id)).name)).join(''):''}</div>`;
  }
}
function devStage(id) {
  const meta=TD2LevelGallery.levelMeta.find(entry=>entry.id===id);
  const name=({1:t('Einleitung','Introduction'),2:t('Labyrinth','Maze'),11:t('Burg Blankenstein','Blankenstein Castle')})[id]||meta?.name;
  return {id,name};
}
function content() {
  const list=chapters(), current=list.find(c=>c.open&&!c.complete)||list.find(c=>c.open);
  const c=list.find(c=>c.id===route.id);
  const page=route.page;
  switch(page) {
    case 'journey': return home(list,current);
    case 'chapters': return progress(list,false)+cards(list);
    case 'city': return cards(list.filter(c=>c.city===route.city),true);
    case 'atlas': return atlas(list,current);
    case 'chapter': return details(list,c);
    case 'watch': case 'survival':
      if (c?.open && (page==='watch'||c.complete)) return run(c,page);
      return details(list,c);
    case 'test': return developer?run(devStage(route.id),page):secondary('developer',list);
    case 'heroes': return heroes();
    case 'armory': return armory();
    case 'options': return options();
    default: return secondary(page,list);
  }
}
function render(scroll=0) {
  if (!window.TD2_LANGUAGE) return;
  const {page,city,tab}=route;
  const active=tab || page, names=tabs();
  const title=({chapters:journeyTitle(),atlas:t('Ruhrgebiet-Atlas','Ruhr Atlas'),city,chapter:t('Denkmal','Monument'),
    watch:t('Wacht','Watch'),survival:endlessTitle(),endless:endlessTitle(),rush:t('Ansturm','Rush'),
    test:t('Testlauf','Test run'),developer:t('Entwickleroptionen','Developer options'),
    saves:t('Spielstand','Save data'),help:t('Anleitung','How to play')})[page] || names[page];
  const homePage=page==='journey';
  root.innerHTML=`
    <header>
      ${homePage?`<div class="brand menu-wordmark">${picture('lion')}<span>DENKMAL <b>TD2</b></span></div>`:
        `<button data-action="back" aria-label="${backLabel()}">${icon('back')}</button><h1>${title}</h1>`}
      ${homePage?`<button class="language" data-action="language" aria-label="${t('Switch to English','Zu Deutsch wechseln')}">
        ${flags[window.TD2_LANGUAGE]}${window.TD2_LANGUAGE.toUpperCase()}${icon('switch')}</button>`:'<div></div>'}
    </header>
    <main tabindex="-1">${content()}</main>
    <nav aria-label="${t('Hauptmenü','Main menu')}">${Object.entries(names).map(([id,label])=>
      `<button data-go="${id}" ${active===id?'aria-current="page"':''}>${icon(id)}${label}</button>`
    ).join('')}</nav>`;
  for (const img of root.querySelectorAll('img')) {
    img.onerror=()=>{
      const frame=img.closest('.scene');
      if(frame && images[frame.dataset.fallback]) {
        img.className='landscape';
        img.src=images[frame.dataset.fallback];
        delete frame.dataset.fallback;
      } else img.hidden=true;
    };
    img.src=images[img.dataset.img];
  }
  root.querySelector('main').scrollTop=scroll;
}
const currentScroll=()=>root.querySelector('main')?.scrollTop||0;
function saveHistory() {
  history.replaceState({[viewKey]:route,scroll:currentScroll()},'');
}
function go(page,params={}) {
  if (page==='journey' && route.page!=='journey') return homeRoute();
  if (route.page===page && page in tabs()) { root.querySelector('main').scrollTop=0; return; }
  saveHistory();
  route={page,tab:page in tabs()?page:route.tab||route.page,depth:(route.depth||0)+1,...params};
  history.pushState({[viewKey]:route},'');
  render();
  root.querySelector('main').focus({preventScroll:true});
}
function homeRoute() {
  if (route.depth) history.go(-route.depth);
  else render();
}
function back() { if (route.depth) history.back(); }
window.addEventListener('popstate',event=>{
  route=event.state?.[viewKey]||{page:'journey'};
  render(event.state?.scroll);
});
window.addEventListener('keydown',event=>{
  if (route.depth && ['Escape','GoBack','BrowserBack'].includes(event.key)) {
    event.preventDefault();
    back();
  }
});
root.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if (!button || button.disabled) return;
  const d=button.dataset;
  if (d.go) return go(d.go==="journey" && route.page==="journey" ? "chapters" : d.go);
  if (d.chapter) return go('chapter',{id:Number(d.chapter)});
  if (d.city) return go('city',{city:d.city});
  if (d.hero) savePreference('character',d.hero);
  if (d.kit) inventoryTab=d.kit;
  if (d.item) {
    const item=lootModel.find(d.item), hero=preferences.character;
    if (inventoryTab==='gear') {
      const slot=Object.keys(lootModel.view(hero).equipped).find(s=>lootModel.view(hero).equipped[s]===item.id);
      lootModel.unequip(slot,hero);
    } else if (inventoryTab==='bag') lootModel.equip(item.id,item.slot,hero);
    else lootModel.upgrade(item.id);
  }
  if (d.action) {
    const [action,value]=d.action.split('-'), id=Number(value);
    const c=chapters().find(c=>c.id===id);
    switch(action) {
      case 'back': return back();
      case 'home': return homeRoute();
      case 'language': saveHistory(); return changeLanguage();
      case 'switch': savePreference('character',preferences.character==='kim'?'marcel':'kim'); break;
      case 'start': if (c?.open) go('watch',{id}); return;
      case 'victory':
        if (route.page!=='watch'||route.id!==id||!c?.open) return;
        simulateVictory({level:id,mode:'campaign'});
        return homeRoute();
      case 'survival': if (c?.complete) go('survival',{id}); return;
      case 'test': if (developer&&campaign.levels[id]) go('test',{id}); return;
      case 'toggleDev':
        developer=!developer;
        localStorage.setItem('td2-developer-mode-v2',developer?'enabled':'disabled');
        break;
      case 'pref': {
        const values=settings().find(row=>row[0]===value)[3];
        savePreference(value, values[(values.indexOf(preferences[value])+1)%values.length]);
        break;
      }
      case 'reset': location.reload(); return;
      default: return go(action);
    }
  }
  const scroll=currentScroll();
  render(scroll);
  const key=Object.keys(d)[0];
  const updated=[...root.querySelectorAll('button')].find(el=>el.dataset[key]===d[key]);
  updated?.focus({preventScroll:true});
});
for (const key of ['valley','woods','field','terrain','forge','kit','3','5','6']) {
  root.style.setProperty('--'+key,'url('+images[key]+')');
}
document.getElementById("languageHeading")?.focus();
if (!history.state?.[viewKey]) saveHistory();
if (window.TD2_LANGUAGE) render(history.state?.scroll);
else document.getElementById('languageChoice').addEventListener('click',()=>{
  if (window.TD2_LANGUAGE) render();
});
