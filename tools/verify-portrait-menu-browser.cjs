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
const ready = page => page.locator('#td2Loading').waitFor({state:'detached',timeout:45000});

(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const local = 'http://127.0.0.1:'+server.address().port+'/';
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
      const shell=page.locator('#startScreen.td2-portrait-menu'), map=page.locator('#campaignMenu .world-map');
      await shell.waitFor({state:'visible'});await map.waitFor({state:'visible'});
      await page.locator('.world-map-detail button:not([hidden])').filter({hasText:'Spielen'}).waitFor({state:'visible'});
      assert.equal(await map.locator('.map-card').count(),8);
      assert.equal(await map.locator('.map-card:disabled').count(),7);
      assert.equal(await page.locator('#startBtn').getAttribute('aria-current'),'true');
      assert.equal(await page.locator('#menuHomeActions').isVisible(),false);
      assert.equal(await page.locator('.portrait-ansturm').getAttribute('href'),'ansturm/');
      const icons=await page.locator('.v095-bottom-nav span').evaluateAll(elements=>elements.map(e=>getComputedStyle(e).backgroundImage));
      assert.equal(icons.length,5);
      assert.ok(icons.every(icon=>icon.includes('/portrait-v095/icon-')),JSON.stringify(icons));
      assert.match(await page.locator('#menuVersionTop').innerText(),/ALPHA · LOKAL/);
      const regions=await page.evaluate(()=>{
        const rect=s=>document.querySelector(s).getBoundingClientRect();
        const nodes=[...document.querySelectorAll('.world-map .map-card')].map(e=>{
          const {left,right,top,bottom}=e.getBoundingClientRect();return {left,right,top,bottom};
        });
        return {overflow:document.documentElement.scrollWidth>innerWidth,map:rect('.world-map').toJSON(),nodes};
      });
      assert.equal(regions.overflow,false);
      for(const q of regions.nodes)assert.ok(q.left>=regions.map.left-1&&q.right<=regions.map.right+1&&q.top>=regions.map.top-1&&q.bottom<=regions.map.bottom+1,`chapter within map ${width}: ${JSON.stringify(q)}`);
      const chapterImages=await map.locator('.map-card img').evaluateAll(imgs=>imgs.length);
      assert.equal(chapterImages,8);
      if(output) {
        await page.locator('#campaignMenu .map-card img').evaluateAll(async images=>{
          await Promise.all(images.map(img=>img.decode()));
        });
        await page.screenshot({path:path.join(output,`portrait-${width}.png`),animations:'disabled'});
      }
      const journalToggle=page.locator('[data-menu-journal]');
      const chronicle=page.locator('#portraitChronicle');
      await journalToggle.tap();
      await chronicle.waitFor({state:'visible'});
      assert.equal(await journalToggle.getAttribute('aria-current'),'page');
      assert.equal(await page.locator('#characterScreen').isVisible(),false);
      assert.equal(await chronicle.locator('.chronicle-entry').count(),8);
      assert.equal(await chronicle.locator('[data-state="locked"]').count(),7);
      assert.equal(await chronicle.locator('.chronicle-featured h3').innerText(),'Einleitung');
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
      await page.locator('.campaign-view-switch button').filter({hasText:'Levelgalerie'}).tap();
      assert.equal(await map.count(),0,'legacy gallery remains accessible');
      await page.locator('.campaign-view-switch button').filter({hasText:'Kampagnenkarte'}).tap();
      await map.waitFor({state:'visible'});
      await page.locator('.world-map-detail button:not([hidden])').filter({hasText:'Spielen'}).tap();
      await page.waitForFunction(()=>['story','levelintro','playing'].includes(DenkmalTestHooks.getState()),null,{timeout:20000});
      assert.equal(await page.evaluate(()=>DenkmalTestHooks.getGame().level),1);
      assert.deepEqual(errors,[]);assert.deepEqual(assetFailures,[]);
      console.log(`PASS Android portrait ${width} × ${height}: landing, 8 chapters, 7 locked, chronicle, options, inventory, gallery and level start`);
      await context.close();
    }
    const saved=await browser.newPage({...devices['Pixel 5'],viewport:{width:360,height:800}});
    await saved.addInitScript(()=>{
      localStorage.setItem('denkmal-level2-unlocked-v1','true');
      localStorage.setItem('td2-developer-mode-v2','enabled');
    });
    await saved.goto(local,{waitUntil:'domcontentloaded'});await ready(saved);
    assert.equal(await saved.locator('#level8Btn').isEnabled(),true,'developer map access is temporary');
    await saved.locator('[data-menu-journal]').tap();
    const savedBook=saved.locator('#portraitChronicle');
    assert.equal(await savedBook.locator('.chronicle-entry[data-state="complete"]').count(),1);
    assert.equal(await savedBook.locator('.chronicle-entry[data-state="open"] h3').innerText(),'Labyrinth');
    assert.equal(await savedBook.locator('.chronicle-entry[data-state="locked"]').count(),6);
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
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
