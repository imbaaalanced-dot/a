'use strict';
// Synthetic renderer sample. Run against a local dist server with a disposable profile.
const {chromium,devices}=require('playwright');
const duration=Number(process.env.TD2_DURATION_MS||12000);
if(!Number.isFinite(duration)||duration<=0)throw new Error('Invalid TD2_DURATION_MS');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.TD2_CHROMIUM_EXECUTABLE||undefined});
  try{
    const page=await browser.newPage({...devices['Pixel 5'],viewport:{width:390,height:844},deviceScaleFactor:1});
    page.setDefaultTimeout(120000);
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.goto(process.env.TD2_TEST_URL||'http://127.0.0.1:8777/');
    await page.locator('#languageChoice button[lang=de]').tap();
    await page.locator('#td2Loading').waitFor({state:'detached'});
    await page.evaluate(()=>{
      DenkmalTestHooks.toggleDeveloperMode();
      DenkmalTestHooks.startGame(9);
    });
    await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing');
    const sample=await page.evaluate(async ms=>{
      const t=DenkmalTestHooks,g=t.getGame();
      g.hero.hp=g.hero.maxHp=g.monument.hp=g.monument.maxHp=1e9;
      // Keep the synthetic wave open even after the initial runners die.
      g.waveTotal=Number.MAX_SAFE_INTEGER;
      g.intermission=0;
      g.spawnTimer=ms/1000+5;
      let spawned=0;
      function addRunner(){
        const i=spawned++%40;
        t.spawnEnemy('runner');
        const e=g.enemies.at(-1);
        e.x=g.hero.x+(i%6-3)*34;
        e.y=g.hero.y+(Math.floor(i/6)-4)*36;
      }
      for(let i=g.enemies.length;i<40;i++)addRunner();
      const initial=g.enemies.length,dt=[],start=performance.now();
      let prev=start;
      while(prev-start<ms){
        await new Promise(requestAnimationFrame);
        const alive=g.enemies.reduce((n,e)=>n+(!e.dead&&e.hp>0?1:0),0);
        for(let i=alive;i<40;i++)addRunner();
        const now=performance.now();
        dt.push(now-prev);
        prev=now;
      }
      dt.sort((a,b)=>a-b);
      return {initial,spawned,remaining:g.enemies.filter(e=>!e.dead&&e.hp>0).length,frames:dt.length,ms:prev-start,
        fps:1000*dt.length/(prev-start),p95:dt[Math.floor(dt.length*.95)],state:t.getState()};
    },duration);
    console.log(JSON.stringify({sample,errors}));
    if(errors.length||sample.state!=='playing'||sample.initial!==40)process.exitCode=1;
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
