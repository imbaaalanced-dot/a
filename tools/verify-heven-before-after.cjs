'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
/* Visual before/after QA for the Witten-Heven environment rework: boots the
   real level 8 start in an emulated Android portrait viewport against two
   builds (TD2_BEFORE_URL = main baseline, TD2_AFTER_URL = this branch) and
   captures the gameplay canvas from the same startup path and viewport, so
   the two screenshots stay directly comparable. Read-only QA: nothing here
   merges or publishes anything. */
const OUT=process.env.TD2_HEVEN_SHOT_DIR||'/tmp/heven-before-after';
(async()=>{
 fs.mkdirSync(OUT,{recursive:true});
 const variants=[
  {label:'before',url:process.env.TD2_BEFORE_URL},
  {label:'after',url:process.env.TD2_AFTER_URL}
 ];
 assert.ok(variants.every(v=>v.url),'TD2_BEFORE_URL and TD2_AFTER_URL must point at the two served builds');
 const browser=await chromium.launch({executablePath:process.env.TD2_CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const views={};
  for(const variant of variants){
   const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
   const page=await context.newPage(),errors=[],missing=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('response',r=>{if(r.status()>=400&&r.url().includes('/assets/witten-heven/'))missing.push(r.url());});
   await page.route('**/game.js*',async route=>{
    const response=await route.fetch();let source=await response.text();
    source=source.replace('globalThis.DenkmalTestHooks={','globalThis.DenkmalTestHooks={setComparisonCamera:()=>{camera.x=1114;camera.y=340;},');
    await route.fulfill({response,body:source});
   });
   await page.goto(variant.url);
   await page.waitForFunction(()=>!!globalThis.DenkmalTestHooks);
   await page.locator('#td2Loading').waitFor({state:'detached',timeout:60000});
   // Real level start on the campaign route, unlocked the same way the
   // existing Witten browser QA unlocks level access.
   await page.evaluate(()=>{DenkmalLevels.completeLevel7();DenkmalTestHooks.startGame(8);});
   await page.waitForFunction(()=>DenkmalTestHooks.getGame().level===8&&DenkmalTestHooks.getState()==='playing');
   await page.waitForFunction(()=>DenkmalAssets.status('assets/witten-heven/monument-heven-style2.webp?v=witten-heven-monument1')==='ready');
   // Let the intro settle so both captures sit on the resting level camera.
   await page.evaluate(()=>{document.getElementById('pauseBtn').click();
     DenkmalTestHooks.setComparisonCamera();
   });
   await page.waitForTimeout(500);
   const state=await page.evaluate(()=>{
    const t=DenkmalTestHooks,g=t.getGame();
    const view=t.getView();
    return {level:g.level,wave:g.wave,mode:g.mode,
      view:{camera:{x:view.camera.x,y:view.camera.y},zoom:view.zoom,width:view.width,height:view.height}};
   });
   assert.equal(state.level,8,'level 8 must be running');
   assert.equal(state.mode,'campaign','level starts in campaign mode');
   assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
   views[variant.label]=state.view;
   const png=await page.evaluate(()=>document.querySelector('#game').toDataURL().split(',')[1]);
   fs.writeFileSync(OUT+'/'+variant.label+'-mobile.png',Buffer.from(png,'base64'));
   await page.evaluate(()=>{document.getElementById('resumeBtn').click();DenkmalTestHooks.launchWave();});
   await page.waitForFunction(()=>{
    const t=DenkmalTestHooks,g=t.getGame(),v=t.getView();
    return g.waveSpawned>=4&&g.enemies.some(e=>!e.dead&&
      e.x>1114+35/v.zoom&&e.x<1114+(390-35)/v.zoom&&
      e.y>340+35/(v.zoom*v.viewDepth)&&e.y<340+(844-35)/(v.zoom*v.viewDepth));
   },null,{timeout:60000,polling:100});
   await page.evaluate(()=>{document.getElementById('pauseBtn').click();DenkmalTestHooks.setComparisonCamera();});
   await page.waitForTimeout(300);
   const combat=await page.evaluate(()=>({spawned:DenkmalTestHooks.getGame().waveSpawned,png:document.querySelector('#game').toDataURL().split(',')[1]}));
   assert.ok(combat.spawned>=4);assert.deepEqual(errors,[]);
   fs.writeFileSync(OUT+'/'+variant.label+'-wave-mobile.png',Buffer.from(combat.png,'base64'));
   await context.close();
  }
  // Same viewport and same zoom basis keep the pair comparable frame for frame.
  assert.equal(views.before.width,views.after.width,'both captures use the same viewport width');
  assert.equal(views.before.height,views.after.height,'both captures use the same viewport height');
  assert.equal(views.before.zoom,views.after.zoom,'both captures use the same resting zoom');
  assert.deepEqual(views.before.camera,views.after.camera);
  console.log(JSON.stringify({shots:{before:OUT+'/before-mobile.png',after:OUT+'/after-mobile.png'},views}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
