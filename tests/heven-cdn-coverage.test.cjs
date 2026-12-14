'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');
const check=(condition,message)=>{if(!condition)throw Error(message);};
const manifest={
  "assets/witten-heven/baum1-herbst.webp": {
    "version": "v1795907457",
    "sha256": "0cea9a2c8970ac16b41b7ffb7d10ca9e3c8ccd1bf13bfbf886e8ac5a9cf6b7c3",
    "bytes": 201848,
    "width": 1024,
    "height": 796
  },
  "assets/witten-heven/baum3-tanne.webp": {
    "version": "v1795907453",
    "sha256": "55f893f881b7d2cd2da92e404cb3642990b9e724f2d0cc8aa2551d135371ce7a",
    "bytes": 182736,
    "width": 1024,
    "height": 1195
  },
  "assets/witten-heven/baum4-tanne-klein.webp": {
    "version": "v1795907470",
    "sha256": "61ebde73d069c1eaf9d3161fb58c9665e9715bc042c7b08684c840ddb93b573f",
    "bytes": 100654,
    "width": 768,
    "height": 1075
  },
  "assets/witten-heven/baum5-birke.webp": {
    "version": "v1795907462",
    "sha256": "fc8cc69705d1cdd13276235345bc83aed144f6be3f5c7148ef587e3d1370bfc4",
    "bytes": 291268,
    "width": 1024,
    "height": 717
  },
  "assets/witten-heven/boss-pfeilerwaechter-v1.webp": {
    "version": "v1795907432",
    "sha256": "50084263e060e0214d7c6e91c44ea03326ca7b7e1dedf79d0093c021b62a34d7",
    "bytes": 73034,
    "width": 1024,
    "height": 775
  },
  "assets/witten-heven/busch-efeu.webp": {
    "version": "v1795907465",
    "sha256": "57f4cc34809de01962280f051ad681ade1f1200deedef0061c184efdbeced7bb",
    "bytes": 52582,
    "width": 768,
    "height": 439
  },
  "assets/witten-heven/busch-gras.webp": {
    "version": "v1795907497",
    "sha256": "c420ecc7517bd913c481da5527fcaa06ca46bbe62fd64d082702d48286996369",
    "bytes": 70696,
    "width": 768,
    "height": 614
  },
  "assets/witten-heven/gedenkwand-neutral.webp": {
    "version": "v1795907436",
    "sha256": "521f813c3cba6789728a7cc56a87341ed690c5ca5bd6027d48999180607b1c37",
    "bytes": 82330,
    "width": 1024,
    "height": 1024
  },
  "assets/witten-heven/mauer-felsen.webp": {
    "version": "v1795907482",
    "sha256": "dbae2d4553d097ec5509bb43d0ca6a4b900c9f2fc81c89f8a26cf4f7cb0ba820",
    "bytes": 98946,
    "width": 1024,
    "height": 683
  },
  "assets/witten-heven/mauer-gebogen-mitte.webp": {
    "version": "v1795907191",
    "sha256": "c979aff68a5b4fc9bbbb2df4d12e719b3dfd3db0c9f46a7302112c43e90c0bf8",
    "bytes": 61908,
    "width": 1024,
    "height": 473
  },
  "assets/witten-heven/monument-heven-style2.webp": {
    "version": "v1795907428",
    "sha256": "e4b32ad3f2c69ba8ceb6e012881d2822041c43f99e98064a649a3b6f3897e6c2",
    "bytes": 176908,
    "width": 1024,
    "height": 1536
  },
  "assets/witten-heven/rest-bank-stein.webp": {
    "version": "v1795907195",
    "sha256": "e156c1e22c4de5bdb07e9c8f0c8c651376498ce270564f106efa40378774c660",
    "bytes": 22456,
    "width": 768,
    "height": 512
  },
  "assets/witten-heven/rest-busch-gruen.webp": {
    "version": "v1795907199",
    "sha256": "1002b7ef0d07decf997efb713b1958d834bd0e275bb83dce3513434790e6d99b",
    "bytes": 100842,
    "width": 768,
    "height": 768
  },
  "assets/witten-heven/rest-felsen-gross.webp": {
    "version": "v1795907485",
    "sha256": "6229c5a9a0899639487d2eb3306d16d697a2c2133877d3650801f6552ff47ded",
    "bytes": 112238,
    "width": 1024,
    "height": 1024
  },
  "assets/witten-heven/rest-felsen-klein.webp": {
    "version": "v1795907493",
    "sha256": "71be00adbc27250cf0f8936d209c762c88a3a3b3a79b354c1eda9cdd945e91f5",
    "bytes": 83038,
    "width": 768,
    "height": 960
  },
  "assets/witten-heven/rest-kranz.webp": {
    "version": "v1795907204",
    "sha256": "997c68dddd44855fc4b777f8d08c3b0371ad6d8e7eb3fbbbdc5b6d533daab91f",
    "bytes": 68640,
    "width": 768,
    "height": 640
  },
  "assets/witten-heven/rest-laterne.webp": {
    "version": "v1795907439",
    "sha256": "e4bfb5341deb211a6b73268871e91c9e75df288631d9f19205362783249a087e",
    "bytes": 36912,
    "width": 640,
    "height": 1067
  },
  "assets/witten-heven/rest-pflanzkasten.webp": {
    "version": "v1795907443",
    "sha256": "071460f0a7bc253b1a1b2745d21b1387bb51f2165a78390877c976f1bbc5a48f",
    "bytes": 50024,
    "width": 768,
    "height": 614
  },
  "assets/witten-heven/rest-schale-flamme.webp": {
    "version": "v1795907489",
    "sha256": "59bf8a20b320e02a104eff2d1d102017a243eaca9ba525dcd8007e5ca8320b13",
    "bytes": 38300,
    "width": 768,
    "height": 768
  }
};
const compact={
  "assets/witten-heven/baum1-herbst.webp": {
    "width": 768,
    "height": 597,
    "bytes": 111828,
    "transformation": "c_limit,w_768/f_webp"
  },
  "assets/witten-heven/baum3-tanne.webp": {
    "width": 640,
    "height": 747,
    "bytes": 73386,
    "transformation": "c_limit,w_640/f_webp"
  },
  "assets/witten-heven/baum4-tanne-klein.webp": {
    "width": 512,
    "height": 717,
    "bytes": 46466,
    "transformation": "c_limit,w_512/f_webp"
  },
  "assets/witten-heven/baum5-birke.webp": {
    "width": 768,
    "height": 538,
    "bytes": 169510,
    "transformation": "c_limit,w_768/f_webp"
  },
  "assets/witten-heven/boss-pfeilerwaechter-v1.webp": {
    "width": 640,
    "height": 484,
    "bytes": 27280,
    "transformation": "c_limit,w_640/f_webp"
  },
  "assets/witten-heven/busch-efeu.webp": {
    "width": 384,
    "height": 220,
    "bytes": 15360,
    "transformation": "c_limit,w_384/f_webp"
  },
  "assets/witten-heven/busch-gras.webp": {
    "width": 384,
    "height": 307,
    "bytes": 19392,
    "transformation": "c_limit,w_384/f_webp"
  },
  "assets/witten-heven/gedenkwand-neutral.webp": {
    "width": 384,
    "height": 384,
    "bytes": 14006,
    "transformation": "c_limit,w_384/f_webp"
  },
  "assets/witten-heven/mauer-felsen.webp": {
    "width": 512,
    "height": 342,
    "bytes": 25496,
    "transformation": "c_limit,w_512/f_webp"
  },
  "assets/witten-heven/mauer-gebogen-mitte.webp": {
    "width": 512,
    "height": 237,
    "bytes": 16466,
    "transformation": "c_limit,w_512/f_webp"
  },
  "assets/witten-heven/monument-heven-style2.webp": {
    "width": 768,
    "height": 1152,
    "bytes": 97660,
    "transformation": "c_limit,w_768/f_webp"
  },
  "assets/witten-heven/rest-bank-stein.webp": {
    "width": 320,
    "height": 213,
    "bytes": 4706,
    "transformation": "c_limit,w_320/f_webp"
  },
  "assets/witten-heven/rest-busch-gruen.webp": {
    "width": 384,
    "height": 384,
    "bytes": 27162,
    "transformation": "c_limit,w_384/f_webp"
  },
  "assets/witten-heven/rest-felsen-gross.webp": {
    "width": 512,
    "height": 512,
    "bytes": 27996,
    "transformation": "c_limit,w_512/f_webp"
  },
  "assets/witten-heven/rest-felsen-klein.webp": {
    "width": 384,
    "height": 480,
    "bytes": 22594,
    "transformation": "c_limit,w_384/f_webp"
  },
  "assets/witten-heven/rest-kranz.webp": {
    "width": 320,
    "height": 267,
    "bytes": 16134,
    "transformation": "c_limit,w_320/f_webp"
  },
  "assets/witten-heven/rest-laterne.webp": {
    "width": 256,
    "height": 427,
    "bytes": 8184,
    "transformation": "c_limit,w_256/f_webp"
  },
  "assets/witten-heven/rest-pflanzkasten.webp": {
    "width": 320,
    "height": 256,
    "bytes": 9996,
    "transformation": "c_limit,w_320/f_webp"
  },
  "assets/witten-heven/rest-schale-flamme.webp": {
    "width": 320,
    "height": 320,
    "bytes": 8478,
    "transformation": "c_limit,w_320/f_webp"
  }
};
function run(){
 for(const [key,entry] of Object.entries(manifest)){
  const hash=crypto.createHash('sha256').update(fs.readFileSync('dist/'+key)).digest('hex');
  check(hash===entry.sha256,'CDN reference differs from local original '+key);
 }
 const ctx=new Proxy({createRadialGradient(){return {addColorStop(){}}}},{get:(o,k)=>o[k]||(()=>{})});
 const requested=new Set();
 const box={location:{search:'?td2Cdn=1'},document:{createElement(){return {getContext:()=>ctx}}},DenkmalAssets:{retain(group,urls){urls.forEach(u=>requested.add(u))},ready(){return null},release(){}}};
 for(const file of ['persisted-state.js','levels.js','cdn-asset-map.js','witten-heven-art.js'])new Function('globalThis','document','localStorage','URLSearchParams',fs.readFileSync('dist/'+file,'utf8'))(box,box.document,undefined,URLSearchParams);
 for(const mode of ['campaign','endless']){
  box.DenkmalLevels.configureHeven(mode);requested.clear();
  const art=box.DenkmalWittenHevenArt,level=box.DenkmalLevels.levels[8],center=box.DenkmalLevels.center;
  art.release();art.drawGround(ctx,level);art.drawMonument(ctx,center);art.drawBoss(ctx,center);
  // Check the actual courtyard, its fallbacks and the current set of environment sprites.
  const paths=new Set([...requested].map(url=>url.split('?')[0]));
  for(const name of [
   'denkmal-anlage-v3','treppe-heven-v2','monument-heven-style2','boss-pfeilerwaechter-v1',
   'busch-kugel','busch-efeu','rest-busch-gruen','busch-farn','rest-laub','busch-gras','rest-efeu',
   'baum1-herbst','rest-felsen-gross','mauer-felsen','rest-felsen-klein',
   'gedenkwand-neutral','mauer-gebogen-mitte','mauer-gebogen-links'
  ])check(paths.has('assets/witten-heven/'+name+'.webp'),'missing runtime asset in '+mode+': '+name);
  for(const url of requested){
   const key=url.split('?')[0],entry=manifest[key];
   if(!entry){const local=box.TD2CdnMap.resolve(url);check(local.url===url&&local.fallback===null,'unmapped asset must remain local '+key);continue;}
   const id='td2/runtime/'+key.slice(7).replace(/\.webp$/,'');
   const result=box.TD2CdnMap.resolve(url);
   check(result.url==='https://res.cloudinary.com/xs5rd7mt/image/upload/'+entry.version+'/'+id+'.webp','missing immutable CDN route '+key);
   check(result.fallback===url,'local fallback preserves version '+key);
  }
  art.release();
 }
 // Compact delivery is explicit and must never change original CDN or local routes.
 for(const search of ['', '?td2HevenCompact=1','?td2Cdn=1','?td2Cdn=1&td2HevenCompact=1']){
  box.location.search=search;
  new Function('globalThis','URLSearchParams',fs.readFileSync('dist/cdn-asset-map.js','utf8'))(box,URLSearchParams);
  for(const [key,entry] of Object.entries(compact)){
   const logical=key+'?v=fixture',r=box.TD2CdnMap.resolve(logical);
   if(!search.includes('td2Cdn=1')){check(r.url===logical&&r.fallback===null,'local unchanged');continue;}
   check(r.fallback===logical,'compact local fallback unchanged');
   check(r.url.includes('/'+entry.transformation+'/')===search.includes('td2HevenCompact=1'),'compact flag isolation '+key);
  }
 }
 console.log('Heven CDN coverage: reviewed routes and unmapped local assets in both modes, immutable versions and local fallback');
}
run();
