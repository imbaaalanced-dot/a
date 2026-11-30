'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'../dist');
const mapSource=fs.readFileSync(path.join(root,'cdn-asset-map.js'),'utf8');
const managerSource=fs.readFileSync(path.join(root,'asset-manager.js'),'utf8');

function isCloudinary(url){try{return new URL(url).hostname==='res.cloudinary.com';}catch{return false;}}

function create(search,mode='success'){
  const requests=[],corsRequests=[];
  class ImageMock{
    constructor(){this.complete=false;this.naturalWidth=0;this.decoding='';this.crossOrigin=null;}
    set src(value){
      this._src=value;requests.push(value);corsRequests.push({url:value,cors:this.crossOrigin});
      queueMicrotask(()=>{
        this.complete=true;
        if(isCloudinary(value)&&mode==='network'){
          this.naturalWidth=0;this.onerror?.();return;
        }
        this.naturalWidth=64;this.onload?.();
      });
    }
    get src(){return this._src;}
    decode(){
      if(isCloudinary(this._src)&&mode==='decode')
        return Promise.reject(new Error('simulated CDN decode failure'));
      return Promise.resolve();
    }
  }
  const box={Image:ImageMock,Promise,Map,Set,Date,URLSearchParams,queueMicrotask,location:{search}};
  box.globalThis=box;vm.createContext(box);
  vm.runInContext(mapSource,box);vm.runInContext(managerSource,box);
  return {box,requests,corsRequests};
}
async function run(){
  const asset='assets/loading/kim-marcel-loading-v8.webp';
  let env=create('');
  assert.equal(env.box.TD2CdnMap.enabled,false,'CDN disabled by default');
  assert.deepEqual({...env.box.TD2CdnMap.resolve(asset)},{url:asset,fallback:null});
  let image=await env.box.DenkmalAssets.load(asset);
  assert.equal(image.src,asset,'default mode uses the local asset');
  assert.ok(env.requests.every(url=>!isCloudinary(url)));

  env=create('?td2Cdn=1');
  assert.equal(env.box.TD2CdnMap.enabled,true,'explicit query flag enables CDN');
  const expected=[
    ['assets/loading/kim-marcel-loading-v8.webp','v1795795543','td2/runtime/loading/kim-marcel-loading-v8'],
    ['assets/loading/kim-marcel-loading-v5.webp','v1795466831','td2/runtime/loading/kim-marcel-loading-v5'],
    ['assets/loading/gate.webp','v1795466833','td2/runtime/loading/gate'],
    ['assets/menu/memorial-yard-v4.webp?v=menu-v4a1','v1795466835','td2/runtime/menu/memorial-yard-v4'],
    ['assets/menu/memorial-yard-mobile-v4.webp?v=menu-v4a1','v1795466837','td2/runtime/menu/memorial-yard-mobile-v4'],
    ['assets/menu/crest-v4.webp?v=menu-v4a1','v1795466838','td2/runtime/menu/crest-v4']
  ];
  for(const [url,version,publicId] of expected){
    const resolved=env.box.TD2CdnMap.resolve(url);
    assert.equal(resolved.url,`https://res.cloudinary.com/xs5rd7mt/image/upload/${version}/${publicId}.webp`,url+' maps to the exact immutable Cloudinary version');
    assert.equal(resolved.fallback,url,'local fallback preserves the original logical URL');
  }
  const mapped=env.box.TD2CdnMap.resolve(asset);
  assert.match(mapped.url,/^https:\/\/res\.cloudinary\.com\/xs5rd7mt\/image\/upload\/v1795795543\/td2\/runtime\/loading\/kim-marcel-loading-v8\.webp$/);
  assert.equal(mapped.fallback,asset);
  image=await env.box.DenkmalAssets.load(asset);
  assert.match(image.src,/^https:\/\/res\.cloudinary\.com\//,'successful CDN response is retained');

  env=create('?td2Cdn=1','network');
  image=await env.box.DenkmalAssets.load(asset);
  assert.deepEqual(env.requests,[mapped.url,asset],'network failure retries exactly once from local file');
  assert.equal(image.src,asset);
  assert.equal(env.box.DenkmalAssets.status(asset),'ready');

  env=create('?td2Cdn=1','decode');
  image=await env.box.DenkmalAssets.load(asset);
  assert.deepEqual(env.requests,[mapped.url,asset],'decode failure also retries exactly once from local file');
  assert.equal(image.src,asset);
  assert.equal(env.box.DenkmalAssets.status(asset),'ready');
  const heven='assets/witten-heven/rest-kranz.webp?v=witten-heven-env1';
  env=create('?td2Cdn=1&td2HevenCompact=1');
  image=await env.box.DenkmalAssets.load(heven);
  assert.equal(env.corsRequests[0].cors,'anonymous','CORS is set before CDN src');
  assert.match(image.src,/c_limit,w_320/);
  env=create('?td2Cdn=1&td2HevenCompact=1','network');
  image=await env.box.DenkmalAssets.load(heven);
  assert.equal(image.src,heven);assert.equal(env.corsRequests.length,2);
  env=create('');await env.box.DenkmalAssets.load(heven);
  assert.equal(env.corsRequests[0].cors,null,'local default remains unchanged');
  console.log('CDN asset map: opt-in, immutable URL, local default, network and decode fallback passed');
}
run().catch(error=>{console.error(error);process.exitCode=1;});
