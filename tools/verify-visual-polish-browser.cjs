'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../dist'),out=process.env.TD2_VISUAL_OUT||'/tmp/td2-visual-review';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
  const p=decodeURIComponent(new URL(req.url,'http://local').pathname),f=path.resolve(root,'.'+(p==='/'?'/index.html':p));
  if(!f.startsWith(root+path.sep))return res.writeHead(403).end();
  fs.readFile(f,(e,b)=>res.writeHead(e?404:200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'}).end(e?'missing':b));
});
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({executablePath:process.env.TD2_CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try {
    for(const [w,h,touch] of [[360,800,true],[390,844,true],[500,884,false],[1363,936,false]]){
      const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,deviceScaleFactor:1,reducedMotion:'reduce'});
      const page=await ctx.newPage(),errors=[],failed=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('response',r=>{if(r.status()>=400&&/ruhr-ardey|region-markers|edge-clean|assets\/ui\/perks|visual-polish/.test(r.url()))failed.push(r.url())});
      await page.addInitScript(()=>localStorage.setItem('td2-v4-intro-tutorial','done'));
      await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.DenkmalTestHooks&&window.HeroSaga&&!document.getElementById('td2Loading'),null,{timeout:45000});
      await page.locator('#menuCampaignBtn').click();
      await page.locator('.world-map').waitFor();
      const art=await page.locator('.world-map').evaluate(e=>getComputedStyle(e).backgroundImage);
      assert.match(art,/ruhr-ardey-map\.webp/);
      assert.equal(await page.locator('.world-map .level-gallery-lock-badge').count(),7);
      const uses=await page.locator('.world-map use').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
      assert.ok(uses.some(x=>x.endsWith('#church'))&&uses.some(x=>x.endsWith('#bridge')));
      await page.screenshot({path:path.join(out,w+'-map.png'),animations:'disabled'});
      await page.locator('#startBtn').click();
      await page.getByRole('button',{name:'Level starten'}).click();
      await page.waitForFunction(()=>document.querySelector('#storyPortrait').naturalWidth>0&&!document.querySelector('#storyScreen').classList.contains('hidden'));
      assert.match(await page.locator('#storyPortrait').getAttribute('src'),/edge-clean/);
      await page.locator('#storyContinue').click();
      if(await page.locator('#tutorialSkip').isVisible())await page.locator('#tutorialSkip').click();
      await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing');
      if(w<701){
        const panel=await page.locator(touch?'#compactHud':'#objective').boundingBox();
        assert.ok(panel.height<105,JSON.stringify({w,panel}));
        const btn=touch?'#mobileNextWaveBtn':'#nextWaveBtn';
        if(await page.locator(btn).isVisible()){
          const b=await page.locator(btn).boundingBox();
          assert.ok(b.height>=44&&b.x>panel.x+panel.width/2);
        }
      }
      if(w===500){
        await page.evaluate(()=>{
          const g=DenkmalTestHooks.getGame(),hero=g.hero;
          g.towers.push({x:hero.x+5,y:hero.y+3,kind:'rift',level:1,fireCd:1,upgrades:{damage:0,range:0,speed:0},spent:58,targetMode:'first'});
        });
        await page.locator('#upgradeBtn').waitFor();
        const a=await page.locator('#arsenal').boundingBox(), c=await page.locator('#controls').boundingBox();
        assert.ok(a.y>=c.y+c.height+3&&a.height<=50&&c.height<=146,JSON.stringify({a,c}));
      }
      await page.screenshot({path:path.join(out,w+'-combat.png'),animations:'disabled'});
      await page.evaluate(()=>{DenkmalTestHooks.getGame().heroProgress.xp=18;DenkmalTestHooks.endWave();});
      await page.waitForFunction(()=>[...document.querySelectorAll('#perkScreen .perk-icon')].length===3&&
        [...document.querySelectorAll('#perkScreen .perk-icon')].every(e=>e.naturalWidth>0));
      for(const img of await page.locator('#perkScreen .perk-icon').all()){
        assert.ok(await img.isVisible());
        const box=await img.boundingBox(); assert.ok(box.width>=36&&box.height>=36);
      }
      await page.screenshot({path:path.join(out,w+'-perks.png'),animations:'disabled'});
      assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
      console.log('Visual QA passed:',w+'×'+h,touch?'touch':'mouse');
      await ctx.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
