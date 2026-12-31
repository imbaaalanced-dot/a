'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const { chromium, devices } = require('playwright');
const root = path.resolve(__dirname, '../dist');
const types = {'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg'};
const server = http.createServer(async (req,res) => {
  const relative = new URL(req.url,'http://127.0.0.1').pathname;
  const file = path.resolve(root,'.'+(relative==='/'?'/index.html':relative));
  if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
  try{res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(await fs.readFile(file));}
  catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
const output = process.env.TD2_MENU_SCREENSHOTS;
async function ready(page, returning=false) {
  const english = page.locator('#languageChoice button[lang=en]');
  if (returning) {
    assert.equal(await page.locator('#languageChoice').count(),0);
    assert.equal(await page.evaluate(()=>TD2_LANGUAGE),'en');
  } else if (await page.evaluate(()=>navigator.maxTouchPoints)) await english.tap();
  else await english.click();
  await page.locator('#td2Loading').waitFor({state:'detached',timeout:45000});
}

(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const local = 'http://127.0.0.1:'+server.address().port+'/?menu=classic';
  const browser = await chromium.launch({executablePath:process.env.TD2_CHROMIUM_EXECUTABLE||undefined,
    args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
  try {
    if(output)await fs.mkdir(output,{recursive:true});
    for(const [width,height] of [[320,568],[360,800],[412,915]]) {
      const context=await browser.newContext({...devices['Pixel 5'],viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
      const page=await context.newPage(), errors=[], assetFailures=[];
      await page.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:''}));
      page.on('pageerror',error=>errors.push(error.message));
      page.on('response',response=>{if(response.url().includes('/portrait-v095/')&&response.status()>=400)assetFailures.push(response.url());});
      await page.goto(local,{waitUntil:'domcontentloaded'});await ready(page);
      const shell=page.locator('#startScreen.td2-portrait-menu'), map=page.locator('#campaignMenu .city-map');
      await shell.waitFor({state:'visible'});await map.waitFor({state:'visible'});
      assert.equal(await map.locator('.city-pin').count(),7);
      assert.equal(await page.locator('#menuHomeActions').isVisible(),false);
      assert.equal(await page.locator('.portrait-ansturm').getAttribute('href'),'ansturm/');
      const icons=await page.locator('.v095-bottom-nav span').evaluateAll(elements=>elements.map(e=>getComputedStyle(e).backgroundImage));
      assert.equal(icons.length,5);
      assert.ok(icons.every(icon=>icon.includes('/portrait-v095/icon-')),JSON.stringify(icons));
      assert.match(await page.locator('#menuVersionTop').innerText(),/ALPHA · LOCAL/);
      const regions=await page.evaluate(()=>{
        const rect=s=>document.querySelector(s).getBoundingClientRect();
        const nodes=[...document.querySelectorAll('.city-map .city-pin')].map(e=>{
          const {left,right,top,bottom,width,height}=e.getBoundingClientRect();return {left,right,top,bottom,width,height};
        });
        return {overflow:document.documentElement.scrollWidth>innerWidth,map:rect('.city-map').toJSON(),nodes};
      });
      assert.equal(regions.overflow,false);
      for(const q of regions.nodes){
        assert.ok(q.left>=regions.map.left-1&&q.right<=regions.map.right+1&&q.top>=regions.map.top-1&&q.bottom<=regions.map.bottom+1,`city within map ${width}: ${JSON.stringify(q)}`);
        assert.ok(q.width>=44&&q.height>=44,'city targets support touch');
      }
      for(const [i,a] of regions.nodes.entries())for(const b of regions.nodes.slice(i+1)){
        assert.ok(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top,'city hit areas must not overlap');
      }
      const start=await page.locator('.city-resume').boundingBox();
      const nav=await page.locator('.v095-bottom-nav').boundingBox();
      assert.ok(start.y+start.height<=Math.min(height,nav.y),'first mission is fully visible');
      assert.equal(await page.locator('.city-focus').textContent(),'Westhofen');
      const photos=map.locator('.city-mini');
      assert.equal(await photos.count(),7);
      await photos.evaluateAll(images=>Promise.all(images.map(image=>image.decode())));
      assert.equal(await map.locator('.city-mini:visible').count(),7);
      if(output)await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
      if(output)await page.screenshot({path:path.join(output,`portrait-${width}.png`),animations:'disabled'});
      await page.locator('.city-overview').tap();
      assert.deepEqual(await page.locator('#campaignMenu .map-card:visible').evaluateAll(nodes=>nodes.map(node=>node.id)),
        [7,3,4,5,6,8,9,11,13,14].map(n=>'level'+n+'Btn'));
      assert.equal(await page.locator('#campaignMenu .map-card:visible:enabled').count(),1);
      await page.keyboard.press('Escape');
      await page.locator('.city-pin-herdecke').tap();
      assert.equal(await page.locator('#cityLevelsTitle').innerText(),'Herdecke');
      assert.equal(await page.locator('#level3Btn').isVisible(),true);
      assert.equal(await page.locator('#level4Btn').isVisible(),true);
      assert.equal(await page.locator('#level6Btn').isVisible(),true);
      assert.equal(await page.locator('#level5Btn').isVisible(),false);
      assert.equal(await page.locator('#level3Btn').isDisabled(),true);
      await page.locator('.city-back').tap();
      for(const city of ['oberhausen','hagen','bochum','essen','muelheim'])
        assert.equal(await page.locator('.city-pin-'+city).count(),0);
      const journalToggle=page.locator('[data-menu-journal]');
      const chronicle=page.locator('#portraitChronicle');
      await journalToggle.tap();
      await chronicle.waitFor({state:'visible'});
      assert.equal(await journalToggle.getAttribute('aria-current'),'page');
      assert.equal(await page.locator('#characterScreen').isVisible(),false);
      assert.equal(await chronicle.locator('.chronicle-entry').count(),10);
      assert.equal(await chronicle.locator('.chronicle-entry[data-state="locked"]').count(),9);
      assert.equal(await chronicle.locator('.chronicle-featured h3').innerText(),'Westhofen');
      assert.equal(await chronicle.locator('progress').getAttribute('value'),'0');
      if(output)await page.screenshot({path:path.join(output,`chronicle-${width}.png`),animations:'disabled'});
      await page.locator('[data-menu-target="menuCampaignBtn"]').tap();
      await map.waitFor({state:'visible'});
      assert.equal(await journalToggle.getAttribute('aria-current'),null);
      await page.locator('#portraitMenuOptions').tap();
      await page.locator('#menuSoundBtn').waitFor({state:'visible'});
      await page.locator('#menuBackBtn').tap();
      await map.waitFor({state:'visible'});
      await page.locator('[data-menu-target="collectionBtn"]').tap();
      await page.locator('#inventoryScreen:not(.hidden)').waitFor({state:'visible'});
      await page.locator('#inventoryClose').tap();
      await page.locator('[data-menu-target="menuCampaignBtn"]').tap();
      await map.waitFor({state:'visible'});
      if(width===320){
        await page.locator('.city-pin-schwerte').tap();
        await page.locator('#level7Btn').tap();
      }else await page.locator('.city-resume').tap();
      await page.waitForFunction(()=>['story','levelintro','playing'].includes(DenkmalTestHooks.getState()),null,{timeout:20000});
      assert.equal(await page.evaluate(()=>DenkmalTestHooks.getGame().level),7);
      await page.locator('#tutorialSkip').tap();
      if(width===412){
        assert.deepEqual(await page.evaluate(()=>{
          const g=DenkmalTestHooks.getGame();
          return [g.essence,g.waveTotal,g.developerRun];
        }),[180,9,false]); // journey opening: 180 essence and 9 enemies in wave 1
        const [x,y]=await page.evaluate(()=>{
          const h=DenkmalTestHooks,g=h.getGame(),{camera,zoom,viewDepth}=h.getView();
          return DenkmalLevels.levels[g.level].slots.filter(s=>!h.placementError(s))
            .map(s=>[(s.x-camera.x)*zoom,(s.y-camera.y)*zoom*viewDepth])
            .find(([x,y])=>x>50&&x<innerWidth-50&&y>180&&y<innerHeight-200);
        });
        await page.touchscreen.tap(x,y);
        const choices=page.locator('.touch-context-options [data-tower]');
        await choices.first().waitFor({state:'visible'});
        assert.deepEqual(await choices.evaluateAll(buttons=>buttons.map(b=>b.dataset.tower)),
          ['bow','cannon','mage','rift','barracks','frost','lightning','poison']);
        assert.equal(await page.evaluate(()=>DenkmalTestHooks.getGame().towers.length),0);
        await page.locator('.touch-context-options [data-tower="frost"]').tap();
        assert.deepEqual(await page.evaluate(()=>DenkmalTestHooks.getGame().towers.map(t=>[t.kind,t.damage])),[['frost',14]]);
        await page.evaluate(()=>DenkmalTestHooks.launchWave());
        await page.waitForFunction(()=>DenkmalTestHooks.getGame().waveSpawned>=3);
        if(output)await page.screenshot({path:path.join(output,'westhofen-412.png')});
      }
      await page.evaluate(()=>{
        DenkmalTestHooks.getGame().wave=DenkmalCampaign20.chapter(7).lastWave;
        DenkmalTestHooks.endWave();
      });
      assert.match(await page.locator('#nextLevelBtn').textContent(),/KIRCHENDE/);
      if(width===360){
        await page.locator('#nextLevelBtn').tap();
        await page.waitForFunction(()=>DenkmalTestHooks.getGame().level===3);
        await page.reload({waitUntil:'domcontentloaded'});await ready(page,true);
      }else await page.locator('#completeMenuBtn').tap();
      await map.waitFor({state:'visible'});
      assert.equal(await page.locator('.city-focus').textContent(),'Kirchende');
      assert.equal(await page.locator('#level8Btn').isDisabled(),true);
      assert.equal(await page.locator('#endless7Btn').isEnabled(),true);
      assert.equal(await page.locator('#level3Btn').isEnabled(),true);
      assert.deepEqual(errors,[]);assert.deepEqual(assetFailures,[]);
      console.log(`PASS Android portrait ${width} × ${height}: city map, locks, chronicle, options, inventory and level start`);
      await context.close();
    }
    const saved=await browser.newPage({...devices['Pixel 5'],viewport:{width:360,height:800}});
    await saved.addInitScript(()=>{
      localStorage.setItem('denkmal-level2-unlocked-v1','true');
      localStorage.setItem('denkmal-level7-completed-v1','true');
      localStorage.setItem('td2-developer-mode-v2','enabled');
    });
    await saved.goto(local,{waitUntil:'domcontentloaded'});await ready(saved);
    assert.equal(await saved.locator('#level9Btn').isEnabled(),true,'developer map access is temporary');
    await saved.locator('[data-menu-journal]').tap();
    const savedBook=saved.locator('#portraitChronicle');
    assert.equal(await savedBook.locator('.chronicle-entry[data-state="complete"]').count(),1);
    assert.deepEqual(await savedBook.locator('.chronicle-entry[data-state="open"] h3').allTextContents(),['Kirchende','Heven']);
    assert.equal(await savedBook.locator('.chronicle-entry[data-state="locked"]').count(),7);
    assert.ok((await savedBook.locator('.chronicle-entry[data-state="locked"] h3').allTextContents()).includes('Burg Blankenstein'),'developer access must not unlock castle in a saved legacy profile');
    assert.equal(await savedBook.locator('progress').getAttribute('value'),'1');
    await saved.close();
    console.log('PASS saved campaign progress is separate from developer map access');
    const desktop=await browser.newPage({viewport:{width:1280,height:800}});
    await desktop.goto(local,{waitUntil:'domcontentloaded'});await ready(desktop);
    assert.equal(await desktop.locator('#startScreen.td2-portrait-menu').count(),0);
    assert.equal(await desktop.locator('#menuCampaignBtn').isVisible(),true);
    await desktop.locator('[data-menu-journal]').click();
    await desktop.locator('#characterScreen:not(.hidden) #journalPanel:not(.hidden)').waitFor({state:'visible'});
    assert.equal(await desktop.locator('#portraitChronicle').isVisible(),false);
    console.log('PASS desktop keeps its existing landing');
  } finally {await browser.close();}
})().catch(error=>{console.error(error);console.log('::error::'+String(error&&error.stack||error).replace(/\n/g,'%0A'));process.exitCode=1;}).finally(()=>server.close());

