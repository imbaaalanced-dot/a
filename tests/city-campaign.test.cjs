'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const all=[],listeners={};let document;
class Element {
  constructor(){this.children=[];this.dataset={};this.hidden=false;this.disabled=false;this.handlers={};this.classes=new Set();this.classList={contains:c=>this.classes.has(c)};all.push(this);}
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
const back=new Element();
const buttons=Array.from({length:9},(_,i)=>{const b=new Element();b.disabled=i>0;return b;});
document={getElementById(id){if(id==='startScreen')return screen;if(id==='campaignMenu')return campaign;if(id==='menuBackBtn')return back;if(id==='startBtn')return buttons[0];return buttons[Number(id.match(/^level(\d+)Btn$/)?.[1])-1]||null;},createElement(){return new Element();},addEventListener(name,fn){listeners[name]=fn;}};
let observer;
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dist/city-campaign.js'),'utf8'),{document,MutationObserver:class{constructor(fn){observer=fn;}observe(){}}});
const byClass=name=>all.find(node=>node.className===name);
assert.equal(all.filter(node=>node.className?.startsWith('city-pin city-pin-')).length,10);
assert.ok(list.hidden);
byClass('city-pin city-pin-herdecke').click();
assert.equal(byClass('city-levels-title').textContent,'Herdecke');
assert.deepEqual(buttons.map(b=>b.hidden),[true,true,false,false,true,false,true,true,true]);
assert.equal(buttons[2].disabled,true,'navigation must not unlock a level');
byClass('city-back').click();
assert.ok(list.hidden);
assert.equal(document.activeElement,byClass('city-pin city-pin-herdecke'));
byClass('city-pin city-pin-oberhausen').click();
assert.equal(byClass('city-empty').hidden,false);
assert.ok(list.hidden);
let stopped=false;listeners.keydown({key:'Escape',preventDefault(){},stopImmediatePropagation(){stopped=true;}});
assert.ok(stopped);assert.equal(byClass('city-map-section').hidden,false);
byClass('city-prologue').click();
assert.deepEqual(buttons.map(b=>b.hidden),[false,false,true,true,true,true,true,true,true]);
screen.classes.add('hidden');stopped=false;
listeners.keydown({key:'Escape',preventDefault(){},stopImmediatePropagation(){stopped=true;}});
assert.equal(stopped,false,'other overlays keep Escape');
screen.classes.delete('hidden');screen.dataset.menuPanel='hero';observer();
assert.ok(list.hidden);
console.log('City campaign: city filter, locks, empty city, prologue and back navigation passed');
