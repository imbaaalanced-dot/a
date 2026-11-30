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
    {id:3, city:'Herdecke', name:'Kirchende', image:'level-03-kirchende.webp'},
    {id:4, city:'Herdecke', name:'Ender Dorfkirche', image:'level-04-ender-dorfkirche.webp'},
    {id:5, city:'Dortmund', name:'Hohensyburg', image:'level-05-hohensyburg.webp'},
    {id:6, city:'Herdecke', name:'Goethestraße', image:'level-06-goethestrasse.webp'},
    {id:7, city:'Schwerte', name:'Westhofen', image:'level-07-westhofen.webp'},
    {id:8, city:'Witten', name:'Heven', image:'level-08-witten-heven.webp'}
  ];
  // Regional schematic, north up. Kirchende's two nearby landmarks are separated for touch targets.
  // Tutorial and labyrinth are fictional staging slots, not geographic sites.
  const worldMapPositions=Object.freeze({
    1:[23,86],2:[73,86],3:[40,38],4:[60,30],
    5:[73,63],6:[42,63],7:[85,38],8:[16,16]
  });
  function worldMapEnabled(search='') {
    return typeof URLSearchParams==='function'&&new URLSearchParams(search).get('td2WorldMap')==='1';
  }
  function imageUrl(image) {
    return prefix+image+'?v='+(image==='level-08-witten-heven.webp'?'heven-art-20261130':'menu-v4a2');
  }
  function visibleLevel(id, unlocked) {
    const level = levelMeta.find(entry => entry.id === id);
    if (!level) return null;
    return unlocked ? {...level, locked:false} : {id:level.id, city:level.city, locked:true};
  }
  function mount(doc) {
    const list = doc.querySelector('#campaignMenu .map-card-list');
    if (!list || list.dataset.galleryMounted) return;
    const buttons = levelMeta.map(({id}) => doc.getElementById(id === 1 ? 'startBtn' : `level${id}Btn`));
    if (buttons.some(button => !button)) return;
    list.dataset.galleryMounted = 'true';
    const worldMap=worldMapEnabled(doc.defaultView?.location?.search || '');
    const pages = Math.ceil(buttons.length / 4);
    let page = 0, swipeStart = null;
    list.classList.add('level-gallery');
    if(worldMap){
      list.classList.add('world-map');
      list.setAttribute('role','group');list.setAttribute('aria-label','Schematische Weltkarte mit acht Kampagnenkapiteln');
      const note=doc.createElement('p');note.className='world-map-note';note.textContent='Ruhrtal und Ardey · schematische Karte · Norden ↑';list.before(note);
    }
    const pager = doc.createElement('nav');
    pager.className = 'level-gallery-pages';pager.setAttribute('aria-label','Levelseiten');
    const previous = doc.createElement('button'), next = doc.createElement('button'), label = doc.createElement('span');
    previous.type=next.type='button';previous.textContent='‹';next.textContent='›';
    previous.setAttribute('aria-label','Vorherige Levelseite');next.setAttribute('aria-label','Nächste Levelseite');
    pager.append(previous,label,next);list.after(pager);pager.hidden=worldMap;
    const visuals = buttons.map((button, index) => {
      for(const child of button.children) child.setAttribute('aria-hidden','true');
      const visual=doc.createElement('span');visual.className='level-gallery-visual';visual.setAttribute('aria-hidden','true');
      const title=doc.createElement('span');title.className='level-gallery-title';
      button.append(visual,title);
      button.dataset.galleryId=String(index+1);
      if(worldMap){const [x,y]=worldMapPositions[index+1];button.style.setProperty('--wm-x',x+'%');button.style.setProperty('--wm-y',y+'%');}
      return {button,visual,title};
    });
    let selected=null, forwarding=false, refreshDetails=()=>{};
    if(worldMap){
      const detail=doc.createElement('section');detail.className='world-map-detail';detail.hidden=true;
      detail.setAttribute('aria-label','Levelvorschau');
      const heading=doc.createElement('h3'), info=doc.createElement('p'), picture=doc.createElement('img');
      picture.alt='';picture.loading='lazy';picture.decoding='async';
      const actions=doc.createElement('div');actions.className='world-map-detail-actions';
      const play=doc.createElement('button'),back=doc.createElement('button');
      play.type=back.type='button';play.textContent='Level starten';back.textContent='Zur Karte';
      actions.append(back,play);detail.append(picture,heading,info,actions);list.after(detail);
      function close(restore=false){
        const previous=selected;selected=null;detail.hidden=true;picture.removeAttribute('src');
        if(restore&&previous&&!previous.disabled)previous.focus();
      }
      function show(button){
        const data=visibleLevel(Number(button.dataset.galleryId),!button.disabled);
        if(!data||data.locked)return;
        selected=button;heading.textContent='Level '+data.id+' · '+data.name;
        const copy=button.querySelector('.map-copy');
        const description=copy?Array.from(copy.querySelectorAll(':scope > span')).map(n=>n.textContent).join(' · '):'';
        info.textContent=[data.city,description].filter(Boolean).join(' · ');
        picture.src=imageUrl(data.image);detail.hidden=false;
        play.disabled=false;play.focus();detail.scrollIntoView?.({block:'nearest'});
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
      detail.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close(true);}});
      refreshDetails=()=>{if(selected?.disabled)close();};
      const campaign=doc.getElementById('campaignMenu');
      if(campaign)new MutationObserver(()=>{if(campaign.hidden)close();}).observe(campaign,{attributes:true,attributeFilter:['hidden']});
    }
    function render(){
      visuals.forEach(({button,visual,title},i)=>{
        const data=visibleLevel(i+1,!button.disabled);
        button.hidden=!worldMap&&Math.floor(i/4)!==page;
        button.classList.toggle('gallery-locked',data.locked);
        button.classList.toggle('gallery-unlocked',!data.locked);
        button.setAttribute('aria-label',data.locked?`Level ${data.id}: ${data.city}, gesperrt`:`Level ${data.id}: ${data.name}`);
        title.textContent=(worldMap?String(data.id).padStart(2,'0')+' · ':'')+(data.locked?data.city:data.name);
        const image=data.locked?null:data.image;
        if(visual.dataset.image!==String(image)){
          visual.replaceChildren();
          if(image){const img=doc.createElement('img');img.src=imageUrl(image);img.alt='';img.loading='lazy';visual.append(img);}
          else{const icon=doc.createElement('span');icon.className='level-gallery-symbol';icon.textContent=data.locked?'🔒':'✦';visual.append(icon);}
          visual.dataset.image=String(image);
        }
      });
      refreshDetails();
      label.textContent=`${page+1} / ${pages}`;previous.disabled=page===0;next.disabled=page===pages-1;
    }
    function setPage(value){page=Math.max(0,Math.min(pages-1,value));render();}
    previous.addEventListener('click',()=>setPage(page-1));next.addEventListener('click',()=>setPage(page+1));
    list.addEventListener('touchstart',event=>{if(worldMap)return;swipeStart=event.touches[0]?.clientX??null;},{passive:true});
    list.addEventListener('touchend',event=>{if(swipeStart===null)return;const delta=(event.changedTouches[0]?.clientX??swipeStart)-swipeStart;swipeStart=null;if(Math.abs(delta)>55)setPage(page+(delta<0?1:-1));},{passive:true});
    pager.addEventListener('keydown',event=>{if(event.key==='ArrowLeft')previous.click();if(event.key==='ArrowRight')next.click();});
    const observer=new MutationObserver(records=>{if(records.some(record=>record.attributeName==='disabled'))render();});
    for(const button of buttons)observer.observe(button,{attributes:true,attributeFilter:['disabled']});
    render();
  }
  return {levelMeta, visibleLevel, worldMapEnabled, worldMapPositions, imageUrl, mount};
});
