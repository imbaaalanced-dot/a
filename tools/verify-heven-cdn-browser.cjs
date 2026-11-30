'use strict';
// Exercises the actual asset manager, decoding and canvas readback in Chromium.
// The blocked case models an unavailable CDN while the local game origin works;
// it does not claim that a fresh game load works fully offline.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../dist');
const output=process.env.TD2_CDN_QA_OUT||'/tmp/td2-cdn-pilot-browser';
const source=fs.readFileSync(path.join(root,'cdn-asset-map.js'),'utf8');
const assets=[...source.matchAll(/'((?:assets\/witten-heven\/)[^']+\.webp)':\{version:'([^']+)',compact:'([^']+)'\}/g)]
  .map(([,url,version,compact])=>({url,version,compact}));
assert.equal(assets.length,19,'all reviewed Heven routes must be tested');
const mime={'.js':'text/javascript','.webp':'image/webp'};
const html='<!doctype html><html><body><script src="/cdn-asset-map.js"></script><script src="/asset-manager.js"></script></body></html>';
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(pathname==='/test.html'){res.writeHead(200,{'Content-Type':'text/html'}).end(html);return;}
 const file=path.resolve(root,'.'+pathname);
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(file,(err,data)=>{res.writeHead(err?404:200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(err?'missing':data);});
});
(async()=>{
 fs.mkdirSync(output,{recursive:true});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({headless:true,executablePath:process.env.TD2_CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader']});
 const results=[];
 try{
  const scenarios=process.env.TD2_HEVEN_BLOCKED_ONLY==='1'?['blocked']:['default','compact','blocked'];
  for(const scenario of scenarios){
   const context=await browser.newContext(),page=await context.newPage(),requests=[];
   if(scenario==='blocked')await context.route('https://res.cloudinary.com/**',route=>route.abort('internetdisconnected'));
   page.on('request',request=>requests.push(request.url()));
   const query=scenario==='default'?'':'?td2Cdn=1&td2HevenCompact=1';
   await page.goto(`http://127.0.0.1:${server.address().port}/test.html${query}`);
   const decoded=await page.evaluate(async assets=>{
    const result=[];
    for(const asset of assets){
     const logical=asset.url+'?v=qa',img=await DenkmalAssets.load(logical);
     if(!img||!img.naturalWidth)throw Error('Image failed to decode: '+logical);
     const canvas=document.createElement('canvas');canvas.width=canvas.height=32;
     const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,32,32);
     let readable=false;try{readable=ctx.getImageData(0,0,32,32).data.some((v,i)=>i%4===3&&v>0);}catch{}
     result.push({logical,src:img.currentSrc||img.src,width:img.naturalWidth,height:img.naturalHeight,readable});
    }
    return result;
   },assets);
   assert.equal(decoded.length,assets.length);
   for(let i=0;i<assets.length;i++){
    const asset=assets[i],image=decoded[i],cloud=new URL(image.src).hostname==='res.cloudinary.com';
    assert.ok(image.readable,'canvas readback and visible alpha: '+asset.url);
    assert.equal(cloud,scenario==='compact','loaded source for '+asset.url);
    if(scenario==='compact'){
     assert.ok(image.src.includes('/'+asset.compact+'/'+asset.version+'/'),'immutable compact URL: '+asset.url);
     const limit=Number(asset.compact.match(/w_(\d+)/)[1]);assert.ok(image.width<=limit,'compact width: '+asset.url);
    }
    const matches=requests.filter(url=>new URL(url).pathname.endsWith('/'+asset.url.slice('assets/'.length)));
    assert.equal(matches.length,scenario==='blocked'?2:1,'CDN/local request count: '+asset.url);
   }
   results.push({scenario,decoded,physicalAndroidTested:false});await context.close();
  }
  fs.writeFileSync(path.join(output,'heven-cdn-results.json'),JSON.stringify(results,null,2));
  console.log(JSON.stringify({chromium:browser.version(),scenarios:results.map(r=>r.scenario),assets:assets.length,physicalAndroidTested:false}));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
