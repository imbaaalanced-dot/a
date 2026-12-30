'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const all=[],listeners={};let document;
class Element {
  constructor(){this.children=[];this.style={};this.dataset={};this.hidden=false;this.disabled=false;this.handlers={};this.classes=new Set();this.classList={contains:c=>this.classes.has(c)};all.push(this);}
  replaceChildren(...items){this.children=items;}
  append(...items){this.children.push(...items);}
  before(...items){this.inserted=items;}
  setAttribute(name,value){this[name]=value;}
  addEventListener(name,fn){this.handlers[name]=fn;}
  focus(){document.activeElement=this;}
  click(){if(!this.disabled)this.handlers.click?.({preventDefault(){},stopImmediatePropagation(){}});}
}
const screen=new Element();screen.dataset.menuPanel='campaign';
const campaign=new Element();campaign.dataset.cityCampaign='true';
const list=new Element();campaign.querySelector=()=>list;
const back=new Element(),endless=new Element();
const buttons=Array.from({length:14},(_,i)=>{const b=new Element();b.disabled=i!==6;b.hidden=i===10||i===11;b.dataset.campaignProgress=i===6?'open':'locked';return b;});
document={getElementById(id){if(id==='startScreen')return screen;if(id==='campaignMenu')return campaign;if(id==='menuBackBtn')return back;if(id==='menuArcadeBtn')return endless;if(id==='startBtn')return buttons[0];return buttons[(id==='level11Btn'?9:id==='level13Btn'?12:id==='level14Btn'?13:Number(id.match(/^level(\d+)Btn$/)?.[1])-1)]||null;},createElement(){return new Element();},addEventListener(name,fn){listeners[name]=fn;}};
const observers=[];
const box={document,TD2LevelGallery:require('../dist/level-gallery.js'),
  MutationObserver:class{constructor(fn){observers.push(fn);}observe(){}}};
vm.createContext(box);
for(const name of ['persisted-state','levels','campaign-20-wave-plan','city-campaign']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/'+name+'.js'),'utf8'),box);
}
const [observer,refresh]=observers;
const byClass=name=>all.find(node=>node.className===name);
assert.equal(all.filter(node=>node.className?.startsWith('city-pin city-pin-')).length,7);
assert.ok(list.hidden);
byClass('city-pin city-pin-herdecke').click();
assert.equal(byClass('city-levels-title').textContent,'Herdecke');
assert.deepEqual(buttons.map(b=>b.hidden),[true,true,false,false,true,false,true,true,true,true,true,true,true,true]);
assert.equal(buttons[2].disabled,true,'navigation must not unlock a level');
byClass('city-back').click();
assert.ok(list.hidden);
assert.equal(document.activeElement,byClass('city-pin city-pin-herdecke'));
for(const name of ['oberhausen','hagen','bochum','essen','muelheim'])assert.equal(byClass('city-pin city-pin-'+name),undefined,'planned city '+name+' must not be selectable');
assert.equal(byClass('city-planned-title').textContent,'Geplant');
for(const name of ['Oberhausen','Hagen','Bochum','Essen','Mülheim'])assert.ok(byClass('city-planned-names').textContent.includes(name),'planned section must include '+name);
assert.equal(byClass('city-map-section').hidden,false);
assert.equal(byClass('city-focus').textContent,'Westhofen');
let started=null;
buttons.forEach((b,index)=>b.addEventListener('click',()=>started=index+1));
byClass('city-resume').click();
assert.equal(started,7);
byClass('city-overview').click();
assert.deepEqual(list.children.map(b=>(buttons.indexOf(b)===9?11:buttons.indexOf(b)===12?13:buttons.indexOf(b)===13?14:buttons.indexOf(b)+1)),[7,3,4,5,6,8,9,11,13,14]);
assert.deepEqual(buttons.map(b=>b.hidden),[true,true,false,false,false,false,false,false,false,false,true,true,false,false]);
back.click();
buttons[6].dataset.campaignProgress='complete';
buttons[2].dataset.campaignProgress='open';buttons[2].disabled=false;refresh();
assert.equal(byClass('city-focus').textContent,'Kirchende');
byClass('city-resume').click();assert.equal(started,3);
byClass('city-pin city-pin-schwerte').click();
assert.deepEqual(buttons.filter(b=>!b.hidden),[buttons[6]]);
screen.classes.add('hidden');let stopped=false;
listeners.keydown({key:'Escape',preventDefault(){},stopImmediatePropagation(){stopped=true;}});
assert.equal(stopped,false,'other overlays keep Escape');
screen.classes.delete('hidden');screen.dataset.menuPanel='hero';observer();
assert.ok(list.hidden);
console.log('City campaign: city filter, locks, empty city, route, quick start and back navigation passed');
