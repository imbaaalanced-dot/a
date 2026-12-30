'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {worldMapEnabled,swipePageDelta}=require('../dist/level-gallery.js');
test('campaign opens the regional overview; explicit gallery query remains a fallback',()=>{
 assert.equal(worldMapEnabled(''),true);
 assert.equal(worldMapEnabled('?td2WorldMap=0'),false);
 assert.equal(worldMapEnabled('?td2WorldMap=1'),true);
});
test('gallery swipes reject scrolling, short drags, and multitouch',()=>{
 assert.equal(swipePageDelta({x:250,y:200},{x:80,y:205}),1);
 assert.equal(swipePageDelta({x:50,y:200},{x:230,y:215}),-1);
 assert.equal(swipePageDelta({x:250,y:200},{x:180,y:360}),0);
 assert.equal(swipePageDelta({x:100,y:100},{x:80,y:100}),0);
 assert.equal(swipePageDelta(null,{x:0,y:0}),0);
});
function fixture(search=''){
 const all=[],observers=[],events=new Map(),historyEntries=[null];let doc;
 const history={get state(){return historyEntries.at(-1);},pushState(state){historyEntries.push(state);},back(){historyEntries.pop();events.get('popstate')?.({type:'popstate'});}};
 class Element{
  constructor(tag='div'){this.tag=tag;this.children=[];this.dataset={};this.style={setProperty(){}};this.attrs=new Map();this.listeners=new Map();this.hidden=false;this.disabled=false;const classes=new Set();this.classList={add:(...cs)=>cs.forEach(c=>classes.add(c)),toggle:(c,on)=>on?classes.add(c):classes.delete(c)};all.push(this);}
  setAttribute(k,v){this.attrs.set(k,v);}
  removeAttribute(k){this.attrs.delete(k);if(k==='src')delete this.src;}
  append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node);}}
  prepend(node){node.parent=this;this.children.unshift(node);}
  replaceChildren(...nodes){this.children=[];this.append(...nodes);}
  before(node){node.parent=this.parent;}
  after(node){node.parent=this.parent;}
  addEventListener(type,fn){this.listeners.set(type,fn);}
  focus(){doc.activeElement=this;}
  querySelector(selector){return selector==='[data-map-status]'?this.status:null;}
  closest(selector){return selector==='button[data-gallery-id]'&&this.tag==='button'?this:null;}
  click(){if(this.disabled)return;let stopped=false;const event={target:this,preventDefault(){},stopImmediatePropagation(){stopped=true;}};
   if(this.parent===list)list.listeners.get('click')?.(event);
   if(!stopped){this.listeners.get('click')?.(event);this.onclick?.();}}
 }
 const list=new Element(),campaign=new Element('section'),buttons=Array.from({length:14},(_,i)=>{const b=new Element('button');b.disabled=i>0;b.hidden=i===10||i===11;b.status=new Element('span');b.status.textContent=i>0?'GESPERRT':'FREIGESCHALTET';return b;});
 let starts=0;buttons[0].onclick=()=>starts++;
 campaign.append(list);list.append(...buttons);
 doc={defaultView:{location:{search},history,addEventListener:(type,fn)=>events.set(type,fn)},addEventListener:(type,fn)=>events.set(type,fn),querySelector:()=>list,getElementById(id){if(id==='campaignMenu')return campaign;if(id==='startBtn')return buttons[0];return buttons[(id==='level11Btn'?9:id==='level13Btn'?12:id==='level14Btn'?13:Number(id.match(/level(\d+)Btn/)?.[1])-1)];},createElement:tag=>new Element(tag),createElementNS(namespaceURI,tag){return Object.assign(new Element(tag),{namespaceURI});},activeElement:null};
 const old=global.MutationObserver;
 global.MutationObserver=class{constructor(fn){this.fn=fn;observers.push(this);}observe(){}};
 require('../dist/level-gallery.js').mount(doc);
 return {all,list,buttons,doc,campaign,events,history,get starts(){return starts;},notify(){observers.at(-1).fn([{attributeName:'disabled'}]);},restore(){if(old===undefined)delete global.MutationObserver;else global.MutationObserver=old;}};
}
test('map and gallery share confirmation, status and image fallback without saving',()=>{
 const f=fixture();try{
  const byClass=name=>f.all.find(n=>n.className===name),byText=text=>f.all.find(n=>n.textContent===text);
  const gallery=byText('Levelgalerie'),map=byText('Kampagnenkarte');
  assert.ok(gallery&&map,'both views are reachable without a URL edit');
  assert.equal(map.attrs.get('aria-pressed'),'true');
  const detail=byClass('world-map-detail'),play=byText('Level starten');
  f.buttons[0].click();assert.equal(f.starts,0);assert.equal(detail.hidden,false);
  const picture=detail.children[0];picture.listeners.get('error')();assert.equal(picture.hidden,true);
  assert.match(byClass('level-detail-art-status').textContent,/Vorschau nicht verfügbar/);
  byClass('world-map-detail-actions').children[0].click();
  assert.equal(f.doc.activeElement,f.buttons[0]);
  gallery.click();assert.equal(map.attrs.get('aria-pressed'),'false');
  assert.equal(f.buttons.filter(b=>!b.hidden).length,4);
  f.buttons[0].click();assert.equal(f.starts,0);assert.equal(picture.hidden,false);
  f.buttons[0].disabled=true;f.notify();assert.equal(detail.hidden,true);play.click();assert.equal(f.starts,0);
  assert.equal(f.buttons[2].attrs.get('aria-label'),'Herdecke, gesperrt');
  f.buttons[0].disabled=false;f.notify();f.buttons[0].click();play.click();assert.equal(f.starts,1);
 }finally{f.restore();}
});
test('vertical swipe keeps gallery page; horizontal swipe changes four-card page',()=>{
 const f=fixture('?td2WorldMap=0');try{
  const touch=(type,x,y)=>f.list.listeners.get(type)({touches:type==='touchend'?[]:[{clientX:x,clientY:y}],changedTouches:[{clientX:x,clientY:y}]});
  touch('touchstart',240,100);touch('touchend',150,300);
  assert.equal(f.buttons[0].hidden,false);assert.equal(f.buttons[4].hidden,true);
  touch('touchstart',240,100);touch('touchend',80,105);
  assert.equal(f.buttons[0].hidden,true);assert.equal(f.buttons[4].hidden,false);
 }finally{f.restore();}
});

test('system Back dismisses details instead of leaving the campaign',()=>{
 const f=fixture();try{
  f.buttons[0].click();assert.ok(f.history.state,'details own a same-page entry');
  f.history.back();assert.equal(f.all.find(n=>n.className==='world-map-detail').hidden,true);
  assert.equal(f.doc.activeElement,f.buttons[0]);
 }finally{f.restore();}
});
test('Escape belongs to a visible inventory overlay instead of hidden level details',()=>{
 const f=fixture();try{
  f.buttons[0].click();const detail=f.all.find(n=>n.className==='world-map-detail');
  detail.getClientRects=()=>[];let stopped=false;
  f.events.get('keydown')({type:'keydown',key:'Escape',preventDefault(){},stopImmediatePropagation(){stopped=true;}});
  assert.equal(stopped,false);assert.equal(detail.hidden,false);
 }finally{f.restore();}
});

test('unlocked map markers use local art and locked markers never request it',()=>{
 const f=fixture();try{
  const visual=b=>b.children.find(n=>n.className==='level-gallery-visual');
  const first=visual(f.buttons[0]);
  assert.match(first.children[0].src,/level-01-einleitung\.webp/);
  assert.equal(visual(f.buttons[1]).children.some(n=>n.tag==='img'),false);
  first.children[0].listeners.get('error')();
  assert.equal(first.children[0].tag,'svg');
  f.buttons[1].disabled=false;f.notify();
  assert.match(visual(f.buttons[1]).children[0].src,/level-02-labyrinth\.webp/);
  f.buttons[1].disabled=true;f.notify();
  assert.equal(visual(f.buttons[1]).children.some(n=>n.tag==='img'),false);
 }finally{f.restore();}
});
test('world map stays visible during selection and only selected chapter is expanded',()=>{
 const f=fixture();try{
  const detail=f.all.find(n=>n.className==='world-map-detail');
  f.buttons[0].click();
  assert.equal(f.list.hidden,false);
  assert.equal(detail.hidden,false);
  assert.equal(f.buttons[0].attrs.get('aria-expanded'),'true');
  f.buttons[1].disabled=false;f.notify();f.buttons[1].click();
  assert.equal(f.buttons[0].attrs.get('aria-expanded'),'false');
  assert.equal(f.buttons[1].attrs.get('aria-expanded'),'true');
  assert.equal(f.starts,0);
  f.all.find(n=>n.textContent==='Zur Karte').click();
  assert.equal(detail.hidden,true);
  assert.equal(f.buttons[1].attrs.get('aria-expanded'),'false');
  f.all.find(n=>n.textContent==='Levelgalerie').click();
  f.buttons[0].click();assert.equal(f.list.hidden,true);
 }finally{f.restore();}
});

test('map shows actual completion state and never marks an unlocked chapter as won',()=>{
 const f=fixture();try{
  const first=f.buttons[0],second=f.buttons[1];
  assert.equal(first.dataset.chapterState,'available');
  assert.equal(second.dataset.chapterState,'locked');
  first.status.textContent='ABGESCHLOSSEN';second.disabled=false;second.status.textContent='FREIGESCHALTET';f.notify();
  assert.equal(first.dataset.chapterState,'completed');
  assert.equal(second.dataset.chapterState,'available');
  second.disabled=true;f.notify();
  assert.equal(second.dataset.chapterState,'locked');
 }finally{f.restore();}
});
