'use strict';
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
async function run(){
  const created=[];
  let finishDecode;
  class ImageMock{
    constructor(){created.push(this);this.complete=false;this.naturalWidth=0;}
    set src(url){this._src=url;if(!url)return;queueMicrotask(()=>{
      this.complete=true;this.naturalWidth=url.includes('broken')?0:64;
      (this.naturalWidth?this.onload:this.onerror)?.();
    });}
    get src(){return this._src;}
    decode(){if(this._src.includes('decode-fails'))return Promise.reject(new Error('decode failed'));return this._src.includes('slow-decode')?new Promise(resolve=>{finishDecode=resolve;}):Promise.resolve();}
  }
  const box={Image:ImageMock,Promise,Map,Set,Date,globalThis:null};box.globalThis=box;
  vm.createContext(box);vm.runInContext(readFileSync('dist/asset-manager.js','utf8'),box);
  const assets=box.DenkmalAssets;
  assert.deepEqual(Array.from(assets.levelAssets[3]),[],'KirchendeArt is the only owner of the Level 3 monument image');
  const [first,second]=await Promise.all([assets.load('assets/hero/example.webp'),assets.load('assets/hero/example.webp')]);
  assert.equal(first,second);assert.equal(created.length,1,'parallel consumers share one download and image');
  assert.equal(assets.status('assets/hero/example.webp'),'ready');
  const decoding=assets.load('assets/slow-decode.webp');
  await new Promise(resolve=>queueMicrotask(resolve));
  assert.equal(assets.status('assets/slow-decode.webp'),'loading');
  assert.equal(assets.ready('assets/slow-decode.webp'),null,'onload alone must not expose an undecoded image');
  finishDecode();assert.equal(assets.ready('assets/slow-decode.webp'),null);
  assert.ok(await decoding);assert.ok(assets.ready('assets/slow-decode.webp'));
  assert.equal(await assets.load('assets/decode-fails.webp'),null);
  assert.equal(assets.status('assets/decode-fails.webp'),'failed','failed decode must keep the working fallback active');
  const pending=assets.retain('temporary',['assets/slow-decode-release.webp']);
  await new Promise(resolve=>queueMicrotask(resolve));assets.release('temporary');finishDecode();await pending;
  assert.equal(assets.status('assets/slow-decode-release.webp'),'unrequested','released pending image must not stay cached');
  assert.equal(await assets.load('assets/broken.webp'),null);
  assert.equal(assets.status('assets/broken.webp'),'failed');
  await assets.level(3);const count=created.length;
  await assets.level(3);assert.equal(created.length,count,'reentering level reuses its images');
  await assets.next(3);assets.release('level:3');
  assert.equal(assets.status('assets/scenery-style2.webp?v=style2a1'),'ready','shared scene is pinned for level 4');
  assert.equal(assets.status('assets/kirchende/monument-photo-v2.webp?v=v400a5photo2'),'unrequested','previous level art is released');
  assert.deepEqual(Array.from(assets.levelAssets[4]),[],'Level 4 art owned by DenkmalChurch, not double-decoded by manager');
  assert.equal(assets.status('assets/lion-ende-style2.webp?v=style2a1'),'unrequested','opaque placeholder is never preloaded');
  assert.deepEqual(Array.from(assets.levelAssets[5]),[],'text-free Hohensyburg has no monument image preload');
  await assets.level(5);
  assert.equal(assets.status('assets/hohensyburg/kaiser-wilhelm-style2.webp?v=style2a1'),'unrequested',
    'branded monument must not be prefetched');
  // The seventh chapter is real; preloading must not stop at chapter six.
  await assets.level(6);
  const beforeWesthofen=created.length;
  await assets.next(6);
  const westhofenUrl='assets/westhofen/westhofen-memorial-style2-v4.webp?v=westhofen-tafeln-20261214';
  assert.equal(assets.status(westhofenUrl),'ready','chapter 6 preloads Westhofen memorial');
  assert.equal(created.length,beforeWesthofen+1,'Westhofen has exactly one new decoder');
  await assets.level(7);
  assert.equal(created.length,beforeWesthofen+1,'entering level 7 reuses the prefetched WebP');
  await assets.next(7);
  assert.equal(assets.status('assets/nonexistent-level8.webp'),'unrequested','chapter 7 does not preload phantom chapter 8');
  assets.release('level:6');
  assert.equal(assets.status(westhofenUrl),'ready','Westhofen retains its own image after leaving chapter 6');
  assets.release('level:7');
  assert.equal(assets.status(westhofenUrl),'unrequested','leaving Westhofen releases its decoded bitmap');
  assert.equal(assets.status('assets/hero/example.webp'),'ready','level release must not evict unowned menu images');
  for(const level of [4,5])assets.release('level:'+level);
  const walk='assets/enemies/walk-style2.webp?v=enemyv3-20261121';
  const backup='assets/enemies/walk-v1.webp?v=walk1';
  for(const failure of ['none','network','decode','both']){
    const requests=[];
    box.Image=class extends ImageMock{
      set src(value){
        if(!value)return;
        requests.push(value);
        if(failure==='both'||(failure==='network'&&value===walk))queueMicrotask(()=>this.onerror());
        else super.src=value;
      }
      decode(){return failure==='decode'&&this._src===walk?Promise.reject():Promise.resolve();}
    };
    await assets.retain('enemy-test',[walk]);
    assert.deepEqual(requests,failure==='none'?[walk]:[walk,backup],failure);
    assert.equal(assets.status(walk),failure==='both'?'failed':'ready');
    assets.release('enemy-test');
    assert.equal(assets.status(walk),'unrequested');
  }
  console.log('Asset manager: coalescing, fallback status, next-level preload and release passed');
}
run().catch(error=>{console.error(error);process.exitCode=1;});