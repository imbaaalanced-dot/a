/* The map and list share game.js's real buttons. Combat IDs never determine display order. */
(() => {
  'use strict';
  if (globalThis.TD2Journey) return;
  const byId = id => document.getElementById(id);
  const campaign = byId('campaignMenu'), screen = byId('startScreen');
  const list = campaign?.querySelector('.map-card-list');
  const gallery = globalThis.TD2LevelGallery, route = globalThis.DenkmalLevels?.route;
  if (!screen || !list || campaign.dataset.cityCampaign !== 'true' || !gallery || !route) return;

  const levels = route.map(id => gallery.levelMeta.find(entry => entry.id === id));
  const buttons = new Map(route.map(id => [id,byId('level'+id+'Btn')]));
  if (levels.some(level => !level) || [...buttons.values()].some(button => !button)) return;
  const cities = [
    ['schwerte','Schwerte',84,52], ['herdecke','Herdecke',56,67],
    ['dortmund','Dortmund',78,22], ['witten','Witten',31,22],
    ['wetter','Wetter',23,77], ['hattingen','Hattingen',17,50], ['hagen','Hagen',66,89],
    ['bochum','Bochum',52,10], ['essen','Essen',38,28],
    ['muelheim','Mülheim',12,28], ['oberhausen','Oberhausen',17,10], ['hemer','Hemer',82,84]
  ];
  const create = (tag, cls, content) => {
    const node = document.createElement(tag);
    node.className = cls;
    if (content) node.textContent = content;
    if (tag === 'button') node.type = 'button';
    return node;
  };
  function picture(cls,level){
    const img=create('img',cls);
    img.alt=''; img.decoding='async'; img.loading='lazy';
    img.addEventListener('error',()=>{img.hidden=true;});
    img.src=gallery.imageUrl(level.image);
    return img;
  }
  const header=create('div','city-header');
  const heading=create('div','city-heading');
  const count=create('small','city-progress');
  heading.append(create('span','city-kicker','DENKMAL TD2 · KAMPAGNE'),create('h3','city-map-title','Deine Reise'),count);
  const overview=create('button','city-overview','Alle Schauplätze');
  const endless=byId('menuArcadeBtn');
  endless.textContent='∞ Endlos';
  endless.setAttribute('aria-label','Endlosmodus öffnen');
  header.append(heading,overview,endless);
  const mapSection=create('section','city-map-section');
  const map=create('div','city-map');
  map.setAttribute('role','group');
  map.setAttribute('aria-label','Städte im Ruhrgebiet, schematische Karte');
  const terrain=create('div','city-map-terrain');
  terrain.setAttribute('aria-hidden','true');
  terrain.innerHTML=`<svg viewBox="0 0 360 440" preserveAspectRatio="none">
    <defs><path id="cityRiver" d="M-5 128 Q30 119 42 152 T85 179 C115 164 83 227 116 231 S136 254 109 290 S132 322 163 310 S218 325 234 293 S280 285 290 263 S340 277 369 231"/></defs>
    <use href="#cityRiver" class="river-bed"/>
    <use href="#cityRiver" class="river"/>
    <path class="trail" d="M302 219 C283 187 239 255 201 282 Q263 232 280 86 C230 101 195 177 201 282 Q182 179 112 201 C75 211 54 273 83 327"/>
  </svg>`;
  map.append(terrain,create('span','city-map-label','DAS RUHRGEBIET'),create('span','city-compass','✧'));
  const resume=create('button','city-resume');
  const cover=create('span','city-cover');
  const callout=create('span','city-callout');
  const eyebrow=create('small','city-eyebrow'), focusName=create('strong','city-focus');
  const action=create('span','city-action');
  callout.append(eyebrow,focusName);
  resume.append(cover,callout,action);
  const plannedSection=create('section','city-planned');
  plannedSection.append(create('h3','city-planned-title','Geplant'));
  const plannedNames=create('p','city-planned-names');
  plannedNames.textContent=cities.filter(([,name])=>!levels.some(level=>level.city===name)).map(([,name])=>name).join(' · ');
  plannedSection.append(plannedNames);
  mapSection.append(map,resume,plannedSection);
  const citySection=create('section','city-levels');
  const back=create('button','city-back','← Zur Karte');
  const title=create('h3','city-levels-title');
  title.id='cityLevelsTitle'; title.tabIndex=-1;
  citySection.setAttribute('aria-labelledby',title.id);
  const empty=create('p','city-empty','Hier ist noch kein Denkmal spielbar.');
  citySection.append(back,title,empty);
  list.before(header,mapSection,citySection);
  byId('startBtn').hidden=byId('level2Btn').hidden=true;

  let origin=null, target=null;
  const pins=cities.filter(([,name])=>levels.some(level=>level.city===name)).map(([key,name,x,y])=>{
    const local=levels.filter(level=>level.city===name);
    const pin=create('button','city-pin city-pin-'+key);
    pin.style.left=x+'%'; pin.style.top=y+'%';
    const emblem=create('span','city-emblem');
    const badge=create('span','city-badge');
    if(local.length){
      // The photo covers this label once decoded. Keep the marker legible offline.
      emblem.textContent=name.slice(0,2).toUpperCase();
      emblem.append(picture('city-mini',local[0]),badge);
    }
    pin.append(emblem,create('span','city-pin-name',name));
    pin.addEventListener('click',()=>open(name,local,pin));
    map.append(pin);
    return {pin,name,local,badge};
  });
  const cards=levels.map((level,index)=>{
    const button=buttons.get(level.id);
    // Keep the original label and status available to the menu controller.
    const copy=create('span','city-card-copy');
    const step=create('small','city-step');
    const status=create('span','city-card-state');
    copy.append(step,create('strong','city-place',level.name),status);
    const arrow=create('span','city-arrow','›');
    arrow.setAttribute('aria-hidden','true');
    button.append(picture('city-photo',level),copy,arrow);
    list.append(button);
    return {level,button,step,status,index};
  });
  const state=level=>buttons.get(level.id).dataset.campaignProgress;
  const complete=level=>state(level)==='complete';
  const playable=level=>!buttons.get(level.id).disabled;
  const waves=level=>{
    const chapter=globalThis.DenkmalCampaign20?.chapter(level.id)||globalThis.DenkmalLevels.levels[level.id];
    return chapter.lastWave-chapter.firstWave+1;
  };
  function refresh(){
    const cleared=levels.filter(complete).length;
    count.textContent=cleared+' / '+levels.length+' verteidigt';
    const next=levels.find(level=>state(level)==='open'&&playable(level));
    target=next||levels.find(playable);
    resume.hidden=!target;
    if(target){
      const first=next===levels[0];
      eyebrow.textContent=(first?'Auftakt':next?'Weiter':'Erneut spielen')+' · '+target.city;
      focusName.textContent=target.name;
      action.textContent=next?'Starten ›':'Spielen ›';
      if(cover.dataset.level!==String(target.id)){
        cover.dataset.level=String(target.id);
        cover.replaceChildren(picture('city-feature',target));
      }
    }
    for(const {pin,name,local,badge} of pins){
      const done=local.filter(complete).length;
      const available=local.some(playable);
      const current=local.includes(next);
      pin.dataset.state=current?'current':done===local.length?'complete':available?'open':'locked';
      badge.textContent=current?'▶︎':!available?'':done===local.length?'✓':done+'/'+local.length;
      const status=(current?'nächstes Ziel':available?'spielbar':'gesperrt')+', '+done+' von '+local.length+' verteidigt';
      pin.setAttribute('aria-label',name+', '+status);
    }
    for(const {level,button,step,status,index} of cards){
      const locked=button.disabled;
      const temporary=!locked&&state(level)==='locked';
      const previous=levels[index-1];
      button.dataset.state=locked?'locked':complete(level)?'complete':level===next?'current':'open';
      step.textContent=(index+1)+' · '+level.city+' · '+waves(level)+' Wellen';
      status.textContent=locked&&previous?'Nach '+previous.name:temporary?'Testlauf':complete(level)?'✓ Erneut spielen':'Starten';
      button.setAttribute('aria-label',level.name+', '+step.textContent+', '+(locked?'Gesperrt. ':'')+status.textContent);
    }
  }
  resume.addEventListener('click',()=>{if(target&&playable(target))buttons.get(target.id).click();});
  function open(name,local,source){
    origin=source;
    campaign.dataset.view='levels';
    header.hidden=mapSection.hidden=true;
    citySection.hidden=false; title.textContent=name;
    empty.hidden=local.length>0;
    list.hidden=!local.length;
    for(const {button,level} of cards)button.hidden=!local.includes(level);
    title.focus({preventScroll:true});
    screen.scrollTop=0;
  }
  function close(restore=true){
    const source=origin;
    origin=null;
    campaign.dataset.view='map';
    header.hidden=mapSection.hidden=false;
    list.hidden=citySection.hidden=true;
    for(const {button} of cards)button.hidden=true;
    if(source&&restore){screen.scrollTop=0;source.focus({preventScroll:true});}
  }
  overview.addEventListener('click',()=>open('Alle Level',levels,overview));
  back.addEventListener('click',()=>close());
  function dismiss(event){
    if(!origin||screen.classList.contains('hidden')||screen.dataset.menuPanel!=='campaign')return;
    if(event.type==='keydown'&&!['Escape','BrowserBack','GoBack'].includes(event.key))return;
    event.preventDefault();event.stopImmediatePropagation();close();
  }
  byId('menuBackBtn')?.addEventListener('click',dismiss,true);
  document.addEventListener('keydown',dismiss,true);
  byId('menuCampaignBtn')?.addEventListener('click',()=>close(false));
  new MutationObserver(()=>{
    if(screen.dataset.menuPanel!=='campaign'||screen.classList.contains('hidden'))close(false);
  }).observe(screen,{attributes:true,attributeFilter:['data-menu-panel','class']});
  const observer=new MutationObserver(refresh);
  for(const {button} of cards)observer.observe(button,{attributes:true,attributeFilter:['disabled','data-campaign-progress']});
  campaign.dataset.atlas='ready';
  close(false);refresh();
})();
