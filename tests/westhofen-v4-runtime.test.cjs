'use strict';
/* Westhofen v5 runtime contract: campaign WebP, classic v4 fallback,
   unchanged world anchor, no deleted legacy assets referenced anywhere. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../dist');
const filename='assets/westhofen/westhofen-memorial-style2-v5.webp';
const url=filename+'?v=westhofen-overhaul-20261228';
const classic='assets/westhofen/westhofen-memorial-style2-v4.webp?v=westhofen-tafeln-20261214';
const asset=path.join(root,filename);
assert.ok(fs.existsSync(asset),'v5 asset exists');
assert.ok(fs.existsSync(path.join(root,'assets/westhofen/westhofen-memorial-style2-v4.webp')),'classic v4 fallback remains');
const bytes=fs.statSync(asset).size;
assert.ok(bytes>30000&&bytes<=122880,'mobile transfer budget 30-120 KB, got '+bytes);
const manager=fs.readFileSync(path.join(root,'asset-manager.js'),'utf8');
const renderer=fs.readFileSync(path.join(root,'westhofen-art.js'),'utf8');
assert.ok(manager.includes(url),'level 7 must preload the exact v5 URL');
assert.ok(manager.includes(classic),'classic query must keep the v4 preload');
assert.ok(renderer.includes(url),'renderer must reuse that exact URL');
assert.ok(renderer.includes(classic),'classic renderer must keep the v4 URL');
assert.match(renderer,/ctx\.drawImage\(memorialBitmap,m\.x-150,m\.y-165,300,200\)/,'keep foot anchor and clear the flanking pads');
assert.match(renderer,/const width=compact\?300:900/,'compact and default widths');
assert.match(renderer,/c\.height=compact\?200:600/,'compact and default heights');
for(const legacy of ['westhofen-memorial-style2-v1.webp','westhofen-memorial-style2-v2.svg','westhofen-memorial-style2-v3-preview.svg']){
  assert.ok(!manager.includes(legacy)&&!renderer.includes(legacy),'legacy asset must not be referenced: '+legacy);
  assert.ok(!fs.existsSync(path.join(root,'assets/westhofen',legacy)),'legacy asset must be deleted: '+legacy);
}
console.log('Westhofen v5: painted WebP pinned, classic v4 fallback kept, baked anchor 300x200');
