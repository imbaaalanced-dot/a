/* Capture a checkout served with python3 -m http.server 8777 --directory dist.
 * TD2_REFERENCE=1 records pre-fix measurements instead of enforcing v1.01 geometry. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const target=process.env.TD2_TEST_URL||'http://127.0.0.1:8777/';
const output=process.env.TD2_SHOTS||'v101-shots', baseline=process.env.TD2_REFERENCE==='1';
const sizes=[[390,844],[320,568],[360,800],[412,915],[720,1600],[1080,2400]];
(async()=>{
 fs.mkdirSync(output,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.TD2_CHROMIUM_EXECUTABLE||undefined,args:['--disable-dev-shm-usage','--no-sandbox']});
 const results={browser:browser.version(),physicalAndroid:false,sizes:[]};
 try{
  for(const [width,height] of sizes){
   const context=await browser.newContext({...devices['Pixel 5'],viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
   const page=await context.newPage(),errors=[],localFailures=[];
   page.setDefaultTimeout(75000);
   page.on('pageerror',err=>{errors.push(err.message);console.error(err.message);});
   page.on('response',r=>{if(r.url().startsWith(target)&&r.status()>=400)localFailures.push(r.url())});
   await page.route('https://**/*',r=>r.abort());
   const shot=async label=>page.screenshot({path:path.join(output,width+'-'+label+'.png'),animations:'disabled',timeout:60000});
   await page.goto(target,{waitUntil:'domcontentloaded'});
   await page.locator('#languageChoice button[lang=de]').tap();
   await page.locator('#td2Loading').waitFor({state:'detached'});
   if(baseline&&width>650)await page.locator('#menuCampaignBtn').tap();
   await page.locator('.city-map:visible').waitFor();
   await page.waitForTimeout(300);
   await shot('menu');
   const menu=await page.evaluate(()=>({
    startBottom:document.querySelector('.city-resume').getBoundingClientRect().bottom,
    overflow:document.documentElement.scrollWidth>innerWidth,
    pins:[...document.querySelectorAll('.city-pin')].map(e=>{
     const b=e.getBoundingClientRect();return b.width>=44&&b.height>=44&&e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
    })
   }));
   if(!baseline){assert.equal(menu.overflow,false);assert.ok(menu.startBottom<=height+1&&menu.pins.every(Boolean),JSON.stringify({width,menu}));}
   if(width===390){
    await page.locator('[data-menu-target="collectionBtn"]:visible').tap();
    await page.locator('#inventoryScreen:not(.hidden)').waitFor();
    await page.waitForTimeout(330);await shot('inventory');
    await page.locator('#inventoryClose').tap();
    await page.locator('[data-menu-target="menuCampaignBtn"]:visible').tap();
   }
   await page.evaluate(()=>DenkmalTestHooks.toggleDeveloperMode());
   const scenes=[];
   for(const level of width===390?[1,2,3,4,5,6,7,8,9].filter(n=>n>=Number(process.env.TD2_FROM||1)):[9]){
    console.log('start',width,level);
    await page.evaluate(n=>DenkmalTestHooks.startGame(n,'campaign'),level);
    await page.waitForFunction(n=>DenkmalTestHooks.getGame()?.level===n&&['playing','story','levelintro'].includes(DenkmalTestHooks.getState()),level,{timeout:90000,polling:200});
    for(const id of ['storyContinue','tutorialSkip','levelIntroContinue']){
     const button=page.locator('#'+id);if(await button.isVisible())await button.click();
    }
    await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing');
    await page.waitForTimeout(550);
    await shot('level'+level);
    const wave=await page.locator('#wave').textContent();
    scenes.push({level,wave});
    if(!baseline)assert.equal(wave,'1');
   }
   await page.evaluate(()=>{
    const t=DenkmalTestHooks,g=t.getGame();
    g.wave=36;g.waveTotal=DenkmalHarkortberg.campaignWave(36).count;g.enemies.length=0;g.waveSpawned=0;g.intermission=0;g.spawnTimer=2;t.spawnEnemy();
   });
   await page.waitForTimeout(220);
   const hud=await page.evaluate(()=>{
    const e=document.getElementById('waveBanner'),b=e.getBoundingClientRect();
    const g=DenkmalTestHooks.getGame(),v=DenkmalTestHooks.getView();
    return {text:e.textContent,x:b.x,y:b.y,w:b.width,h:b.height,centerY:(g.monument.y-v.camera.y)*v.zoom*v.viewDepth,
     fits:b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight&&e.scrollWidth<=e.clientWidth+1, hp:g.enemies[0].maxHp};
   });
   await shot('boss');
   const data={width,height,menu,scenes,hud,errors,localFailures};
   console.log(JSON.stringify(data));results.sizes.push(data);
   fs.writeFileSync(path.join(output,'measurements.json'),JSON.stringify(results,null,2));
   if(!baseline){
    assert.ok(hud.fits&&hud.text.startsWith('BOSSWELLE 4/4'),JSON.stringify(hud));
    assert.deepEqual(errors,[]);assert.deepEqual(localFailures,[]);
   }
   await context.close();
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
