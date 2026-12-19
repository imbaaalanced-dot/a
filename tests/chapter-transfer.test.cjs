'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const dist=path.join(__dirname,'../dist');
const flags=['level2','level4','level5','level6','level7','level8','level9'];
function memory(initial=[]){
  const data=new Map(initial);let blocked=false,writes=0;
  return {data,get blocked(){return blocked;},set blocked(v){blocked=v;},get writes(){return writes;},getItem(k){return data.has(k)?data.get(k):null;},setItem(k,v){if(blocked)throw Error('quota');writes++;data.set(k,String(v));}};
}
function openLevels(storage){
  const box={localStorage:storage,console};vm.createContext(box);
  for(const file of ['persisted-state.js','levels.js'])vm.runInContext(fs.readFileSync(path.join(dist,file),'utf8'),box);
  return box.DenkmalLevels;
}
function transfer(values={}){
  return JSON.stringify({format:'denkmal-td2/chapter-flags/v1',flags:Object.fromEntries(flags.map(key=>[key,values[key]===true]))});
}

// Existing production flags migrate without exporting unrelated loot or developer state.
const legacy=memory([
  ['denkmal-level2-unlocked-v1','true'],['denkmal-level5-completed-v1','true'],
  ['denkmal-loot-v1','loot-must-stay-untouched'],['td2-developer-mode-v2','enabled']
]);
const source=openLevels(legacy),exported=source.exportCampaign(),parsed=JSON.parse(exported);
assert.equal(parsed.format,'denkmal-td2/chapter-flags/v1');
assert.deepEqual(Object.keys(parsed).sort(),['flags','format']);
assert.deepEqual(Object.keys(parsed.flags).sort(),[...flags].sort());
assert.equal(parsed.flags.level2,true);assert.equal(parsed.flags.level5,true);assert.equal(parsed.flags.level7,false);
assert.equal(source.validCampaign(exported),true);
assert.equal(legacy.getItem('denkmal-loot-v1'),'loot-must-stay-untouched');
assert.equal(legacy.getItem('td2-developer-mode-v2'),'enabled');

// Import is additive: current and imported unlocks survive, loot and DEV state are not read or replaced.
const targetStore=memory([['denkmal-loot-v1','target-loot'],['td2-developer-mode-v2','disabled']]);
let target=openLevels(targetStore);assert.equal(target.completeLevel4(),true);target=openLevels(targetStore);
const lootBefore=targetStore.getItem('denkmal-loot-v1'),devBefore=targetStore.getItem('td2-developer-mode-v2');
assert.equal(target.importCampaign(exported),true);
for(const key of ['level2','level4','level5'])assert.equal(target[key==='level2'?'unlocked':key+'Completed'],true,key);
assert.equal(target.level7Completed,false);assert.equal(target.level8Completed,false);
assert.equal(targetStore.getItem('denkmal-loot-v1'),lootBefore);assert.equal(targetStore.getItem('td2-developer-mode-v2'),devBefore);
const afterImport=targetStore.getItem('denkmal-progress-v2'),writesAfterImport=targetStore.writes;
assert.equal(target.importCampaign(exported),true,'repeating an import is idempotent');
assert.equal(targetStore.getItem('denkmal-progress-v2'),afterImport);assert.equal(targetStore.writes,writesAfterImport,'idempotent import does not rewrite progress');

// Invalid, incompatible and oversized data never alter the current save.
for(const bad of [
  '', '{', 'null', '[]', JSON.stringify({format:'denkmal-td2/chapter-flags/v2',flags:{}}),
  JSON.stringify({format:'denkmal-td2/chapter-flags/v1',flags:{...JSON.parse(transfer()).flags,level2:'true'}}), JSON.stringify({format:'denkmal-td2/chapter-flags/v1',flags:{level2:true}}),
  JSON.stringify({format:'denkmal-td2/chapter-flags/v1',flags:{...JSON.parse(transfer()).flags,dev:true}}),
  JSON.stringify({format:'denkmal-td2/chapter-flags/v1',flags:JSON.parse(transfer()).flags,loot:{}}),
  ' '.repeat(65537)
]){
  assert.equal(target.validCampaign(bad),false,'invalid transfer rejected');
  assert.equal(target.importCampaign(bad),false,'invalid import rejected');
  assert.equal(targetStore.getItem('denkmal-progress-v2'),afterImport);
}

// Quota errors reject the whole operation and do not pretend an in-memory import succeeded.
const quotaStore=memory(),quota=openLevels(quotaStore);quotaStore.blocked=true;
assert.equal(quota.importCampaign(transfer({level7:true})),false);
assert.equal(quota.level7Completed,false);assert.equal(quotaStore.getItem('denkmal-progress-v2'),null);
quotaStore.blocked=false;assert.equal(quota.importCampaign(transfer({level7:true})),true);assert.equal(quota.level7Completed,true);

// A new Westhofen intro unlocks Kirchende only. A v1 win used to unlock Heven too.
const introStore=memory(),intro=openLevels(introStore);
intro.completeLevel7();
assert.equal(openLevels(introStore).hevenUnlocked(),false);
const restored=openLevels(memory());
assert.equal(restored.importCampaign(intro.exportCampaign()),true);
assert.equal(restored.level7Completed,true);
assert.equal(restored.hevenUnlocked(),false);
assert.equal(restored.importCampaign(transfer({level7:true})),true);
assert.equal(restored.hevenUnlocked(),true);
assert.equal(restored.importCampaign(intro.exportCampaign()),true);
assert.equal(restored.hevenUnlocked(),true,'new intro must not revoke legacy access');
intro.completeLevel6();
assert.equal(openLevels(introStore).hevenUnlocked(),true);

// A stale tab cannot overwrite a newer chapter save.
const shared=memory(),first=openLevels(shared),stale=openLevels(shared);
assert.equal(first.completeLevel5(),true);const current=shared.getItem('denkmal-progress-v2');
assert.equal(stale.importCampaign(transfer({level8:true})),false);
assert.equal(stale.level8Completed,false);assert.equal(shared.getItem('denkmal-progress-v2'),current);
const reopened=openLevels(shared);assert.equal(reopened.level5Completed,true);assert.equal(reopened.level8Completed,false);

// Corrupt and future-version saves remain byte-for-byte untouched.
for(const raw of ['{',JSON.stringify({schemaVersion:99,lastUpdated:1,data:JSON.parse(transfer()).flags})]){
  const store=memory([['denkmal-progress-v2',raw]]),model=openLevels(store);
  assert.equal(model.importCampaign(transfer({level6:true})),false);assert.equal(store.getItem('denkmal-progress-v2'),raw);
}

// Real inventory handlers: separate file input, explicit confirmation, menu refresh and combat guard.
class Element {
  constructor(tag='div'){this.tagName=tag;this.children=[];this.dataset={};this.attrs={};this.hidden=false;this.disabled=false;this.style={setProperty(){}};this.className='';this._text='';this.value='';this.classList={toggle(){},add(){},remove(){}};}
  set textContent(v){this._text=String(v);this.children=[];}get textContent(){return this._text+this.children.map(c=>c.textContent).join(' ');}
  setAttribute(k,v){this.attrs[k]=String(v);}getAttribute(k){return this.attrs[k]??null;}
  append(...nodes){for(const node of nodes){if(node.parentNode)node.parentNode.children=node.parentNode.children.filter(c=>c!==node);node.parentNode=this;this.children.push(node);}}
  replaceChildren(...nodes){for(const node of this.children)node.parentNode=null;this.children=[];this._text='';this.append(...nodes);}
  contains(node){return node===this||this.children.some(c=>c.contains(node));}
  querySelectorAll(){return this.children.flatMap(c=>[c,...c.querySelectorAll()]);}
  focus(){document.activeElement=this;}scrollIntoView(){}getClientRects(){return this.hidden?[]:[{}];}
  remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(c=>c!==this);this.parentNode=null;}
  click(){this.clicked=(this.clicked||0)+1;this.onclick?.({target:this});}
}
const elements=new Map();
const document={activeElement:null,body:new Element('body'),getElementById(id){for(const parent of elements.values()){const child=parent.querySelectorAll().find(c=>c.id===id);if(child)return child;}if(!elements.has(id)){const e=new Element();e.id=id;elements.set(id,e);}return elements.get(id);},createElement:tag=>new Element(tag)};
document.getElementById('inventoryScreen').append(document.getElementById('loadoutSlots'),document.getElementById('inventoryGrid'),document.getElementById('lootDetail'));
const uiStore=memory(),box={document,console,localStorage:uiStore,matchMedia:()=>({matches:false}),addEventListener(){},setTimeout:fn=>fn(),clearTimeout(){},Blob:class{constructor(parts){this.size=parts.join('').length;}},URL:{createObjectURL:()=> 'blob:chapter',revokeObjectURL(){}}};
vm.createContext(box);for(const file of ['equipment-catalog.js','loot.js','persisted-state.js','levels.js','loot-ui.js'])vm.runInContext(fs.readFileSync(path.join(dist,file),'utf8'),box);
let editable=true,menuRefreshes=0;const loot=box.DenkmalLoot.create({storage:uiStore}),chapters=box.DenkmalLevels;
const lootSnapshot=loot.exportJSON(),ui=box.DenkmalLootUI.create(loot,{editable:()=>editable,onClose(){},onImport(){menuRefreshes++;},chapterModel:chapters});ui.render();
const chapterExport=document.getElementById('chapterExportBtn'),chapterImport=document.getElementById('chapterImportBtn'),chapterFile=document.getElementById('chapterImportFile');
assert.equal(chapterExport.hidden,false);assert.equal(chapterImport.disabled,false);
chapterExport.click();assert.equal(document.body.children.length,0,'temporary download link is removed');
chapterImport.click();assert.equal(chapterFile.clicked,1,'chapter import uses its own file input');
chapterFile.files=[{size:128,text:async()=>transfer({level6:true})}];
(async()=>{
  await chapterFile.onchange({target:chapterFile});
  const confirm=document.getElementById('lootConfirm');
  assert.equal(confirm.hidden,false);assert.match(confirm.textContent,/Beute und DEV-Einstellungen/);
  assert.equal(chapters.level6Completed,false,'file selection alone does not import');
  confirm.children.find(e=>e.tagName==='button'&&e.textContent==='BESTÄTIGEN').onclick();
  assert.equal(chapters.level6Completed,true);assert.equal(menuRefreshes,1);
  assert.equal(loot.exportJSON(),lootSnapshot,'chapter UI import leaves the complete loot payload unchanged');
  assert.match(document.getElementById('lootNotice').textContent,/Kapitel übernommen/);
  editable=false;ui.render();assert.equal(chapterImport.disabled,true,'combat inventory cannot import chapters');
  chapterImport.click();assert.equal(chapterFile.clicked,1);
  console.log('Chapter transfer: export, additive import, migration, invalid data, quota, stale tabs and inventory UI passed');
})().catch(error=>{console.error(error);process.exitCode=1;});
