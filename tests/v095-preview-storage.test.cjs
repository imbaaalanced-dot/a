'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../tools/v095-preview-storage.js'),'utf8');
test('isolated preview never reads, overwrites or clears the live profile',()=>{
 const values=new Map([['denkmal-loot-v1','LIVE-PROFILE'],['denkmal-preferences-v1','LIVE-PREFERENCES']]);
 const localStorage={get length(){return values.size;},key:i=>[...values.keys()][i]??null,getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 const window={localStorage};vm.runInNewContext(source,{window});
 assert.equal(window.localStorage.getItem('denkmal-loot-v1'),null);
 window.localStorage.setItem('denkmal-loot-v1','PREVIEW');
 assert.equal(values.get('denkmal-loot-v1'),'LIVE-PROFILE');
 assert.equal(window.localStorage.getItem('denkmal-loot-v1'),'PREVIEW');
 assert.equal(window.localStorage.length,1);assert.equal(window.localStorage.key(0),'denkmal-loot-v1');
 window.localStorage.clear();assert.deepEqual([...values.values()],['LIVE-PROFILE','LIVE-PREFERENCES']);
});
test('unavailable storage remains unavailable instead of using a live store',()=>{
 const window={};Object.defineProperty(window,'localStorage',{configurable:true,get(){throw Error('denied');}});
 vm.runInNewContext(source,{window});assert.throws(()=>window.localStorage,/Vorschau-Speicher/);
});
