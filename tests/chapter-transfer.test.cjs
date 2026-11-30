'use strict';
/* Chapter transfer (GitLab !24 parity): exports/imports only the six campaign
   chapter flags in the versioned format denkmal-td2/chapter-flags/v1.
   Merging is additive (logical OR), reuses the snapshot-guarded persistence
   write and never touches loot, DEV unlocks or normal save formats.
   Run: node tests/chapter-transfer.test.cjs */
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function boot(storage){
  const box={localStorage:storage,console};
  box.globalThis=box;vm.createContext(box);
  vm.runInContext(fs.readFileSync('dist/persisted-state.js','utf8'),box);
  vm.runInContext(fs.readFileSync('dist/levels.js','utf8'),box);
  return box;
}
function memoryStorage(){const m=new Map();return {map:m,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}
const CHAPTER_KEYS=['level2','level4','level5','level6','level7','level8'];

// API surface and pure export contract.
{
  const storage=memoryStorage(),box=boot(storage),lib=box.DenkmalLevels;
  for(const name of ['exportChapters','importChapters','readChapterExport','chapterFlags','validateChapterFlags'])
    assert.equal(typeof lib[name],'function',name+' exposed');
  assert.equal(lib.chapterExportFormat,'denkmal-td2/chapter-flags');
  assert.equal(lib.chapterExportVersion,1);
  const e=JSON.parse(lib.exportChapters());
  assert.equal(e.format,'denkmal-td2/chapter-flags');
  assert.equal(e.version,1);
  assert.deepEqual(Object.keys(e.chapters).sort(),CHAPTER_KEYS.slice().sort(),'export carries exactly the six chapter flags');
  assert.ok(CHAPTER_KEYS.every(k=>e.chapters[k]===false),'fresh profile exports all flags locked');
  assert.ok(!('items'in e)&&!('profile'in e)&&!('essence'in e),'no loot or profile data in a chapter export');
  assert.ok(Number.isFinite(e.exportedAt),'export is dated');
  // Progress flags after gameplay appear in the export.
  lib.completeLevel5();lib.completeLevel8();
  const e2=JSON.parse(lib.exportChapters());
  assert.equal(e2.chapters.level5,true);assert.equal(e2.chapters.level8,true);
  assert.equal(e2.chapters.level2,false);
}

// Import merges additively (logical OR) and persists under the v2 key.
{
  const storage=memoryStorage(),box=boot(storage),lib=box.DenkmalLevels;
  const incoming=JSON.stringify({format:'denkmal-td2/chapter-flags',version:1,exportedAt:1,chapters:{level2:false,level4:true,level5:false,level6:false,level7:true,level8:true}});
  const result=lib.importChapters(incoming);
  assert.equal(result.ok,true);assert.equal(result.status,'merged');
  assert.equal(lib.level4Completed,true);assert.equal(lib.level7Completed,true);assert.equal(lib.level8Completed,true);
  assert.equal(lib.unlocked,false,'false incoming flags never lock a chapter');
  const stored=JSON.parse(storage.getItem('denkmal-progress-v2'));
  assert.deepEqual(Object.keys(stored.data).sort(),CHAPTER_KEYS.slice().sort());
  assert.equal(stored.schemaVersion,1);
  assert.equal(stored.data.level8,true);assert.equal(stored.data.level2,false);
  // Repeating the same import is a no-op.
  const again=lib.importChapters(incoming);
  assert.equal(again.ok,true);assert.equal(again.status,'unchanged');
  // A subset file with only level2 still merges without touching others.
  const subset=lib.importChapters(JSON.stringify({format:'denkmal-td2/chapter-flags',version:1,chapters:{level2:true,level4:false,level5:false,level6:false,level7:false,level8:false}}));
  assert.equal(subset.ok,true);assert.equal(subset.status,'merged');
  assert.equal(lib.unlocked,true);
  assert.equal(lib.level4Completed,true,'existing unlocks survive the merge');
  // An all-false file on an all-unlocked profile reports unchanged.
  lib.unlock();
  const none=lib.importChapters(JSON.stringify({format:'denkmal-td2/chapter-flags',version:1,chapters:Object.fromEntries(CHAPTER_KEYS.map(k=>[k,false]))}));
  assert.equal(none.ok,true);assert.equal(none.status,'unchanged');
}

// Import rejects corrupt, mistyped and incompatible files without writing.
{
  const storage=memoryStorage(),box=boot(storage),lib=box.DenkmalLevels;
  const before=storage.getItem('denkmal-progress-v2');
  const rejects=[
    'not json at all',
    JSON.stringify({format:'denkmal-loot',version:5}),
    JSON.stringify({format:'denkmal-td2/chapter-flags',version:2,chapters:Object.fromEntries(CHAPTER_KEYS.map(k=>[k,true]))}),
    JSON.stringify({format:'denkmal-td2/chapter-flags',version:1,chapters:{chapers:{level2:true}}}),
    JSON.stringify({format:'denkmal-td2/chapter-flags',version:1,chapters:{level2:true,level4:true,level5:true,level6:true,level7:true,level8:true,level9:true}}),
    JSON.stringify({format:'denkmal-td2/chapter-flags',version:1,chapters:{level2:'ja'}}),
    JSON.stringify({format:'denkmal-td2/chapter-flags',version:1,chapters:['level2']}),
    JSON.stringify({format:'denkmal-td2/chapter-flags',version:1,chapters:{level2:true}}),
    JSON.stringify(null),
  ];
  for(const text of rejects){
    const result=lib.importChapters(text);
    assert.equal(result.ok,false,'rejected: '+String(text).slice(0,80));assert.equal(result.status,'invalid');
  }
  assert.equal(storage.getItem('denkmal-progress-v2'),before,'rejected imports never write');
  assert.equal(lib.unlocked,false,'rejected imports never change in-memory progress');
  // readChapterExport mirrors the same accept/reject decisions for the UI.
  assert.ok(lib.readChapterExport(lib.exportChapters()));
  for(const text of rejects)assert.equal(lib.readChapterExport(text),null);
  // Strict flag validation unit checks.
  assert.equal(lib.validateChapterFlags({level2:true,level4:false,level5:false,level6:false,level7:false,level8:false}),true);
  for(const bad of [null,{},['level2'],{level2:true,level4:true,level5:true,level6:true,level7:true,level8:'true'},{level2:true,level4:true,level5:true,level6:true,level7:true}])
    assert.equal(lib.validateChapterFlags(bad),false);
}

// Storage failures and competing tabs are conflicts, never silent overwrites.
{
  // Quota / write failure: setItem throws after boot.
  const storage=memoryStorage(),box=boot(storage),lib=box.DenkmalLevels;
  storage.setItem=()=>{throw Error('QuotaExceeded')};
  const incoming=JSON.stringify({format:'denkmal-td2/chapter-flags',version:1,chapters:Object.fromEntries(CHAPTER_KEYS.map(k=>[k,true]))});
  const result=lib.importChapters(incoming);
  assert.equal(result.ok,false);assert.equal(result.status,'conflict','quota errors surface as conflicts');
  assert.equal(lib.unlocked,false,'failed merge leaves in-memory progress untouched');
  // Stale tab: another tab writes progress after this one loaded.
  const s2=memoryStorage(),box2=boot(s2),lib2=box2.DenkmalLevels;
  s2.setItem('denkmal-progress-v2',JSON.stringify({schemaVersion:1,lastUpdated:Date.now(),data:{level2:true,level4:false,level5:false,level6:false,level7:false,level8:false}}));
  const stale=lib2.importChapters(incoming);
  assert.equal(stale.ok,false);assert.equal(stale.status,'conflict','stale snapshot refuses the write');
  assert.equal(lib2.level8Completed,false,'stale merge does not apply in memory');
}

// Legacy migration still feeds the export: old per-chapter keys migrate first.
{
  const legacy=new Map([['denkmal-level2-unlocked-v1','true'],['denkmal-level7-completed-v1','true']]);
  const box=boot({getItem:k=>legacy.has(k)?legacy.get(k):null,setItem:()=>{},removeItem:()=>{}});
  const lib=box.DenkmalLevels;
  assert.equal(lib.unlocked,true,'legacy level2 key migrated');
  assert.equal(lib.level7Completed,true,'legacy level7 key migrated');
  const e=JSON.parse(lib.exportChapters());
  assert.equal(e.chapters.level2,true);assert.equal(e.chapters.level7,true);assert.equal(e.chapters.level8,false);
}

// UI wiring: inventory footer exposes both directions and the runtime hooks exist.
{
  const html=fs.readFileSync('dist/index.html','utf8');
  for(const id of ['lootChapterExportBtn','lootChapterImportBtn','lootChapterImportFile'])
    assert.ok(html.includes('id="'+id+'"'),id+' present in the inventory footer');
  const ui=fs.readFileSync('dist/loot-ui.js','utf8');
  assert.ok(ui.includes('lootChapterExportBtn'),'export handler wired');
  assert.ok(ui.includes('lootChapterImportFile'),'import handler wired');
  assert.ok(ui.includes('readChapterExport'),'UI validates before confirming');
  assert.ok(ui.includes('importChapters(text)'),'UI merge goes through the guarded model API');
  // Cache keys of every touched file were bumped together.
  assert.ok(html.includes('levels.js?v=chapter-transfer-20261201'));
  assert.ok(html.includes('loot-ui.js?v=chapter-transfer-20261201'));
}

console.log('Chapter transfer: export/import format, additive merge, rejections, quota/stale-tab conflicts, legacy migration and UI wiring passed');
