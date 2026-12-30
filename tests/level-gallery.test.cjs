const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', 'dist');

test('gallery keeps campaign order and never reveals locked monument data', () => {
  const {levelMeta, visibleLevel} = require(path.join(root, 'level-gallery.js'));
  assert.deepEqual(levelMeta.map(x => x.id), [1,2,3,4,5,6,7,8,9,11,13,14]);
  assert.equal(levelMeta[4].name, 'Hohensyburg');
  assert.equal(levelMeta[5].name, 'Goethestraße');
  assert.deepEqual(visibleLevel(8, false), {id:8, city:'Witten', locked:true});
  assert.equal(visibleLevel(8, true).name, 'Heven');
  assert.deepEqual(visibleLevel(9, false), {id:9, city:'Wetter', locked:true});
  assert.equal(visibleLevel(9, true).name, 'Harkortturm');
  assert.deepEqual(visibleLevel(3, false), {id:3, city:'Herdecke', locked:true});
  assert.equal(visibleLevel(3, true).name, 'Kirchende');
});

test('gallery CSS and script load after existing menu and game', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('level-gallery.css'));
  assert.ok(html.indexOf('game.js?') < html.indexOf('level-gallery.js?'));
  assert.ok(fs.existsSync(path.join(root, 'level-gallery.css')));
});

test('world map is the initial view and covers all eight original chapter slots', () => {
  const {worldMapEnabled, worldMapPositions, levelMeta, visibleLevel}=require(path.join(root,'level-gallery.js'));
  assert.equal(worldMapEnabled(''),true);
  assert.equal(worldMapEnabled('?td2WorldMap=0'),false);
  assert.equal(worldMapEnabled('?td2WorldMap=1'),true);
  assert.equal(worldMapEnabled('?td2Cdn=1&td2WorldMap=1'),true);
  assert.deepEqual(Object.keys(worldMapPositions).map(Number),levelMeta.map(x=>x.id));
  const points=Object.values(worldMapPositions);
  assert.equal(new Set(points.map(x=>x.join(','))).size,12);
  assert.ok(points.every(([x,y])=>x>=12.5&&x<=87.5&&y>=10&&y<=90));
  assert.equal(visibleLevel(8,false).locked,true);
  assert.equal(visibleLevel(8,false).image,undefined);
  assert.equal(visibleLevel(8,true).name,'Heven');
});

test('regional layout separates tutorial slots and nearby Kirchende markers',()=>{
  const {worldMapPositions:p}=require(path.join(root,'level-gallery.js'));
  assert.ok(p[8][0]<p[3][0]&&p[8][1]<p[3][1],'Witten-Heven lies northwest of Kirchende');
  assert.ok(p[3][1]<p[6][1]&&p[4][1]<p[6][1],'Kirchende area north of Herdecke');
  assert.ok(p[6][0]<p[5][0]&&p[5][0]<p[7][0],'Hohensyburg east of Herdecke; Westhofen farther east');
  assert.ok(p[1][1]>p[6][1]&&p[2][1]>p[6][1],'fictional tutorial slots stay separate');
  assert.notDeepEqual(p[3],p[4]);
});

test('level preview starts only on confirmation and preserves locked chapters',()=>{
  const {mount}=require(path.join(root,'level-gallery.js'));
  const all=[], observers=[];
  class Node {
    constructor(tag='div'){this.tag=tag;this.children=[];this.dataset={};this.style={setProperty(){}};this.attrs=new Map();this.listeners=new Map();this.classes=new Set();this.classList={add:c=>this.classes.add(c),toggle:(c,on)=>on?this.classes.add(c):this.classes.delete(c)};this.hidden=false;this.disabled=false;all.push(this);}
    setAttribute(k,v){this.attrs.set(k,v);}
    removeAttribute(k){this.attrs.delete(k);if(k==='src')delete this.src;}
    append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node);}}
    prepend(...nodes){for(const node of nodes)node.parent=this;this.children.unshift(...nodes);}
    replaceChildren(...nodes){this.children=[];this.append(...nodes);}
    before(node){node.parent=this.parent;}
    after(node){node.parent=this.parent;}
    addEventListener(type,fn){this.listeners.set(type,fn);}
    focus(){doc.activeElement=this;}
    querySelector(){return null;}
    closest(selector){return selector==='button[data-gallery-id]'&&this.tag==='button'?this:null;}
    click(){if(this.disabled)return;let stopped=false;const event={target:this,preventDefault(){},stopImmediatePropagation(){stopped=true;}};
      if(this.parent===list)list.listeners.get('click')?.(event);
      if(!stopped){this.listeners.get('click')?.(event);this.onclick?.();}
    }
  }
  const list=new Node(),campaign=new Node('section'),buttons=Array.from({length:14},(_,i)=>{const b=new Node('button');b.disabled=i>0;return b;});
  let starts=0;buttons[0].onclick=()=>starts++;
  campaign.append(list);list.append(...buttons);
  const doc={defaultView:{location:{search:'?td2WorldMap=1'}},querySelector:()=>list,
    getElementById(id){if(id==='campaignMenu')return campaign;if(id==='startBtn')return buttons[0];return buttons[(id==='level11Btn'?9:id==='level13Btn'?12:id==='level14Btn'?13:Number(id.match(/level(\d+)Btn/)?.[1])-1)];},
    createElement:tag=>new Node(tag),createElementNS:(namespaceURI,tag)=>Object.assign(new Node(tag),{namespaceURI}),activeElement:null};
  const old=global.MutationObserver;
  global.MutationObserver=class{constructor(fn){this.fn=fn;observers.push(this);}observe(){}};
  try{
    mount(doc);
    const detail=all.find(n=>n.className==='world-map-detail');
    const play=all.find(n=>n.textContent==='Level starten');
    const back=all.find(n=>n.textContent==='Zur Karte');
    assert.ok(detail.hidden);
    const lockedVisual=buttons[3].children.find(n=>n.className==='level-gallery-visual');
    assert.deepEqual(lockedVisual.children.map(n=>n.children[0].attrs.get('href').split('#').at(-1)),['church','lock']);
    buttons[1].click();assert.ok(detail.hidden);
    buttons[0].click();assert.equal(starts,0);assert.equal(detail.hidden,false);assert.equal(doc.activeElement,play);
    assert.ok(detail.children[0].src.includes('level-01-einleitung.webp'));
    back.click();assert.equal(starts,0);assert.ok(detail.hidden);assert.equal(doc.activeElement,buttons[0]);
    buttons[0].click();buttons[0].disabled=true;
    observers.at(-1).fn([{attributeName:'disabled'}]);
    assert.ok(detail.hidden);play.click();assert.equal(starts,0);
    buttons[0].disabled=false;observers.at(-1).fn([{attributeName:'disabled'}]);
    buttons[0].click();play.click();assert.equal(starts,1);assert.ok(detail.hidden);
  }finally{if(old===undefined)delete global.MutationObserver;else global.MutationObserver=old;}
});

test('Heven artwork is uniformly versioned and reuses the gallery frame',()=>{
  const {imageUrl,levelMeta}=require(path.join(root,'level-gallery.js'));
  assert.equal(imageUrl(levelMeta[7].image),'assets/menu/level-gallery/level-08-witten-heven.webp?v=hemer-1');
  assert.equal(imageUrl(levelMeta[8].image),'assets/menu/level-gallery/level-09-harkortturm-v3.webp?v=hemer-1');
  assert.equal(imageUrl(levelMeta[6].image),'assets/menu/level-gallery/level-07-westhofen-v2.webp?v=hemer-1');
  assert.equal(levelMeta[2].image,'level-03-kirchende-v2.webp');
  const art=fs.readFileSync(path.join(root,'assets/menu/level-gallery/level-08-witten-heven.webp'));
  assert.equal(art.toString('ascii',0,4),'RIFF');assert.equal(art.toString('ascii',8,12),'WEBP');
  assert.ok(art.length<150000,'menu art stays within mobile size budget');
  const art9=fs.readFileSync(path.join(root,'assets/menu/level-gallery/level-09-harkortturm-v3.webp'));
  assert.equal(art9.toString('ascii',0,4),'RIFF');assert.equal(art9.toString('ascii',8,12),'WEBP');
  assert.ok(art9.length<150000,'menu art stays within mobile size budget');
  for(const image of ['level-04-ender-dorfkirche.webp','level-05-hohensyburg.webp']){
    const cover=fs.readFileSync(path.join(root,'assets/menu/level-gallery',image));
    assert.equal(cover.toString('ascii',0,4),'RIFF');assert.equal(cover.toString('ascii',8,12),'WEBP');
    assert.ok(cover.length<150000,image+' stays within mobile size budget');
  }
});
