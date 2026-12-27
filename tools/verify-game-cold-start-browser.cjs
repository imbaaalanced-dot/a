/* Player-menu startup with material responses held or failed; no manual loader/reset calls. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=process.env.TD2_ENVIRONMENT_ROOT||path.resolve(__dirname,'../dist');
const output=process.env.TD2_COLD_START_OUT||'/tmp/td2-game-cold-start';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.json':'application/json'};
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(file,(err,data)=>{res.writeHead(err?404:200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(err?'missing':data);});
});
(async()=>{
 fs.mkdirSync(output,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,executablePath:process.env.TD2_CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader']});
 const results=[];
 // Capturing the real game Canvas avoids a flaky page-wide compositor readback
 // under SwiftShader; the gameplay scene itself remains the pixel evidence.
 async function captureGameCanvas(page,name,stage){
   const snap=await page.evaluate(()=>{
     const canvas=document.querySelector('canvas#game');
     if(!canvas||canvas.width<32||canvas.height<32)throw Error('gameplay canvas missing');
     return {width:canvas.width,height:canvas.height,
       png:canvas.toDataURL('image/png').split(',')[1]};
   });
   const bytes=Buffer.from(snap.png,'base64');
   assert.ok(bytes.length>4096,name+' '+stage+' canvas suspiciously blank');
   fs.writeFileSync(path.join(output,name+'-'+stage+'.png'),bytes);
   return {width:snap.width,height:snap.height,bytes:bytes.length};
 }
 try{
  for(const mobile of [false,true])for(const fail of [false,true]){
   const context=await browser.newContext({viewport:mobile?{width:412,height:915}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
   const page=await context.newPage(),errors=[],failed=[];let requested=0,release;
   const held=new Promise(resolve=>{release=resolve;});
   page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push({url:r.url(),error:r.failure()?.errorText}));
   // Screenshot timing must not depend on a third-party font CDN. Exercise the
   // existing app fallback fonts while keeping all local game requests real.
   await page.route('https://fonts.googleapis.com/**',route=>route.fulfill({status:200,contentType:'text/css',body:'/* QA: use existing fallback fonts. */'}));
   await page.route('**/assets/reference-ground-v3/*.webp*',async route=>{requested++;await held;if(fail)await route.abort('failed');else await route.continue();});
   await page.goto(`http://127.0.0.1:${server.address().port}/index.html`,{waitUntil:'domcontentloaded'});
   await page.locator('#languageChoice button[lang=en]').click();
   await page.locator('#td2Loading').waitFor({state:'detached',timeout:45000});
   assert.equal(await page.evaluate(()=>Style2Maps.stats().builds),0,'no map built behind menu');
   assert.equal(requested,0,'no terrain downloads before selecting a level');
   // The legacy terrain fixture is no longer a selectable campaign destination.
   // verify-portrait-menu-browser covers the actual Westhofen start button.
   // Observe the cover inside the page. A delayed Playwright round trip between
   // assertions must not straddle the production loader's 10 s fallback.
   try{
    const pending=await page.evaluate(async()=>{
      DenkmalTestHooks.startGame(1,'campaign');
      const status=()=>document.querySelector('#td2LoadStatus')?.textContent;
      const start=performance.now();
      while(!status()?.includes('Preparing map')&&performance.now()-start<9000)
        await new Promise(resolve=>setTimeout(resolve,25));
      await new Promise(resolve=>setTimeout(resolve,300));
      return {caption:status(),builds:Style2Maps.stats().builds,state:DenkmalTestHooks.getState()};
    });
    assert.match(pending.caption,/Preparing map/);
    assert.ok(requested>0,'map selection schedules terrain immediately');
    assert.equal(pending.builds,0,'never bake placeholder terrain');
    assert.equal(pending.state,'start');
   }finally{release();}
   await page.locator('#storyContinue:visible, #tutorialSkip:visible').first().waitFor({state:'visible',timeout:20000});
   if(await page.locator('#storyContinue').isVisible())await page.locator('#storyContinue').click();
   await page.locator('#tutorialSkip').waitFor({state:'visible',timeout:10000});
   await page.locator('#tutorialSkip').click();
   await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing'&&Style2Maps.stats().activeLevel===1);
   const snapshot=()=>page.evaluate(()=>{const g=DenkmalTestHooks.getGame();return {level:g.level,state:DenkmalTestHooks.getState(),hero:{x:g.hero.x,y:g.hero.y},loaded:TD2GroundV3.loadedCount,revision:TD2GroundV3.revision,maps:Style2Maps.stats()};});
   await page.waitForFunction(expected=>Style2Maps.stats().builds>=expected,1,{polling:200,timeout:15000});
   const before=await snapshot();assert.equal(requested,9,'entering level one must request V3 without prewarming');assert.equal(before.loaded,fail?0:9);
   assert.equal(before.maps.builds,1,'one initial build, including offline fallback');
   await page.locator('#game').focus();
   await page.keyboard.down('ArrowRight');
   try{await page.waitForFunction(p=>{const h=DenkmalTestHooks.getGame().hero;return Math.hypot(h.x-p.x,h.y-p.y)>2;},before.hero,{polling:100,timeout:5000});}
   catch(error){const diagnostic={mobile,fail,requested,before,after:await snapshot(),errors,failed,focus:await page.evaluate(()=>({active:document.activeElement?.id,hidden:document.hidden,appInert:document.getElementById('app')?.inert,canvasInert:document.getElementById('game')?.inert,visibility:document.visibilityState}))};fs.writeFileSync(path.join(output,`${mobile?'touch':'desktop'}-${fail?'failed':'delayed'}-movement-timeout.json`),JSON.stringify(diagnostic,null,2));console.error('Cold-start movement diagnostics:',JSON.stringify(diagnostic));throw error;}
   finally{await page.keyboard.up('ArrowRight');}
   const moving=await snapshot();assert.ok(Math.hypot(moving.hero.x-before.hero.x,moving.hero.y-before.hero.y)>2,'player can move after loading');
   const name=`${mobile?'touch':'desktop'}-${fail?'failed':'delayed'}`;
   const initialCapture=await captureGameCanvas(page,name,'initial');
   // Explicit interval polling avoids Chromium rAF throttling while large world canvases render.
   try {
    if(fail)await page.waitForFunction(()=>TD2GroundV3.loadedCount===0&&performance.getEntriesByType('resource').filter(r=>r.name.includes('/reference-ground-v3/')).length>=9,null,{polling:200,timeout:45000});
    else await page.waitForFunction(()=>TD2GroundV3.loadedCount===9&&TD2GroundV3.revision===1,null,{polling:200,timeout:45000});
   } catch (error) {
    const diagnostics={name,requested,failedRequests:failed,errors,loaded:await snapshot(),resources:await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.includes('/reference-ground-v3/')).map(r=>({name:r.name,duration:r.duration,transferSize:r.transferSize})))};
    fs.writeFileSync(path.join(output,name+'-timeout.json'),JSON.stringify(diagnostics,null,2));
    console.error('Cold-start material timeout diagnostics:',JSON.stringify(diagnostics));
    throw error;
   }
   // The first build already contains the settled materials.
   await page.waitForTimeout(200);
   const after=await snapshot();assert.equal(after.state,'playing');assert.equal(after.level,1);
   assert.equal(after.maps.builds,before.maps.builds,'no second terrain build after launch');
   await page.waitForTimeout(600);const warm=await snapshot();assert.equal(warm.maps.builds,after.maps.builds);assert.equal(requested,9,'failed downloads never cause a request loop');
   assert.deepEqual(errors,[],'material failure must not throw');assert.ok(failed.filter(r=>new URL(r.url).origin===new URL(page.url()).origin).every(r=>r.url.includes('/reference-ground-v3/')),'no unrelated local game asset failure: '+JSON.stringify(failed));
   const settledCapture=await captureGameCanvas(page,name,'settled');
   results.push({touchEmulation:mobile,materialFailure:fail,requested,before,moving,after,warm,
     capture:{initial:initialCapture,settled:settledCapture},errors,failedRequests:failed});await context.close();
  }
  // Fresh profiles isolate chapter IX from gallery thumbnails and prior owners.
  for(const mobile of [false,true]){
   const context=await browser.newContext({viewport:mobile?{width:412,height:915}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
   const page=await context.newPage(),requested=[],errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   page.on('request',req=>requested.push(new URL(req.url()).pathname.slice(1)));
   await page.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,contentType:'text/css',body:''}));
   await page.goto('http://127.0.0.1:'+server.address().port+'/index.html',{waitUntil:'domcontentloaded'});
   await page.locator('#languageChoice button[lang=en]').click();
   await page.locator('#td2Loading').waitFor({state:'detached',timeout:45000});
   assert.ok(!requested.some(u=>u.startsWith('assets/harkortberg/')),'the menu must not load gameplay art');
   // A stale optional module or missing audio catalog must not block a level.
   if(!mobile)await page.evaluate(()=>{
    delete DenkmalAudio.ambience;
    window.TD2TowerArt={...TD2TowerArt,preload:undefined};
   });
   await page.evaluate(()=>{DenkmalLevels.completeLevel8();DenkmalTestHooks.startGame(9,'campaign');});
   await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing'&&DenkmalTestHooks.getGame().level===9&&DenkmalHarkortbergArt.allocations===1);
   const report=await page.evaluate(()=>({
    urls:DenkmalAssets.levelAssets[9],
    wave:DenkmalTestHooks.getGame().wave,
    slots:DenkmalLevels.levels[9].slots.map(p=>DenkmalTestHooks.placementError(p))
   }));
   assert.equal(report.wave,33);assert.deepEqual(report.slots,Array(15).fill(''));
   assert.equal(report.urls.length,6);
   const capture=await captureGameCanvas(page,mobile?'harkortturm-mobile':'harkortturm-desktop','start');
   assert.deepEqual(requested.filter(u=>u.startsWith('assets/harkortberg/')).sort(),report.urls.slice().sort());
   const foreign=/^assets\/(?:monument-level1|scenery-style2|witten-heven\/monument|witten-heven\/denkmal|westhofen\/westhofen-memorial|elemental\/goethestrasse-memorial|kirchende\/monument|church-ende|hohensyburg\/kaiser-wilhelm|menu\/level-gallery\/level-09-harkortberg)/;
   assert.deepEqual(requested.filter(u=>foreign.test(u)),[]);
   assert.deepEqual(errors,[]);
   console.log(JSON.stringify({chapter:9,mobile,wave:report.wave,buildable:report.slots.length,art:report.urls,capture}));
   if(mobile){
    // Exercise the real victory and save handler in the touch layout.
    await page.evaluate(()=>{
     const hooks=DenkmalTestHooks;
     hooks.getGame().wave=DenkmalLevels.levels[9].lastWave;
     hooks.endWave();
    });
    const result=page.locator('#levelComplete.harkort-finale');
    await result.waitFor();
    assert.equal(await result.locator('#harkortFinaleWaves').innerText(),'4 / 4');
    assert.equal(await result.locator('#levelCompleteKicker').innerText(),'CHAPTER COMPLETED','the profile has not cleared the entire route');
    assert.equal(await page.evaluate(()=>DenkmalLevels.level9Completed),true);
    const actions=result.locator('button:visible');
    assert.deepEqual(await actions.allTextContents(),['START BLANKENSTEIN CASTLE','CONTINUE IN ENDLESS','BACK TO JOURNEY']);
    assert.ok(await actions.evaluateAll(buttons=>buttons.every(button=>{
     const {top,bottom,width,height}=button.getBoundingClientRect();
     return width>=44&&height>=44&&top>=0&&bottom<=innerHeight;
    })),'all three result actions fit the portrait viewport');
    await result.locator('#nextLevelBtn').tap();
    await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing'&&DenkmalTestHooks.getGame().level===11);
    assert.equal(await page.evaluate(()=>DenkmalTestHooks.getGame().developerRun),false,'Burg transfer starts regular campaign');
    await page.evaluate(()=>document.getElementById('pauseBtn').click());
    await page.locator('#pauseMenuBtn').tap();
    await page.locator('#startScreen').waitFor();
    console.log('Harkortturm touch profile: finale actions, progress and return to journey passed');
    // Use this disposable touch profile to exercise real combat timings and the pause dialog.
    await page.evaluate(()=>{
     DenkmalLevels.completeLevel7();
     document.getElementById('telemetryBtn').click();
     DenkmalTestHooks.startGame(7,'campaign');
    });
    await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing'&&DenkmalTestHooks.getGame().level===7);
    assert.deepEqual(requested.filter(u=>/ground-style2-v2|scenery-style2/.test(u)),[]);
    assert.equal(new Set(requested.filter(u=>u.startsWith('assets/towers-v5/'))).size,25);
    assert.ok(await page.evaluate(()=>TD2GroundV3.loadedCount===9&&
      [...DenkmalBossFX.urls(),...UserStyle2Towers.projectileUrls(),
       ...DenkmalEnemyAnimations.actionUrls(DenkmalEnemyAnimations.forLevel(7,'campaign').local,7)]
       .every(url=>DenkmalAssets.status(url)==='ready')),'combat art decoded before wave one');
    await page.evaluate(()=>DenkmalTestHooks.launchWave());
    await page.waitForFunction(()=>DenkmalTestHooks.frameReadings().length>0,null,{timeout:30000,polling:150});
    await page.evaluate(()=>document.getElementById('pauseBtn').click());
    await page.locator('#frameReport summary').tap();
    const readings=await page.locator('#frameReadings').innerText();
    assert.match(readings,/Level 7 · Wave 1 \(121\)/);
    assert.ok(['FPS','P95','DRAW','SIM','MAP','OBJ','REST'].every(k=>readings.includes(k)));
    assert.ok(await page.locator('#frameReadings').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await page.locator('#resumeBtn').tap();
    await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing');
    await page.evaluate(()=>{DenkmalTestHooks.getGame().monument.hp=0;});
    await page.locator('#gameover #frameReport summary').tap();
    assert.match(await page.locator('#frameReadings').innerText(),/Level 7 · Wave 1 .*FPS/s);
    await page.locator('#restartBtn').tap();
    await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing');
    assert.deepEqual(await page.evaluate(()=>DenkmalTestHooks.frameReadings()),[]);
    assert.equal(await page.locator('#pauseScreen #frameReport').count(),1);
    assert.equal(await page.locator('#frameReadings').textContent(),'');
    await page.evaluate(()=>DenkmalTestHooks.launchWave());
    await page.waitForFunction(()=>DenkmalTestHooks.frameReadings().length>0,null,{timeout:30000,polling:150});
    await page.evaluate(()=>document.getElementById('telemetryBtn').click());
    assert.deepEqual(await page.evaluate(()=>DenkmalTestHooks.frameReadings()),[]);
    assert.deepEqual(errors,[]);
    await page.evaluate(()=>{DenkmalTestHooks.getGame().hero.hp=0;});
    await page.waitForFunction(()=>DenkmalTestHooks.getState()==='gameover');
    assert.equal(await page.locator('#frameReport').isVisible(),false);
    console.log('Westhofen touch profile: pause, defeat report, restart and disabled telemetry passed');
   }
   await context.close();
  }
  fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({chromium:browser.version(),physicalAndroidTested:false,fontPolicy:'app fallback fonts; external Google Fonts CSS isolated',results},null,2));
  console.log(JSON.stringify({chromium:browser.version(),menuStartupScenarios:results.length,physicalAndroidTested:false}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());

