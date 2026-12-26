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
  for(const [width,height,pilot] of [[360,800,false],[360,800,true],[320,568,true],[412,915,true],[1366,800,true]]){
   const touch=width<700;
   const page=await browser.newPage({...(touch?devices['Pixel 5']:{}),viewport:{width,height},deviceScaleFactor:1});
   const errors=[];
   page.on('pageerror',err=>{errors.push(err.message);console.error(err.message);});
   page.on('response',resp=>{
    if(resp.status()>=400&&resp.url().startsWith(source))errors.push(resp.status()+' '+resp.url());
   });
   const click=selector=>touch?page.locator(selector).tap():page.locator(selector).click();
   const shot=scene=>output&&page.screenshot({path:path.join(output,`${pilot?'pilot':'base'}-${width}-${scene}.png`),animations:'disabled'});
   await page.goto(source+(pilot?'?westhofen=pilot':''),{waitUntil:'domcontentloaded'});
   await click('#languageChoice button[lang="de"]');
   await page.locator('#td2Loading').waitFor({state:'detached',timeout:45000});
   await click('[data-action=start-7]');
   await page.locator('#tutorialSkip').waitFor({timeout:45000});
   await click('#tutorialSkip');
   await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing');
   if(!pilot){
    assert.equal(await page.locator('#app').getAttribute('data-westhofen'),null);
    assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('hornbeam.webp'))),false);
   }else{
    await page.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('hornbeam.webp')));
    assert.equal(await page.locator('#app').getAttribute('data-westhofen'),'playing');
    assert.equal(await page.locator('#compactWave').textContent(),'1/20');
   }
   // The map screenshots compare the same camera, hero and wave before input.
   await shot('build');
   if(!(pilot&&touch)){
    assert.deepEqual(errors,[]);
    console.log('PASS',width,pilot?'desktop pilot start':'default build start');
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
   // Exercise the real victory and save handler without waiting for all 20 waves.
   await page.evaluate(()=>{
    const g=DenkmalTestHooks.getGame();
    g.wave=DenkmalCampaign20.chapter(7).lastWave;
    DenkmalTestHooks.endWave();
   });
   await page.locator('#levelComplete').waitFor();
   assert.equal(await page.locator('#toast.show').count(),0);
   assert.match(await page.locator('#levelSaveNote').innerText(),/in dieser Vorschau/);
   await shot('success');
   await click('#completeMenuBtn');
   await page.locator('[data-action=start-3]').waitFor();
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('#td2Loading').waitFor({state:'detached',timeout:45000});
   await page.locator('[data-action=start-3]').waitFor();
   assert.equal(await page.locator('#languageChoice').count(),0);
   // A regular page on the same origin and in the same tab still sees a fresh profile.
   await page.goto(source,{waitUntil:'domcontentloaded'});
   await page.locator('#languageChoice').waitFor();
   assert.equal(await page.evaluate(()=>localStorage.getItem('denkmal-progress-v2')),null);
   assert.deepEqual(errors,[]);
   console.log('PASS',width,'build, upgrade, wave, pause, win and isolated save');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
