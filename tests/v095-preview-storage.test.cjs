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
test('staged preview starts with inline storage isolation and excludes separate Ansturm',()=>{
 const path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
 const output=fs.mkdtempSync(path.join(os.tmpdir(),'td2-v095-staging-test-'));
 try{
  const headSha='a'.repeat(40);
  const env={...process.env,GITHUB_SHA:'b'.repeat(40),TD2_PREVIEW_SHA:headSha};
  execFileSync(process.execPath,[path.join(__dirname,'../tools/prepare-v095-preview.cjs'),output],{env});
  assert.equal(fs.readFileSync(path.join(output,'build-sha.txt'),'utf8').trim(),headSha);
  const html=fs.readFileSync(path.join(output,'index.html'),'utf8'),first=html.match(/<script([^>]*)>([\s\S]*?)<\/script>/);
  assert.ok(first);assert.doesNotMatch(first[1],/src=/,'isolation cannot depend on a network request');
  const values=new Map([['denkmal-loot-v1','LIVE']]),storage={get length(){return values.size;},key:i=>[...values.keys()][i],getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  const window={localStorage:storage};vm.runInNewContext(first[2],{window});
  assert.equal(window.localStorage.getItem('denkmal-loot-v1'),null);
  assert.equal(fs.existsSync(path.join(output,'ansturm/index.html')),false);
  assert.equal(fs.existsSync(path.join(output,'td2-ansturm-tutorial/index.html')),false);
 }finally{fs.rmSync(output,{recursive:true,force:true});}
});
