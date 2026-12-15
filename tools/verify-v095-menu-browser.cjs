/* Real menu navigation, save isolation and responsive UI; no simulated device claim. */
'use strict';
const {chromium}=require('playwright');
const {captureScreenshot}=require('./browser-screenshot.cjs');
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.env.TD2_MENU_ROOT||path.join(__dirname,'../dist'));
const baseline=process.env.TD2_MENU_BASELINE_ROOT&&path.resolve(process.env.TD2_MENU_BASELINE_ROOT);
const out=process.env.TD2_MENU_OUT||'/tmp/td2-v095-qa';
const remote=process.env.TD2_MENU_URL;
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),before=pathname.startsWith('/before/')&&baseline;
 const base=before?baseline:root,file=path.resolve(base,'.'+(before?pathname.slice(7):pathname));
 if(!file.startsWith(base+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(file,(e,data)=>{res.writeHead(e?404:200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(e?'missing':data);});
});
(async()=>{
 fs.mkdirSync(out,{recursive:true});if(!remote)await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url=remote||`http://127.0.0.1:${server.address().port}/index.html`,origin=new URL(url).origin;
 let browser=null;
 // This Canvas 2D suite uses software compositing without the SwiftShader GPU path.
 const launch=()=>chromium.launch({headless:true,executablePath:process.env.TD2_CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const results=[],captures=[];
 async function ready(page){await page.waitForFunction(()=>window.DenkmalTestHooks&&!document.getElementById('td2Loading'),null,{timeout:45000});}
 async function capture(page,name){captures.push(await captureScreenshot(page,path.join(out,name+'.png')));}
 async function swipe(page,dx,dy){await page.locator('.level-gallery').evaluate((list,{dx,dy})=>{
  const touch=new Touch({identifier:1,target:list,clientX:240,clientY:120});
  list.dispatchEvent(new TouchEvent('touchstart',{touches:[touch],changedTouches:[touch],bubbles:true}));
  const end=new Touch({identifier:1,target:list,clientX:240+dx,clientY:120+dy});
  list.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[end],bubbles:true}));
 },{dx,dy});}
 try{
  for(const width of [320,360,412,480,1280]){
   // Use a fresh Chromium/GPU process per viewport to bound reuse across captures.
   browser=await launch();
   const mobile=width<700,height=mobile?800:900;
   const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,reducedMotion:'reduce'});
   await context.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:'/* Exercise app fallback fonts. */'}));
   if(baseline&&!remote){const before=await context.newPage();await before.goto(new URL('/before/index.html',url).href,{waitUntil:'domcontentloaded'});await ready(before);await capture(before,`${width}-before-home`);await before.locator('#menuCampaignBtn').click();await capture(before,`${width}-before-gallery`);await before.close();}
   const page=await context.newPage(),errors=[],failed=[];
   page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&new URL(r.url()).origin===origin)failed.push(r.url());});
   await page.addInitScript(()=>{window.__v095NativeStorage=localStorage;localStorage.setItem('__v095-live-sentinel','live');localStorage.setItem('td2-v4-intro-tutorial','done');});
   await page.goto(url,{waitUntil:'domcontentloaded'});await ready(page);await capture(page,`${width}-after-home`);
   const isolated=await page.evaluate(()=>localStorage!==window.__v095NativeStorage);
   assert.equal(isolated,true,'this test must run against the staged isolated preview');
   const rawProfile=await page.evaluate(()=>{const s=window.__v095NativeStorage;return Array.from({length:s.length},(_,i)=>s.key(i)).filter(k=>!k.startsWith('td2-preview-v095:')).sort().map(k=>[k,s.getItem(k)]);});
   await page.locator('#menuCampaignBtn').click();
   await page.getByRole('button',{name:'Kampagnenkarte',exact:true}).waitFor();
   assert.equal(await page.locator('#menuHomeActions').isVisible(),false,'home actions are hidden in campaign');
   assert.equal(await page.locator('.level-gallery').evaluate(n=>n.classList.contains('world-map')),true);
   assert.equal(await page.locator('#level3Btn').getAttribute('aria-label'),'Herdecke, gesperrt');
   assert.equal(await page.locator('#level3Btn .level-gallery-visual img').count(),0);
   await page.locator('#startBtn').scrollIntoViewIfNeeded();
   const layout=await page.locator('#campaignMenu').evaluate(n=>({client:n.clientWidth,scroll:n.scrollWidth}));
   assert.ok(layout.scroll<=layout.client+1,`${width}: no horizontal overflow`);
   const nodes=await page.locator('.world-map .map-card').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {id:n.id,x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};}));
   console.log('MAP_TARGETS '+JSON.stringify({width,nodes}));
   await capture(page,`${width}-after-map`);
   assert.ok(nodes.every(n=>n.width>=44&&n.height>=44),`${width}: 44px map touch targets`);
   for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
    const a=nodes[i],b=nodes[j];assert.ok(Math.min(a.right,b.right)-Math.max(a.x,b.x)<=1||Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)<=1,`${width}: overlapping nodes ${a.id}/${b.id}`);
   }
   await page.locator('#startBtn')[mobile?'tap':'click']();
   assert.equal(await page.evaluate(()=>DenkmalTestHooks.getState()),'start','node selection does not start gameplay');
   await capture(page,`${width}-after-detail`);
   await page.keyboard.press('KeyI');await page.keyboard.press('Escape');
   assert.equal(await page.locator('#inventoryScreen').evaluate(n=>n.classList.contains('hidden')),true,'Escape closes foreground inventory');
   assert.equal(await page.locator('.world-map-detail').evaluate(n=>n.hidden),false,'details survive inventory overlay');
   await page.waitForFunction(()=>!history.state?.__td2InventoryOverlay);
   await page.goBack();await page.waitForFunction(()=>document.querySelector('.world-map-detail').hidden);
   assert.equal(await page.evaluate(()=>document.activeElement.id),'startBtn');
   await page.getByRole('button',{name:'Levelgalerie',exact:true})[mobile?'tap':'click']();
   assert.equal(await page.locator('.level-gallery .map-card:not([hidden])').count(),4);
   await swipe(page,-90,220);assert.equal(await page.locator('#startBtn').evaluate(n=>n.hidden),false,'vertical scroll keeps page');
   await swipe(page,-160,4);assert.equal(await page.locator('#level5Btn').evaluate(n=>n.hidden),false,'horizontal swipe advances');
   await page.getByRole('button',{name:'Vorherige Levelseite'}).click();await capture(page,`${width}-after-gallery`);
   assert.equal(await page.locator('#startBtn .level-gallery-city').isVisible(),true);
   assert.equal(await page.locator('#startBtn .level-gallery-state').isVisible(),true);
   await page.locator('#startBtn').click();await page.locator('#menuBackBtn').click();
   assert.equal(await page.locator('#campaignMenu').evaluate(n=>n.hidden),false,'first Back returns to selection');
   await page.locator('#menuBackBtn').click();await page.locator('#menuCharacterBtn').click();
   await page.locator('#chooseKim').click();await page.locator('#collectionBtn').click();
   await page.locator('#inventoryClose').click();
   assert.equal(await page.locator('#heroMenu').evaluate(n=>n.hidden),false,'inventory returns to hero selection');
   await page.locator('#menuBackBtn').click();await page.locator('#menuOptionsBtn').click();
   for(const id of ['menuSoundBtn','menuGraphicsBtn','menuZoomBtn']){const text=await page.locator('#'+id).textContent();await page.locator('#'+id).click();assert.notEqual(await page.locator('#'+id).textContent(),text,id+' works');}
   await page.locator('#menuBackBtn').click();await page.locator('#menuCampaignBtn').click();await page.locator('#startBtn').click();
   await page.getByRole('button',{name:'Level starten',exact:true}).click();
   // The first monument is requested on entry. Wait for the actual next screen.
   await page.locator('#storyContinue:visible, #tutorialSkip:visible').first().waitFor({state:'visible',timeout:20000});
   if(await page.locator('#storyContinue').isVisible())await page.locator('#storyContinue').click();
   await page.locator('#tutorialSkip').waitFor({state:'visible',timeout:15000});await page.locator('#tutorialSkip').click();
   await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing',null,{timeout:15000});
   assert.equal(await page.evaluate(()=>DenkmalTestHooks.getGame().hero.character),'kim');
   await capture(page,`${width}-after-gameplay`);
   if(mobile){await page.locator('#hudMenu summary').click();await page.locator('#menuPauseBtn').click();}
   else await page.locator('#pauseBtn').click();
   assert.equal(await page.evaluate(()=>DenkmalTestHooks.getState()),'paused','visible pause route works');
   await page.locator('#pauseMenuBtn').click();
   if(isolated)assert.deepEqual(await page.evaluate(()=>{const s=window.__v095NativeStorage;return Array.from({length:s.length},(_,i)=>s.key(i)).filter(k=>!k.startsWith('td2-preview-v095:')).sort().map(k=>[k,s.getItem(k)]);}),rawProfile,'preview preserves live data');
   assert.deepEqual(errors,[],`${width}: no JavaScript errors`);assert.deepEqual(failed,[],`${width}: no missing local assets`);
   results.push({width,touchEmulation:mobile,isolatedStorage:isolated,layout,nodes,errors,failed});
   console.log('MENU_VIEWPORT_PASS '+width);await context.close();await browser.close();browser=null;
   fs.writeFileSync(path.join(out,'progress.json'),JSON.stringify({results,captures},null,2));
  }
  browser=await launch();
  // Deliberately missing gallery artwork must leave confirmation and back usable.
  const context=await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await context.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:''}));
  const page=await context.newPage();await page.route('**/assets/menu/level-gallery/level-*.webp*',r=>r.abort('failed'));
  await page.goto(url,{waitUntil:'domcontentloaded'});await ready(page);await page.locator('#menuCampaignBtn').click();await page.locator('#startBtn').click();
  await page.locator('.level-detail-art-status').filter({hasText:'Vorschau nicht verfügbar'}).waitFor();
  assert.equal(await page.getByRole('button',{name:'Level starten',exact:true}).isEnabled(),true);
  await capture(page,'360-art-failure');await page.getByRole('button',{name:'Zur Karte',exact:true}).click();await context.close();
  const result={chromium:browser.version(),physicalAndroidTested:false,remoteUrl:remote||null,results,captures,missingArtworkFallback:true};
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 }finally{await browser?.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
