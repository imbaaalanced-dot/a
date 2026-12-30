/* TD2 campaign gallery: presentation only; existing game.js owns unlocks and saves. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.TD2LevelGallery = api;
  if (typeof document !== 'undefined') api.mount(document);
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const prefix = 'assets/menu/level-gallery/';
  const levelMeta = [
    {id:1, city:'Denkmal TD2', name:'Einleitung', image:'level-01-einleitung.webp'},
    {id:2, city:'Denkmal TD2', name:'Labyrinth', image:'level-02-labyrinth.webp'},
    {id:3, city:'Herdecke', name:'Kirchende', image:'level-03-kirchende-v2.webp'},
    {id:4, city:'Herdecke', name:'Ender Dorfkirche', image:'level-04-ender-dorfkirche.webp'},
    {id:5, city:'Dortmund', name:'Hohensyburg', image:'level-05-hohensyburg.webp'},
    {id:6, city:'Herdecke', name:'Goethestraße', image:'level-06-goethestrasse.webp'},
    {id:7, city:'Schwerte', name:'Westhofen', image:'level-07-westhofen-v2.webp'},
    {id:8, city:'Witten', name:'Heven', image:'level-08-witten-heven.webp'},
    {id:9, city:'Wetter', name:'Harkortturm', image:'level-09-harkortturm-v3.webp'},
    {id:11, city:'Hattingen', name:'Burg Blankenstein', image:'level-11-blankenstein.webp'},
    {id:13, city:'Hemer', name:'Ehrenmal Deilinghofen', image:'level-13-deilinghofen.webp'},
    {id:14, city:'Hemer', name:'Ehrenmal Hemer-Westig', image:'level-14-hemer-westig.webp'}
  ];
  // Regional schematic, north up. Kirchende's two nearby landmarks are separated for touch targets.
  // Tutorial and labyrinth are fictional staging slots, not geographic sites.
  const worldMapPositions=Object.freeze({
    1:[23,86],2:[73,86],3:[35,42],4:[60,22],
    5:[73,63],6:[42,63],7:[85,38],8:[16,16],9:[14,30],11:[14,52],13:[70,82],14:[76,86]
  });
  const worldMapLandmarks=Object.freeze([[1,'memorial'],[2,'keep'],[3,'memorial'],[4,'church'],
    [5,'keep'],[6,'street'],[7,'bridge'],[8,'memorial'],[9,'keep'],[11,'keep'],[13,'memorial'],[14,'memorial']]);
  const svgNS='http://www.w3.org/2000/svg';
  function marker(doc,id,extra=''){
    const svg=doc.createElementNS(svgNS,'svg'),use=doc.createElementNS(svgNS,'use');
    svg.setAttribute('class','level-gallery-mark '+extra);
    svg.setAttribute('aria-hidden','true');
    use.setAttribute('href','assets/menu/level-gallery/region-markers.svg#'+id);
    svg.append(use);
    return svg;
  }
  function worldMapEnabled(search='') {
    return typeof URLSearchParams==='function'&&new URLSearchParams(search).get('td2WorldMap')!=='0';
  }
  function imageUrl(image) {
    return prefix+image+'?v=hemer-1';
  }
  function visibleLevel(id, unlocked) {
    const level = levelMeta.find(entry => entry.id === id);
    if (!level) return null;
    return unlocked ? {...level, locked:false} : {id:level.id, city:level.city, locked:true};
  }
  // Horizontal intent only: vertical scrolling must never turn a page.
  function swipePageDelta(start,end){
    if(!start||!end)return 0;
    const dx=end.x-start.x,dy=end.y-start.y;
    return Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5?(dx<0?1:-1):0;
  }
  function mount(doc) {
    // The city campaign owns the same original level buttons and replaces this view.
    if (doc.getElementById('campaignMenu')?.dataset.cityCampaign === 'true') return;
    const list=doc.querySelector('#campaignMenu .map-card-list');
    if(!list||list.dataset.galleryMounted)return;
    const buttons=levelMeta.map(({id})=>doc.getElementById(id===1?'startBtn':`level${id}Btn`));
    if(buttons.some(button=>!button))return;
    list.dataset.galleryMounted='true';
    let worldMap=worldMapEnabled(doc.defaultView?.location?.search||'');
    let page=0,swipeStart=null,selected=null,forwarding=false;
    const pages=Math.ceil(buttons.length/4),campaign=doc.getElementById('campaignMenu');
    const portrait=doc.getElementById('startScreen')?.classList.contains('td2-portrait-menu')===true;
    const portraitPositions={1:[23,82],2:[62,83],3:[77,63],4:[45,60],5:[20,45],6:[47,35],7:[77,27],8:[43,14],9:[24,30],11:[14,64],13:[70,80],14:[80,86]};
    const positions=portrait?portraitPositions:worldMapPositions;
    const cardOnMap=()=>portrait&&worldMap;
    list.classList.add('level-gallery');
    list.setAttribute('role','group');

    const views=doc.createElement('nav');views.className='campaign-view-switch';views.setAttribute('aria-label','Kampagnenansicht');
    const mapView=doc.createElement('button'),galleryView=doc.createElement('button');
    mapView.type=galleryView.type='button';mapView.textContent='Kampagnenkarte';galleryView.textContent='Levelgalerie';
    views.append(mapView,galleryView);list.before(views);
    if(portrait){
      const endless=doc.getElementById('menuArcadeBtn');
      if(endless){
        endless.textContent='Endlos';
        endless.setAttribute('aria-label','Freigeschaltete Karten endlos spielen');
        views.append(endless);
      }
    }
    const note=doc.createElement('p');note.className='world-map-note';list.before(note);
    const pager=doc.createElement('nav');pager.className='level-gallery-pages';pager.setAttribute('aria-label','Levelseiten');
    const previous=doc.createElement('button'),next=doc.createElement('button'),label=doc.createElement('span');
    previous.type=next.type='button';previous.textContent='‹';next.textContent='›';
    previous.setAttribute('aria-label','Vorherige Levelseite');next.setAttribute('aria-label','Nächste Levelseite');
    label.setAttribute('aria-live','polite');pager.append(previous,label,next);list.after(pager);

    const visuals=buttons.map((button,index)=>{
      for(const child of button.children)child.setAttribute('aria-hidden','true');
      const visual=doc.createElement('span');visual.className='level-gallery-visual';visual.setAttribute('aria-hidden','true');
      const title=doc.createElement('span');title.className='level-gallery-title';
      const city=doc.createElement('span');city.className='level-gallery-city';
      const status=doc.createElement('span');status.className='level-gallery-state';
      button.append(visual,title,city,status);button.dataset.galleryId=String(levelMeta[index].id);
      const [x,y]=positions[levelMeta[index].id];button.style.setProperty('--wm-x',x+'%');button.style.setProperty('--wm-y',y+'%');
      return {button,visual,title,city,status};
    });
    // Decorative route follows the same coordinates as the existing level buttons.
    const route=doc.createElementNS('http://www.w3.org/2000/svg','svg');
    route.setAttribute('class','campaign-route-layer');
    route.setAttribute('viewBox','0 0 100 100');
    route.setAttribute('preserveAspectRatio','none');
    route.setAttribute('aria-hidden','true');
    const path=doc.createElementNS(route.namespaceURI,'polyline');
    path.setAttribute('points',levelMeta.map(({id})=>positions[id].join(',')).join(' '));
    path.setAttribute('vector-effect','non-scaling-stroke');
    route.append(path);list.prepend(route);
    const detail=doc.createElement('section');detail.className='world-map-detail';detail.hidden=true;
    detail.id='campaignLevelDetail';detail.setAttribute('aria-label','Levelvorschau');
    const picture=doc.createElement('img'),artStatus=doc.createElement('p'),heading=doc.createElement('h3'),info=doc.createElement('p'),state=doc.createElement('p');
    picture.alt='';picture.decoding='async';
    artStatus.className='level-detail-art-status';artStatus.setAttribute('role','status');
    state.className='level-detail-state';
    const actions=doc.createElement('div');actions.className='world-map-detail-actions';
    const play=doc.createElement('button'),back=doc.createElement('button');
    play.type=back.type='button';play.textContent='Level starten';
    actions.append(back,play);detail.append(picture,artStatus,heading,info,state,actions);list.after(detail);
    const angleSwitch=doc.createElement('div');
    actions.before(angleSwitch);
    const angles=['links','rechts'];
    function showAngle(side){
      picture.alt='Kaiser-Wilhelm-Denkmal von '+side;
      picture.src='assets/hohensyburg/kaiser-wilhelm-'+side+'.webp'+(side==='links'?'?v=syburg-reiter-20261214':'');
      for(const button of angleSwitch.children){
        button.setAttribute('aria-pressed',String(button.dataset.side===side));
      }
    }
    for(const side of angles){
      const button=doc.createElement('button');
      button.type='button';
      button.dataset.side=side;
      button.textContent='Von '+side;
      button.addEventListener('click',()=>showAngle(side));
      angleSwitch.append(button);
    }
    picture.addEventListener('load',()=>{if(selected){picture.hidden=false;artStatus.hidden=true;}});
    picture.addEventListener('error',()=>{if(selected){picture.hidden=true;artStatus.hidden=false;artStatus.textContent='Vorschau nicht verfügbar · Das Level bleibt spielbar.';}});
    function updateView(){
      list.classList.toggle('world-map',worldMap);
      list.hidden=views.hidden=note.hidden=!!selected&&!worldMap;
      for(const button of buttons){
        button.setAttribute('aria-expanded',String(button===selected));button.setAttribute('aria-controls','campaignLevelDetail');
        if(cardOnMap())button.setAttribute('aria-current',button===selected?'true':'false');
        else button.removeAttribute('aria-current');
      }
      back.hidden=cardOnMap();
      play.textContent=cardOnMap()?'Spielen':'Level starten';
      pager.hidden=worldMap||!!selected;
      detail.hidden=!selected;
      mapView.setAttribute('aria-pressed',String(worldMap));galleryView.setAttribute('aria-pressed',String(!worldMap));
      list.setAttribute('aria-label',worldMap?'Regionale Kampagnenübersicht':'Levelgalerie');
      note.textContent=worldMap?'Ruhrtal und Ardey · Norden ↑ · schematisch, nicht maßstabsgetreu':'Vier Kapitel pro Seite · Mit Pfeilen oder seitlich wischen';
      back.textContent=worldMap?'Zur Karte':'Zur Levelgalerie';
    }
    const history=doc.defaultView?.history,historyKey='__td2LevelDetail';
    let historyEntry=null,historySerial=0;
    function armBack(){
      try{if(!history?.pushState)return;const current=history.state;historyEntry=++historySerial;
        history.pushState({...((current&&typeof current==='object')?current:{}),[historyKey]:historyEntry},'');
      }catch{historyEntry=null;}
    }
    function releaseBack(){
      const entry=historyEntry;historyEntry=null;
      try{if(entry!==null&&history?.state?.[historyKey]===entry)history.back();}catch{}
    }
    function close(restore=false,updateHistory=true){
      const previous=selected;selected=null;if(updateHistory)releaseBack();else historyEntry=null;picture.removeAttribute('src');play.disabled=true;updateView();
      if(restore&&previous&&!previous.disabled&&!previous.hidden)previous.focus();
    }
    function statusText(button){return button.querySelector('[data-map-status]')?.textContent?.trim()||'FREIGESCHALTET';}
    function show(button,automatic=false){
      const data=visibleLevel(Number(button.dataset.galleryId),!button.disabled);
      if(!data||data.locked)return;
      if(!selected&&!cardOnMap())armBack();selected=button;heading.textContent='Level '+data.id+' · '+data.name;
      const copy=button.querySelector('.map-copy');
      const description=copy?Array.from(copy.querySelectorAll(':scope > span')).map(n=>n.textContent).join(' · '):'';
      info.textContent=[data.city,description].filter(Boolean).join(' · ');
      state.textContent=statusText(button)==='ABGESCHLOSSEN'?'Abgeschlossen · Jederzeit erneut spielbar':statusText(button);
      picture.hidden=false;artStatus.hidden=false;artStatus.textContent='Levelvorschau wird geladen …';
      angleSwitch.hidden=data.id!==5;
      picture.style.objectFit=data.id===5?'contain':'';
      if(data.id===5)showAngle('links');
      else {picture.alt='';picture.src=imageUrl(data.image);}
      play.disabled=false;updateView();
      if(!automatic&&!cardOnMap()){play.focus();detail.scrollIntoView?.({block:'nearest'});}
    }
    list.addEventListener('click',event=>{
      if(forwarding)return;
      const button=event.target.closest?.('button[data-gallery-id]');
      if(!buttons.includes(button)||button.disabled)return;
      event.preventDefault();event.stopImmediatePropagation();show(button);
    },true);
    play.addEventListener('click',()=>{
      const button=selected;
      if(!button||button.disabled){close();return;}
      close();forwarding=true;
      try{button.click();}finally{forwarding=false;}
    });
    back.addEventListener('click',()=>close(true));
    function dismiss(event){
      if(cardOnMap()||!selected||(detail.getClientRects&&detail.getClientRects().length===0))return;
      if(event.type==='keydown'&&!['Escape','BrowserBack','GoBack'].includes(event.key))return;
      event.preventDefault();event.stopImmediatePropagation();close(true);
    }
    doc.defaultView?.addEventListener?.('popstate',()=>{if(selected&&historyEntry!==null&&history?.state?.[historyKey]!==historyEntry)close(true,false);});
    detail.addEventListener('keydown',dismiss);
    doc.addEventListener?.('keydown',dismiss,true);
    // First back closes level details, second back uses the original main-menu route.
    doc.getElementById('menuBackBtn')?.addEventListener('click',dismiss,true);
    function setView(value){worldMap=value;swipeStart=null;close();render();}
    mapView.addEventListener('click',()=>setView(true));galleryView.addEventListener('click',()=>setView(false));
    function render(){
      visuals.forEach(({button,visual,title,city,status},i)=>{
        const data=visibleLevel(levelMeta[i].id,!button.disabled),progress=statusText(button);
        const artCard=cardOnMap();
        button.hidden=!worldMap&&Math.floor(i/4)!==page;
        button.classList.toggle('gallery-locked',data.locked);button.classList.toggle('gallery-unlocked',!data.locked);
        button.dataset.chapterState=data.locked?'locked':progress==='ABGESCHLOSSEN'?'completed':'available';
        button.setAttribute('aria-label',data.locked?(artCard?levelMeta[i].name:data.city)+', gesperrt':`Level ${data.id}: ${data.name}, ${data.city}, ${progress.toLowerCase()}`);
        title.textContent=data.locked?(artCard?levelMeta[i].name:data.city):data.name;
        city.textContent=data.locked?'':data.city;city.hidden=data.locked;
        status.textContent=data.locked?'':progress;status.hidden=data.locked;
        const image=artCard?'chapter-'+data.id+'.webp':data.locked?null:data.image,modeKey=artCard?'portrait':worldMap?'map':'gallery';
        const visualKey=modeKey+':'+String(image);
        if(visual.dataset.image!==visualKey){
          visual.replaceChildren();
          const symbol=()=>{
            const icon=marker(doc,worldMap?worldMapLandmarks[i][1]:data.locked?'lock':'memorial');
            visual.replaceChildren(icon);
            if(worldMap&&data.locked)visual.append(marker(doc,'lock','level-gallery-lock-badge'));
          };
          if(image){const img=doc.createElement('img');img.alt='';img.loading='lazy';img.decoding='async';
            img.addEventListener('error',()=>{if(visual.dataset.image===visualKey)symbol();});img.src=artCard&&[9,11].includes(data.id)?imageUrl(levelMeta[i].image):artCard?'assets/menu/portrait-v095/'+image+'?v=menu-levels-accurate-20261226':imageUrl(image);visual.append(img);
            if(artCard&&data.locked)visual.append(marker(doc,'lock','level-gallery-lock-badge'));
          }else symbol();
          visual.dataset.image=visualKey;
        }
      });
      if(selected?.disabled)close();
      if(cardOnMap()&&!campaign?.hidden&&!selected){
        const first=buttons.find(button=>!button.disabled&&statusText(button)!=='ABGESCHLOSSEN')||buttons.find(button=>!button.disabled);
        if(first)show(first,true);
      }
      label.textContent=`${page+1} / ${pages}`;previous.disabled=page===0;next.disabled=page===pages-1;updateView();
    }
    function setPage(value){page=Math.max(0,Math.min(pages-1,value));render();}
    previous.addEventListener('click',()=>setPage(page-1));next.addEventListener('click',()=>setPage(page+1));
    list.addEventListener('touchstart',event=>{
      const touch=event.touches.length===1?event.touches[0]:null;
      swipeStart=!worldMap&&touch?{x:touch.clientX,y:touch.clientY}:null;
    },{passive:true});
    list.addEventListener('touchend',event=>{
      const touch=event.changedTouches[0];
      const delta=event.touches.length?0:swipePageDelta(swipeStart,touch?{x:touch.clientX,y:touch.clientY}:null);
      swipeStart=null;if(delta)setPage(page+delta);
    },{passive:true});
    list.addEventListener('touchcancel',()=>{swipeStart=null;},{passive:true});
    pager.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'){event.preventDefault();previous.click();}if(event.key==='ArrowRight'){event.preventDefault();next.click();}});
    if(campaign)new MutationObserver(()=>{if(campaign.hidden)close();else if(cardOnMap())render();}).observe(campaign,{attributes:true,attributeFilter:['hidden']});
    const observer=new MutationObserver(()=>{render();if(campaign?.hidden)close();});
    for(const button of buttons){observer.observe(button,{attributes:true,attributeFilter:['disabled']});const status=button.querySelector('[data-map-status]');if(status)observer.observe(status,{childList:true,characterData:true,subtree:true});}
    render();
  }
  return {levelMeta, visibleLevel, worldMapEnabled, worldMapPositions, worldMapLandmarks, imageUrl, swipePageDelta, mount};
});

