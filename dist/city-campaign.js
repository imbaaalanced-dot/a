/* City navigation is presentation only. The original level buttons own all progress. */
(() => {
  'use strict';
  const campaign = document.getElementById('campaignMenu');
  const screen = document.getElementById('startScreen');
  const list = campaign?.querySelector('.map-card-list');
  if (!campaign || !screen || !list || campaign.dataset.cityCampaign !== 'true') return;

  const regions = [
    {id:'oberhausen', name:'Oberhausen', levels:[]},
    {id:'essen', name:'Essen', levels:[]},
    {id:'dortmund', name:'Dortmund', levels:[5,7]},
    {id:'muelheim', name:'Mülheim', levels:[]},
    {id:'bochum', name:'Bochum', levels:[]},
    {id:'witten', name:'Witten', levels:[8]},
    {id:'herdecke', name:'Herdecke', levels:[3,4,6]},
    {id:'hagen', name:'Hagen', levels:[]},
    {id:'wetter', name:'Wetter', levels:[9]}
  ];
  const prologue = {id:'prolog', name:'Prolog', levels:[1,2]};
  const buttons = new Map(Array.from({length:9}, (_,i) => {
    const n=i+1;
    return [n, document.getElementById(n===1 ? 'startBtn' : `level${n}Btn`)];
  }));
  if ([...buttons.values()].some(button => !button)) return;

  const create = (tag, cls, content) => {
    const node=document.createElement(tag);
    if (cls) node.className=cls;
    if (content) node.textContent=content;
    return node;
  };
  const mapSection=create('section','city-map-section');
  mapSection.setAttribute('aria-label','Kampagnenkarte Ruhrgebiet');
  const heading=create('h3','city-map-title','Entdecke das Ruhrgebiet');
  const note=create('p','city-map-note','Neun Stadtkampagnen · West nach Ost · schematische Karte');
  const map=create('div','city-map');
  const terrain=create('div','city-map-terrain');
  terrain.setAttribute('aria-hidden','true');
  map.append(terrain);
  map.setAttribute('role','group');
  map.setAttribute('aria-label','Schematische Ruhrgebietskarte mit neun auswählbaren Städten');
  let selected=null, origin=null;
  for(const region of regions){
    const pin=create('button',`city-pin city-pin-${region.id}`);
    pin.type='button';
    pin.dataset.city=region.id;
    pin.append(create('span','city-pin-symbol','◆'),create('span','city-pin-name',region.name),
      create('small','city-pin-status',region.levels.length ? `${region.levels.length} Level` : 'In Planung'));
    pin.setAttribute('aria-label',`${region.name}: ${region.levels.length ? `${region.levels.length} Level` : 'in Planung'}`);
    pin.addEventListener('click',()=>open(region,pin));
    map.append(pin);
  }
  const intro=create('button','city-prologue','Prolog · Einleitung & Labyrinth  ›');
  intro.type='button';
  intro.addEventListener('click',()=>open(prologue,intro));
  mapSection.append(heading,note,map,intro);

  const citySection=create('section','city-levels');
  citySection.hidden=true;
  citySection.setAttribute('aria-labelledby','cityLevelsTitle');
  const back=create('button','city-back','‹ Zur Ruhrgebietskarte');
  back.type='button';
  const title=create('h3','city-levels-title');
  title.id='cityLevelsTitle';
  title.tabIndex=-1;
  const description=create('p','city-levels-description');
  const empty=create('p','city-empty','Für diese Stadt sind noch keine Level im Spiel.');
  citySection.append(back,title,description,empty);
  list.before(mapSection,citySection);

  function open(region,source){
    selected=region; origin=source;
    mapSection.hidden=true;
    citySection.hidden=false;
    title.textContent=region.name;
    description.textContent=region.id==='prolog' ? 'Lerne die Grundlagen und bereite dich auf deine Reise vor.' : region.id==='dortmund' ? 'Hohensyburg · dazu Westhofen (Schwerte) als regionales Gastlevel.' : 'Wähle ein Denkmal für deine Wacht.';
    empty.hidden=region.levels.length>0;
    list.hidden=region.levels.length===0;
    list.setAttribute('aria-label',`Levelauswahl ${region.name}`);
    for (const [id,button] of buttons) button.hidden=!region.levels.includes(id);
    title.focus();
  }
  function close(restoreFocus=true){
    if(!selected)return;
    selected=null;
    citySection.hidden=true;
    mapSection.hidden=false;
    list.hidden=true;
    for (const button of buttons.values()) button.hidden=true;
    if(restoreFocus)origin?.focus();
    origin=null;
  }
  back.addEventListener('click',()=>close());
  // The main back button and Escape first return from a city to the map.
  document.getElementById('menuBackBtn')?.addEventListener('click',event=>{
    if(selected && !screen.classList.contains('hidden') && screen.dataset.menuPanel==='campaign'){
      event.preventDefault();event.stopImmediatePropagation();close();
    }
  },true);
  document.addEventListener('keydown',event=>{
    if(selected && !screen.classList.contains('hidden') && screen.dataset.menuPanel==='campaign' && ['Escape','BrowserBack','GoBack'].includes(event.key)){
      event.preventDefault();event.stopImmediatePropagation();close();
    }
  },true);
  new MutationObserver(()=>{
    if(screen.dataset.menuPanel!=='campaign')close(false);
  }).observe(screen,{attributes:true,attributeFilter:['data-menu-panel']});
  list.hidden=true;
  for(const button of buttons.values())button.hidden=true;
})();
