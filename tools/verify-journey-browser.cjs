/* Default production menu, real touch actions, isolated storage per device. */
'use strict';
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium,devices} = require('playwright');
const root=process.env.TD2_ENVIRONMENT_ROOT||path.resolve(__dirname,'../dist');
const output=process.env.TD2_MENU_SCREENSHOTS;
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.json':'application/json'};
const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  fs.readFile(file,(err,data)=>{res.writeHead(err?404:200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(err?'missing':data);});
});
const route=[7,3,4,5,6,8,9,11,13,14];
const storage = page => page.evaluate(()=>({...localStorage}));
async function snap(page, name) {
  await page.evaluate(async()=>{
    await document.fonts.ready;
    const menu=document.querySelector('#languageChoice')||document.querySelector('#journeyHost').shadowRoot;
    await Promise.all([...menu.querySelectorAll('img')].map(img=>{img.loading='eager';return img.decode();}));
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  });
  const errors=await page.evaluate(()=>{
    const problems=[];
    const menu=document.querySelector('#languageChoice')||document.querySelector('#journeyHost').shadowRoot.querySelector('#menu');
    const visible=selector=>[...menu.querySelectorAll(selector)].filter(el=>el.offsetWidth);
    for(const el of visible('button,a')){
      const {width,height}=el.getBoundingClientRect();
      if(width<44||height<44) problems.push(['target',el.textContent,width,height]);
    }
    const pins=visible('.pin').map(el=>el.getBoundingClientRect());
    for (const [i,a] of pins.entries()) for (const b of pins.slice(i+1)) {
      if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top) problems.push('overlap');
    }
    for(const el of visible('main,nav,header,.language,.gold,.modes button,nav button,.chapter,.hero-switch,.map')){
      if(el.scrollWidth>el.clientWidth+1)problems.push(['horizontal overflow',el.className,el.scrollWidth,el.clientWidth]);
    }
    const play=menu.querySelector('.home .gold');
    if(play && (play.getBoundingClientRect().bottom>menu.querySelector('nav').getBoundingClientRect().top ||
      menu.querySelector('.modes').getBoundingClientRect().bottom>menu.querySelector('nav').getBoundingClientRect().top+1))
      problems.push('fold');
    if(/undefined|NaN|\[object Object\]/.test(menu.innerText))problems.push('missing label');
    if(document.documentElement.lang==='en' && /Kapitelreise|Verfügbar|Gesperrt|Abgeschlossen|Schmiede|Wellen|Entwicklermodus|Wechseln|Zurück|Rüstung|Helden|Erinnerungen|Fortschritt|Angelegt|Ausrüstung/.test(menu.innerText))
      problems.push(['translation',menu.innerText]);
    return problems;
  });
  assert.deepEqual(errors,[],name+' · '+JSON.stringify(errors));
  if(output)await page.screenshot({path:path.join(output,name+'.png'),animations:'disabled'});
}
async function check(browser,width,height,url) {
  const page=await browser.newPage({...(width<800?devices['Pixel 5']:{}),viewport:{width,height},deviceScaleFactor:1});
  page.setDefaultTimeout(20000);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('response',response=>{if(response.status()>=400)errors.push([response.status(),response.url()]);});
  page.on('request',req=>{if(/^https?:/.test(req.url())&&new URL(req.url()).origin!==new URL(url).origin)errors.push(req.url());});
  const see=selector=>page.locator(selector).waitFor({state:'visible'});
  const click=selector=>width<800?page.tap(selector):page.click(selector);
  const shot=id=>snap(page,id+'-'+width);
  const action=id=>click('[data-action="'+id+'"]');
  const go=id=>click('[data-go="'+id+'"]');
  const text=selector=>page.locator(selector).innerText();
  const ready=async()=>{
    await page.locator('#td2Loading').waitFor({state:'detached',timeout:45000});
    await see('#startScreen.journey-on');
  };
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await see('#languageChoice');
  await shot('lang');
  await click('#languageChoice button[lang="de"]');
  await ready();
  await see('[data-action="start-7"]');
  assert.match(await text('.hero-switch'),/Marcel/i);
  await shot('after');
  await go('chapters');
  assert.deepEqual(await page.locator('.chapter').evaluateAll(nodes=>nodes.map(el=>Number(el.dataset.chapter))),route);
  assert.equal(await page.locator('.chapter.locked').count(),9);
  for (const id of route) {
    const waves=await page.evaluate(id=>{
      const c=DenkmalCampaign20.chapter(id)||DenkmalLevels.levels[id];
      return c.lastWave-c.firstWave+1;
    },id);
    assert.ok((await text('[data-chapter="'+id+'"] .facts')).includes(waves+' Wellen'));
  }
  await shot('chapters');
  await click('[data-chapter="9"]');
  assert.match(await text('.detail'),/4 Wellen/);
  assert.equal(await page.locator('.gold').count(),0);
  await shot('locked');
  await page.goBack();
  await see('.cards');
  await page.keyboard.press('Escape');
  await see('.home');
  await go('atlas');
  assert.equal(await page.locator('.pin').count(),7);
  for(const name of ['Hagen','Bochum','Essen','Mülheim','Oberhausen']) assert.ok((await text('.atlas-foot')).includes(name));
  await shot('atlas');
  await click('[data-city="Herdecke"]');
  assert.equal(await page.locator('.chapter').count(),3);
  assert.match(await text('.cards'),/1927/);
  await shot('herdecke');
  await click('[data-chapter="3"]');
  assert.equal(await page.locator('.gold').count(),0);
  await action('back');await see('.cards');
  await action('back');await see('.atlas');
  await go('heroes');
  await shot('heroes');
  await click('[data-hero="kim"]');
  assert.equal(await page.locator('[data-hero=kim]').getAttribute('aria-pressed'),'true');
  assert.match(await text('.heroes blockquote'),/Ich bin Kim/);
  await go('journey');await see('.home');
  assert.match(await text('.hero-switch'),/Kim/i);
  await shot('kim');
  await action('switch');
  await go('armory');
  await shot('armory');
  await click('[data-item="starter-ember"]');
  await see('#inventoryScreen.journey-gear');
  await click('#inventoryClose');
  await see('.armory');
  await click('[data-kit="bag"]');
  await shot('bag');
  await click('[data-kit="forge"]');
  await shot('forge');
  await go('options');
  await shot('options');
  assert.match(await text('[data-action="pref-volume"]'),/100%/);
  await action('pref-volume');
  assert.match(await text('[data-action="pref-volume"]'),/70%/);
  if(width===360){
    for(const [key,value] of [['sound','Aus'],['graphics','Sparmodus'],['zoom','Standard'],['telemetry','An']]){
      await action('pref-'+key);
      assert.ok((await text('[data-action="pref-'+key+'"]')).includes(value));
    }
    await action('mixer');await see('[data-mix=master]');
    assert.equal(await page.locator('[data-mix=master]').inputValue(),'70');
    await page.locator('[data-mix=music]').press('Home');
    assert.equal(await page.locator('#optionsMenu [data-audio-bus=music]').inputValue(),'0');
    await action('back');await see('.options');
    await action('saves');await see('#journeySaveHint');
    await page.goBack();await see('.options');
  }
  await action('developer');await action('toggleDev');
  await see('[data-action=test-11]');
  assert.equal(await page.locator('[data-action^="test-"]').count(),13);
  await shot('developer');
  const beforeCastle=await storage(page);
  assert.equal(await page.evaluate(()=>DenkmalAssets.status(DenkmalAssets.levelAssets[11][0])),'unrequested');
  await action('test-11');
  await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing'&&DenkmalTestHooks.getGame().level===11);
  assert.equal(await text('#compactWave'),'1/20');
  const assets=await page.evaluate(()=>DenkmalAssets.levelAssets[11].map(url=>DenkmalAssets.status(url)));
  assert.ok(assets.every(status=>status==='ready'),'castle art is decoded before entry');
  await page.evaluate(()=>DenkmalTestHooks.hideToast());
  if(output)await page.screenshot({path:path.join(output,'blankenstein-'+width+'.png')});

  if(width===360){
    const [x,y]=await page.evaluate(()=>{
      const {camera,zoom,viewDepth}=DenkmalTestHooks.getView();
      const slot=DenkmalLevels.levels[11].slots.at(-1);
      return [(slot.x-camera.x)*zoom,(slot.y-camera.y)*zoom*viewDepth];
    });
    await page.touchscreen.tap(x,y);
    await page.locator('.touch-context-options [data-tower=bow]').tap();
    assert.ok(await page.evaluate(()=>{
      const tower=DenkmalTestHooks.getGame().towers[0];
      const slot=DenkmalLevels.levels[11].slots.at(-1);
      return tower?.kind==='bow'&&tower.x===slot.x&&tower.y===slot.y;
    }),'touch auto-walk reaches the northern air defence pad');
  }
  await page.evaluate(()=>{
    const game=DenkmalTestHooks;
    game.pauseGame();
    game.developerAction('jump',10);
    game.resumeGame();
    game.launchWave();
  });
  await page.waitForFunction(()=>document.querySelector('#bossName').textContent.includes('TORWÄCHTER'));
  if(width<800)assert.ok(await page.locator('#compactWave').evaluate(el=>el.scrollWidth<=el.clientWidth),'10/20 fits the compact HUD');
  if(output)await page.screenshot({path:path.join(output,'blankenstein-boss-'+width+'.png')});
  await page.evaluate(()=>{
    DenkmalTestHooks.getGame().wave=20;
    DenkmalTestHooks.endWave();
  });
  assert.equal(await text('#levelCompleteTitle'),'BURG BLANKENSTEIN IST SICHER');
  await click('#completeMenuBtn');
  assert.equal(await page.evaluate(()=>DenkmalAssets.status(DenkmalAssets.levelAssets[11][0])),'unrequested');
  assert.deepEqual(await storage(page),beforeCastle,'test chapter leaves local storage untouched');
  if(width===360){
    await go('options');await action('developer');
    const beforeGut=await storage(page);
    await action('test-12');
    await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing'&&DenkmalTestHooks.getGame().level===12);
    assert.ok(await page.evaluate(()=>DenkmalAssets.levelAssets[12].every(url=>DenkmalAssets.status(url)==='ready')));
    if(output)await page.screenshot({path:path.join(output,'gutschede-'+width+'.png')});
    await page.evaluate(()=>{DenkmalTestHooks.getGame().wave=20;DenkmalTestHooks.endWave();});
    assert.match(await text('#levelCompleteTitle'),/GUT SCHEDE/);
    await click('#completeMenuBtn');
    assert.deepEqual(await storage(page),beforeGut,'Gut Schede leaves local storage untouched');
  }
  await go('options');
  await action('developer');
  await action('toggleDev');
  await go('journey');await see('.home');
  await action('language');
  await see('html[lang=en] .home');await ready();
  assert.equal(await page.locator('#languageChoice').count(),0);
  assert.equal(await text('.gold'),'Begin the Watch');
  assert.equal(await page.locator('.language svg:first-child path[fill="#012169"]').count(),1);
  await shot('english');
  await go('endless');
  assert.equal(await page.locator('[data-action^="survival"]').count(),0);
  await go('journey');await see('.home');
  await go('rush');await see('.rush');
  assert.equal(await page.locator('.rush .gold').getAttribute('href'),'https://gitlab.com/imbaaalanced/ansturm');
  assert.equal(await page.locator('.rush .row').getAttribute('href'),'ansturm-save-export.html');
  await shot('rush');
  await go('journey');await see('.home');
  if(width===360) {
    for(const tab of ['heroes','armory','options','atlas','chapters']){
      await go(tab);
      await shot('en-'+tab);
      if(tab==='armory'){
        await click('[data-kit="forge"]');
        assert.match(await text('.armory'),/favourite or equipped/);
      }
      if(tab==='heroes')assert.match(await text('.heroes blockquote'),/I am Marcel/);
      await go('journey');await see('.home');
    }
  }
  assert.equal((await storage(page))['td2-language'],'en');
  await page.reload();await ready();
  assert.equal(await page.locator('#languageChoice').count(),0);
  await see('[data-action="start-7"]');
  await action('language');await see('html[lang=de] .home');await ready();
  await page.evaluate(()=>{
    const store=(key,data)=>localStorage.setItem(key,JSON.stringify({schemaVersion:1,lastUpdated:1,data}));
    store('denkmal-progress-v2',{level2:false,level4:false,level5:false,level6:false,level7:true});
    store('denkmal-preferences-v1',{character:'kim',graphics:'low',sound:false,zoom:'wide',tutorialSeen:true,telemetry:false});
    localStorage.setItem('td2.restoration.level7','2');
  });
  const saved=await storage(page);
  await page.reload();await ready();await see('[data-action="start-3"]');
  assert.match(await text('.hero-switch'),/Kim/i);
  await shot('saved');
  await go('chapters');
  assert.equal(await page.locator('[data-chapter="8"].open').count(),1,'legacy Heven');
  assert.match(await text('[data-chapter="7"]'),/2 \/ 3/);
  await shot('mixed');
  await click('[data-chapter="3"]');
  await see('[data-action=start-3]');
  const current=await storage(page);
  for (const key of ['denkmal-progress-v2','denkmal-loot-v1','td2.restoration.level7'])
    assert.equal(current[key],saved[key],key+' must survive menu navigation');

  if (width===360) {
    await go('journey');await see('.home');
    await page.evaluate(()=>localStorage.clear());
    await page.reload();
    await click('#languageChoice button[lang="en"]');
    await ready();
    await see('html[lang=en] .home');
    await action('switch');
    await shot('watch-7');
    await action('start-7');
    await page.locator('#tutorialSkip').tap({timeout:45000});
    await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing');
    assert.deepEqual(await page.evaluate(()=>{
      const g=DenkmalTestHooks.getGame();
      return [g.level,g.hero.character,g.developerRun];
    }),[7,'kim',false]);
    if(output)await page.screenshot({path:path.join(output,'playing.png')});
    // Fast-forward only after a real start. The actual victory handler writes the save.
    await page.evaluate(()=>{
      DenkmalTestHooks.getGame().wave=DenkmalCampaign20.chapter(7).lastWave;
      DenkmalTestHooks.endWave();
    });
    await click('#completeMenuBtn');
    await see('[data-action=start-3]');
    await action('language');
    await see('html[lang=de] [data-action=start-3]');await ready();
    assert.match(await text('.hero-switch'),/Kim/i);
    await go('chapters');
    assert.equal(await page.locator('[data-chapter="8"].locked').count(),1,'new Westhofen victories do not open Heven');
    await go('options');
    await action('language');
    await see('html[lang=en] .options');await ready();
    await action('back');await see('.cards');
    await go('journey');await see('.home');
    await go('endless');await see('[data-action=survival-7]');
    await go('journey');await see('.home');
    for(const [index,id] of route.entries()){
      if(!index)continue;
      await shot('watch-'+id);
      await see('[data-action=start-'+id+']');
      if(id===11){
        await action('start-11');
        await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing'&&DenkmalTestHooks.getGame().level===11);
        assert.equal(await page.evaluate(()=>DenkmalTestHooks.getGame().developerRun),false,'normal chapter, not DEV');
        assert.equal(await text('#compactWave'),'1/20');
        assert.ok(await page.evaluate(()=>DenkmalAssets.levelAssets[11].every(url=>DenkmalAssets.status(url)==='ready')));
        if(output)await page.screenshot({path:path.join(output,'blankenstein-campaign-'+width+'.png')});
        await page.evaluate(()=>{DenkmalTestHooks.getGame().wave=20;DenkmalTestHooks.endWave();});
        assert.equal(await page.evaluate(()=>DenkmalLevels.level11Completed),true,'regular victory saves castle');
        await click('#completeMenuBtn');
        await see('.home');
      }else await page.evaluate(id=>{
        if(id===3)DenkmalLoot.create().claimKirchendeCompletion();
        else DenkmalLevels['completeLevel'+id]();
      },id);
      await page.reload();await ready();
      assert.equal(await text('.progress b'),(index+1)+' / 10');
    }
    await go('chapters');
    assert.equal(await page.locator('.chapter.complete').count(),10);
    await shot('completed');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS',width,height);
  await page.close();
}
(async()=>{
  if(output)fs.mkdirSync(output,{recursive:true});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({executablePath:process.env.TD2_CHROMIUM_EXECUTABLE||undefined});
  try {
    for(const size of [[320,568],[360,800],[412,915],[1366,800]])
      await check(browser,...size,'http://127.0.0.1:'+server.address().port+'/index.html');
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
