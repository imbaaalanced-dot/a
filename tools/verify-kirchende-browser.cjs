'use strict';
// Run with a disposable Chromium profile against a server hosting dist/.
// Test real chapter reloads and adaptive quality without brittle FPS thresholds.
const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.TD2_CHROMIUM_EXECUTABLE||undefined});
  try{
    const page=await browser.newPage({...devices['Pixel 5'],viewport:{width:360,height:800},deviceScaleFactor:1.75});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.setDefaultTimeout(90000);
    await page.addInitScript(()=>{
      localStorage.setItem('td2-language','de');
      localStorage.setItem('denkmal-graphics','high');
      localStorage.setItem('denkmal-telemetry','on');
    });
    await page.goto(process.env.TD2_TEST_URL||'http://127.0.0.1:8777/');
    await page.locator('#td2Loading').waitFor({state:'detached'});
    await page.evaluate(()=>DenkmalTestHooks.toggleDeveloperMode());
    for(const level of [3,4,3,7,3]){
      await page.evaluate(n=>DenkmalTestHooks.startGame(n),level);
      await page.waitForFunction(n=>{
        for(const id of ['storyContinue','tutorialSkip','levelIntroContinue']){
          const button=document.getElementById(id);
          if(button?.offsetWidth)button.click();
        }
        const t=DenkmalTestHooks;
        return t.getGame().level===n&&t.getState()==='playing'&&DenkmalMapPolish.stats().activeLevel===n;
      },level);
      const result=await page.evaluate(async()=>{
        const t=DenkmalTestHooks;
        const frames=async n=>{for(let i=0;i<n;i++)await new Promise(requestAnimationFrame);};
        const tiers=[];
        for(const mode of ['low','high']){
          t.setGraphicsPreference(mode);
          await frames(4);
          const canvas=document.querySelector('#game');
          tiers.push([t.qualityTier(),canvas.width,canvas.height]);
        }
        return {level:t.getGame().level,tiers,stats:DenkmalMapPolish.stats()};
      });
      console.log(JSON.stringify(result));
      assert.equal(result.level,level);
      assert.equal(result.tiers[0][0],'low');
      assert.deepEqual(result.tiers[1],['high',630,1400]);
      assert.equal(result.stats.retainedCanvases,0,'no duplicate decoration layers');
    }
    const sample=await page.evaluate(async()=>{
      const t=DenkmalTestHooks,g=t.getGame();
      // Match the eight opponents in the device report, only in this test run.
      g.intermission=0;
      g.spawnTimer=30;
      for(let i=g.enemies.length;i<8;i++)t.spawnEnemy('wraith');
      const initial=g.enemies.length;
      const overlay=document.getElementById('fpsOverlay'),readings=[],dt=[];
      let previous=overlay.textContent;
      const start=performance.now();
      let last=start;
      while(readings.length<12&&last-start<20000){
        await new Promise(requestAnimationFrame);
        const now=performance.now();
        dt.push(now-last);
        last=now;
        if(overlay.textContent!==previous){
          previous=overlay.textContent;
          if(previous.includes('MAP '))readings.push(previous);
        }
      }
      dt.sort((a,b)=>a-b);
      return {initial,frames:dt.length,ms:last-start,rafFps:1000*dt.length/(last-start),
        p95:dt[Math.floor(dt.length*.95)],state:t.getState(),readings};
    });
    console.log(JSON.stringify(sample));
    assert.deepEqual(errors,[]);
    assert.equal(sample.initial,8);
    assert.equal(sample.state,'playing');
    assert.equal(sample.readings.length,12);
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
