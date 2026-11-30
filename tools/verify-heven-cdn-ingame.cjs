'use strict';
// Run actual Heven gameplay with compact CDN sprites or a blocked CDN.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../dist');
const output=process.env.TD2_CDN_QA_OUT||'/tmp/td2-cdn-pilot-browser';
const required=['monument-heven-style2.webp','boss-pfeilerwaechter-v1.webp'];
const map=fs.readFileSync(path.join(root,'cdn-asset-map.js'),'utf8');
const mapped=[...map.matchAll(/'assets\/witten-heven\/([^']+\.webp)':\{version:/g)].map(m=>m[1]);
assert.equal(mapped.length,19,'reviewed Heven asset map');
const art=fs.readFileSync(path.join(root,'witten-heven-art.js'),'utf8');
// The CDN map retains optional legacy assets; assert only current renderer sprites.
const activeMapped=mapped.filter(name=>art.includes(name));
assert.ok(activeMapped.length>0,'current Heven renderer references mapped sprites');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg','.mp4':'video/mp4'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const file=path.resolve(root,'.'+pathname);
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(file,(err,data)=>{res.writeHead(err?404:200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(err?'missing':data);});
});
(async()=>{
 fs.mkdirSync(output,{recursive:true});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({headless:true,executablePath:process.env.TD2_CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader']});
 const results=[];
 try{
  for(const blocked of (process.env.TD2_HEVEN_BLOCKED_ONLY==='1'?[true]:[false,true])){
   const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
   if(blocked)await context.route('https://res.cloudinary.com/**/td2/runtime/witten-heven/**',route=>route.abort('internetdisconnected'));
   await context.route('https://fonts.googleapis.com/**',route=>route.fulfill({status:200,contentType:'text/css',body:'/* app fallback fonts */'}));
   const page=await context.newPage(),errors=[],requests=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('request',r=>{if(r.url().includes('/witten-heven/'))requests.push(r.url());});
   await page.addInitScript(()=>{
    const original=CanvasRenderingContext2D.prototype.drawImage;
    globalThis.hevenImageDraws=new Map();
    CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
     const result=original.call(this,image,...args);
     if(this.canvas.id==='game'&&image instanceof HTMLImageElement&&image.src.includes('/witten-heven/')){
      const name=new URL(image.src).pathname.split('/').pop();
      hevenImageDraws.set(name,{name,src:image.currentSrc||image.src,width:image.naturalWidth,height:image.naturalHeight});
     }
     return result;
    };
   });
   await page.goto(`http://127.0.0.1:${server.address().port}/index.html?td2Cdn=1&td2HevenCompact=1`,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>!!globalThis.DenkmalTestHooks);
   await page.locator('#td2Loading').waitFor({state:'detached',timeout:60000});
   await page.evaluate(()=>{DenkmalLevels.completeLevel7();DenkmalTestHooks.startGame(7);const g=DenkmalTestHooks.getGame();g.wave=DenkmalCampaign20.chapter(7).lastWave;DenkmalTestHooks.endWave();});
   await page.locator('#nextLevelBtn').click();
   await page.waitForFunction(()=>DenkmalTestHooks.getGame().level===8&&DenkmalTestHooks.getState()==='playing');
   await page.evaluate(()=>{
    const t=DenkmalTestHooks,g=t.getGame();
    g.hero.hp=g.hero.maxHp=g.monument.hp=g.monument.maxHp=1e9;
    g.wave=DenkmalCampaign20.chapter(8).lastWave;t.spawnEnemy('boss');
    const boss=g.enemies.find(e=>e.type==='boss');if(!boss)throw Error('boss fixture missing');
    boss.x=g.monument.x+80;boss.y=g.monument.y+100;boss.speed=0;
   });
   await page.waitForFunction(names=>names.every(name=>hevenImageDraws.has(name)),activeMapped,{timeout:60000});
   const draws=await page.evaluate(()=>{
    const ctx=document.querySelector('#game').getContext('2d');
    ctx.getImageData(0,0,1,1); // Throws if any source taints the real game canvas.
    return [...hevenImageDraws.values()];
   });
   for(const name of required)assert.ok(draws.some(d=>d.name===name),'game draws '+name);
   for(const name of activeMapped)assert.ok(draws.some(d=>d.name===name),'active mapped sprite drawn in game: '+name);
   for(const d of draws.filter(d=>mapped.includes(d.name))){
    const cloud=new URL(d.src).hostname==='res.cloudinary.com';
    assert.equal(cloud,!blocked,'game draw source for '+d.name);
    if(!blocked)assert.match(d.src,/\/c_limit,w_\d+\/f_webp\//,'compact source '+d.name);
    assert.ok(requests.some(u=>{const parsed=new URL(u);return parsed.hostname==='res.cloudinary.com'&&parsed.pathname.endsWith('/'+d.name);}), 'CDN requested '+d.name);
   }
   for(const d of draws.filter(d=>!mapped.includes(d.name)))assert.equal(new URL(d.src).hostname,'127.0.0.1','unmapped sprite stays local: '+d.name);
   assert.deepEqual(errors,[],'no uncaught game errors');
   results.push({blocked,draws,requests,physicalAndroidTested:false});await context.close();
  }
  fs.writeFileSync(path.join(output,'heven-ingame-results.json'),JSON.stringify(results,null,2));
  console.log(JSON.stringify({chromium:browser.version(),scenarios:results.map(r=>({blocked:r.blocked,drawn:r.draws.map(d=>d.name)})),physicalAndroidTested:false}));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
