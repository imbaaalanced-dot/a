'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const { chromium, devices }=require('playwright');
const fs=require('node:fs/promises');
const http=require('node:http');
const output=process.env.TD2_WESTHOFEN_SCREENSHOTS;
const root=path.resolve(__dirname,'../dist');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css',
 '.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg'};
const server=http.createServer(async(req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
 if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
 try{
  const bytes=await fs.readFile(file);
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'}).end(bytes);
 }catch{
  res.writeHead(404).end();
 }
});
(async()=>{
 if(output)await fs.mkdir(output,{recursive:true});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const source='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.TD2_CHROMIUM_EXECUTABLE||undefined});
 try{
  for(const [width,height,variant] of [
   [360,800,'classic'],[360,800,'campaign'],[320,568,'campaign'],[412,915,'campaign'],
   [360,800,'pilot'],[1366,800,'campaign']
  ]){
   const pilot=variant==='pilot',classic=variant==='classic';
   const touch=width<700;
   const page=await browser.newPage({...(touch?devices['Pixel 5']:{}),viewport:{width,height},deviceScaleFactor:1});
   const errors=[];
   page.on('pageerror',err=>{errors.push(err.message);console.error(err.message);});
   page.on('response',resp=>{
    if(resp.status()>=400&&resp.url().startsWith(source))errors.push(resp.status()+' '+resp.url());
   });
   const click=selector=>touch?page.locator(selector).tap():page.locator(selector).click();
   const shot=scene=>output&&page.screenshot({path:path.join(output,`${variant}-${width}-${scene}.png`),animations:'disabled'});
   await page.goto(source+(variant==='campaign'?'':`?westhofen=${variant}`),{waitUntil:'domcontentloaded'});
   await click('#languageChoice button[lang="de"]');
   await page.locator('#td2Loading').waitFor({state:'detached',timeout:45000});
   await click('[data-action=start-7]');
   await page.locator('#tutorialSkip').waitFor({timeout:45000});
   await click('#tutorialSkip');
   await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing');
   if(classic){
    assert.equal(await page.locator('#app').getAttribute('data-westhofen'),null);
    assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('hornbeam.webp'))),false);
   }else{
    await page.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('hornbeam.webp')));
    assert.equal(await page.locator('#app').getAttribute('data-westhofen'),'playing');
    assert.equal(await page.evaluate(()=>localStorage instanceof Storage),!pilot);
    assert.equal(await page.locator('#compactWave').textContent(),'1/20');
   }
   // The map screenshots compare the same camera, hero and wave before input.
   await shot('build');
   if(classic||!touch){
    assert.deepEqual(errors,[]);
    console.log('PASS',width,variant,'start');
    await page.close();
    continue;
   }
   const [x,y]=await page.evaluate(()=>{
    const h=DenkmalTestHooks,{camera,zoom,viewDepth}=h.getView();
    return DenkmalLevels.levels[7].slots.filter(s=>!h.placementError(s)).map(s=>[(s.x-camera.x)*zoom,(s.y-camera.y)*zoom*viewDepth])
      .find(([x,y])=>x>50&&x<innerWidth-50&&y>130&&y<innerHeight-180);
   });
   const box=await page.locator('#mobileNextWaveBtn').boundingBox();
   assert.ok(box.y>height/2&&box.height>=44&&box.x+box.width<=width,'start action reachable');
   await page.touchscreen.tap(x,y);
   const build=page.locator('.touch-context-options [data-tower=frost]');
   await build.waitFor();
   assert.equal(await page.evaluate(()=>DenkmalTestHooks.getGame().towers.length),0);
   await shot('selection');
   await build.tap();
   assert.equal(await page.evaluate(()=>DenkmalTestHooks.getGame().towers[0]?.kind),'frost');
   const [tx,ty]=await page.evaluate(()=>{
    const h=DenkmalTestHooks,t=h.getGame().towers[0],{camera,zoom,viewDepth}=h.getView();
    return [(t.x-camera.x)*zoom,(t.y-camera.y)*zoom*viewDepth];
   });
   await page.touchscreen.tap(tx,ty);
   const upgrade=page.locator('#touchContext .context-primary');
   await upgrade.waitFor();
   assert.match(await page.locator('.touch-context-title').innerText(),/FROSTTURM/);
   assert.equal(await page.locator('.context-more:not([open])').count(),1);
   await shot('tower');
   await upgrade.tap();
   assert.equal(await page.evaluate(()=>DenkmalTestHooks.getGame().towers[0].level),2);
   await click('#mobileNextWaveBtn');
   await page.waitForFunction(()=>DenkmalTestHooks.getGame().waveSpawned>=4);
   await shot('wave1');
   await click('#hudMenu summary');
   await page.waitForFunction(()=>DenkmalTestHooks.hudMenuIsPaused());
   await shot('pause');
   await click('#hudMenu summary');
   await page.waitForFunction(()=>!DenkmalTestHooks.hudMenuIsPaused());
   if(width===360&&!pilot){
    // Touch needs a way back after the regular pause overlay is hidden.
    const enterPausedBuild=async()=>{
     await click('#hudMenu summary');
     await click('#menuPauseBtn');
     await click('#pauseBuildBtn');
     assert.equal(await page.evaluate(()=>DenkmalTestHooks.getPauseBuildMode()),true);
    };
    await enterPausedBuild();
    await shot('pause-build');
    const resume=page.locator('#mobileNextWaveBtn');
    assert.equal(await resume.innerText(),'WEITER');
    assert.ok((await resume.boundingBox()).height>=44);
    const pausedWave=await page.evaluate(()=>{
     const g=DenkmalTestHooks.getGame();
     return g.wave;
    });
    await resume.tap();
    assert.equal(await page.evaluate(()=>DenkmalTestHooks.getState()),'playing');
    assert.equal(await page.evaluate(()=>DenkmalTestHooks.getGame().wave),pausedWave);
    await enterPausedBuild();
    await click('#hudMenu summary');
    assert.equal(await page.locator('#menuPauseBtn').innerText(),'WEITER VERTEIDIGEN');
    await click('#menuPauseBtn');
    assert.equal(await page.evaluate(()=>DenkmalTestHooks.getState()),'playing');
    assert.equal(await page.locator('#hudMenu').getAttribute('open'),null);
   }
   // Exercise the real victory and save handler without waiting for all 20 waves.
   await page.evaluate(()=>{
    const g=DenkmalTestHooks.getGame();
    g.wave=DenkmalCampaign20.chapter(7).lastWave;
    DenkmalTestHooks.endWave();
   });
   await page.locator('#levelComplete').waitFor();
   assert.equal(await page.locator('#toast.show').count(),0);
   assert.match(await page.locator('#levelSaveNote').innerText(),pilot?/in dieser Vorschau/:/Fortschritt und Beute wurden gespeichert/);
   await shot('success');
   await click('#completeMenuBtn');
   await page.locator('[data-action=start-3]').waitFor();
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('#td2Loading').waitFor({state:'detached',timeout:45000});
   await page.locator('[data-action=start-3]').waitFor();
   assert.equal(await page.locator('#languageChoice').count(),0);
   if(pilot){
    // Returning to the normal origin in the same tab still sees a fresh profile.
    await page.goto(source,{waitUntil:'domcontentloaded'});
    await page.locator('#languageChoice').waitFor();
    assert.equal(await page.evaluate(()=>localStorage.getItem('denkmal-progress-v2')),null);
   }else{
    assert.equal(await page.evaluate(()=>DenkmalLevels.level7Completed),true);
    assert.ok(await page.evaluate(()=>localStorage.getItem('denkmal-progress-v2')));
    if(width===360){
     // The standard save also opens Kirchende, whose HUD uses its current layout.
     await click('[data-action=start-3]');
     await page.waitForFunction(()=>DenkmalTestHooks.getGame()?.level===3);
     await page.waitForFunction(()=>!document.getElementById('app').hasAttribute('data-westhofen'));
    }
   }
   assert.deepEqual(errors,[]);
   console.log('PASS',width,variant,'build, upgrade, wave, pause, win and save');
   await page.close();
  }
  const saved=await browser.newPage({...devices['Pixel 5'],viewport:{width:360,height:800},deviceScaleFactor:1});
  await saved.addInitScript(()=>{
   if(localStorage.getItem('td2-language'))return;
   localStorage.setItem('td2-language','en');
   localStorage.setItem('denkmal-level7-completed-v1','true');
   localStorage.setItem('td2.restoration.level7','2');
   localStorage.setItem('denkmal-preferences-v1',JSON.stringify({schemaVersion:1,lastUpdated:1,data:{
    character:'kim',graphics:'low',sound:false,zoom:'wide',tutorialSeen:true,telemetry:false
   }}));
  });
  await saved.goto(source,{waitUntil:'domcontentloaded'});
  await saved.locator('#td2Loading').waitFor({state:'detached',timeout:45000});
  await saved.locator('[data-action=start-3]').waitFor();
  assert.equal(await saved.locator('#languageChoice').count(),0);
  assert.match(await saved.locator('.hero-switch').innerText(),/Kim/);
  assert.equal(await saved.evaluate(()=>localStorage.getItem('td2.restoration.level7')),'2');
  await saved.locator('[data-go=chapters]').first().tap();
  await saved.locator('[data-chapter="7"]').tap();
  await saved.locator('[data-action=start-7]').tap();
  await saved.locator('#app[data-westhofen="playing"]').waitFor({timeout:45000});
  assert.deepEqual(await saved.evaluate(()=>{
   const g=DenkmalTestHooks.getGame();
   return [g.level,g.hero.character,g.monument.maxHp];
  }),[7,'kim',600]);
  console.log('PASS existing English profile, Kim, chapter unlock and restored monument');
  await saved.close();
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
