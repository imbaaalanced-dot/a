/* Run against a static dist/ server. Accelerate combat through the existing test hooks. */
const {chromium,devices}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.DEMO_URL||'http://127.0.0.1:8144/';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    for(const mobile of [true,false]){
      const page=await browser.newPage(mobile?devices['Pixel 5']:{});
      page.setDefaultTimeout(15000);
      const errors=[];
      page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
      page.on('response',r=>{if(r.status()>=400)console.error(r.status(),r.url())});
      await page.addInitScript(()=>{
        const real=window.localStorage;
        real.setItem('denkmal-progress-v2','sentinel');
        window.originalSave=()=>JSON.stringify(real);
        window.beforeDemo=window.originalSave();
      });
      const press=id=>page.locator('#'+id)[mobile?'tap':'click']();
      await page.goto(base+'pixelpunk-demo.html');
      await page.waitForURL(/pixelpunk=1/);
      await page.locator('#td2Loading').waitFor({state:'hidden'});
      await page.screenshot({path:'/tmp/demo-start-'+mobile+'.jpg'});
      await press('menuCampaignBtn');
      for(const level of [1,4,9]){
        await page.waitForFunction(id=>DenkmalTestHooks.getGame().level===id&&DenkmalTestHooks.getGame().mode==='pixelpunk-demo',level);
        await page.waitForTimeout(450);
        if(level===1){
          assert.match(await page.locator('#storyObjective').innerText(),/vier Wellen/);
          await press('storyContinue');
          await press('tutorialSkip');
        }
        await page.waitForTimeout(400);
        await page.screenshot({path:'/tmp/demo-'+level+'-'+mobile+'.jpg'});
        console.log(mobile?'Touch':'Desktop',level);
        const totals=await page.evaluate(()=>{
          const h=DenkmalTestHooks,game=h.getGame(),counts=[];
          h.startGame(7);h.startGame(1,'endless');h.startPortalRun();
          for(let i=0;i<4;i++){
            if(h.getState()!=='playing'||game!==h.getGame()||game.wave-game.firstWave!==i)throw Error('Unexpected stage '+h.getState());
            counts.push(game.waveTotal);
            for(let n=game.waveSpawned;n<game.waveTotal;n++)h.spawnEnemy();
            if(game.waveSpawned!==game.waveTotal)throw Error('Missing enemies');
            game.enemies.forEach(e=>e.dead=true);
            h.update(1/60);
          }
          return counts;
        });
        assert.deepEqual(totals,[8,10,12,14]);
        assert.equal(await page.evaluate(()=>DenkmalTestHooks.getState()),'levelcomplete');
        if(level===9)assert.match(await page.locator('#levelCompleteInfo').innerText(),/12 Demo-Wellen/);
        await press('nextLevelBtn');
      }
      await page.waitForFunction(()=>DenkmalTestHooks.getGame().level===1);
      assert.equal(await page.evaluate(()=>originalSave()===beforeDemo),true);
      await page.reload();
      await page.waitForFunction(()=>window.DenkmalTestHooks?.getState()==='start');
      assert.equal(await page.evaluate(()=>originalSave()===beforeDemo),true);
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
