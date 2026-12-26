/* Run against build.cjs output. Serve exactly one file, with no external assets. */
'use strict';
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium,devices} = require('playwright');
const html = fs.readFileSync(process.argv[2]);
const output = process.env.TD2_MENU_SCREENSHOTS;
const server = http.createServer((req,res)=>{
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  res.end(html);
});
const route=[7,3,4,5,6,8,9];
const clear = page => page.evaluate(()=>({...localStorage}));
async function snap(page, name) {
  await page.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.all([...document.images].map(img=>img.decode()));
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  });
  const errors=await page.evaluate(()=>{
    const problems=[];
    const visible=selector=>[...document.querySelectorAll(selector)].filter(el=>el.offsetWidth);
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
    const play=document.querySelector('.home .gold');
    if(play && (play.getBoundingClientRect().bottom>document.querySelector('nav').getBoundingClientRect().top ||
      document.querySelector('.modes').getBoundingClientRect().bottom>document.querySelector('nav').getBoundingClientRect().top+1))
      problems.push('fold');
    if(/undefined|NaN|\[object Object\]/.test(document.body.innerText))problems.push('missing label');
    if(document.documentElement.lang==='en' && /Kapitelreise|Verfügbar|Gesperrt|Abgeschlossen|Schmiede|Wellen|Entwicklermodus|Wechseln|Zurück|Rüstung|Helden|Erinnerungen|Fortschritt|Angelegt|Ausrüstung/.test(document.body.innerText))
      problems.push(['translation',document.body.innerText]);
    return problems;
  });
  assert.deepEqual(errors,[],name+' · '+JSON.stringify(errors));
  if(output)await page.screenshot({path:path.join(output,name+'.png'),animations:'disabled'});
}
async function check(browser,width,height,url) {
  const page=await browser.newPage({...(width<800?devices['Pixel 5']:{}),viewport:{width,height},deviceScaleFactor:1});
  page.setDefaultTimeout(10000);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('request',req=>{if(req.url()!==url&&!req.url().startsWith('data:'))errors.push(req.url());});
  const see=selector=>page.locator(selector).waitFor({state:'visible'});
  const click=selector=>width<800?page.tap(selector):page.click(selector);
  const shot=id=>snap(page,id+'-'+width);
  const action=id=>click('[data-action="'+id+'"]');
  const go=id=>click('[data-go="'+id+'"]');
  const text=selector=>page.locator(selector).innerText();
  await page.goto(url);
  await see('#languageChoice');
  await shot('lang');
  await click('#languageChoice button[lang="de"]');
  await see('[data-action="start-7"]');
  assert.match(await text('.hero-switch'),/Marcel/i);
  await shot('after');
  await go('chapters');
  assert.deepEqual(await page.locator('.chapter').evaluateAll(nodes=>nodes.map(el=>Number(el.dataset.chapter))),route);
  assert.equal(await page.locator('.chapter.locked').count(),6);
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
  assert.equal(await page.locator('.pin').count(),5);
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
  await go('journey');await see('.home');
  assert.match(await text('.hero-switch'),/Kim/i);
  await shot('kim');
  await action('switch');
  await go('armory');
  await shot('armory');
  await click('[data-item="starter-ember"]');
  assert.equal(await page.locator('.item').count(),2);
  await click('[data-kit="forge"]');
  await shot('forge');
  await go('options');
  await shot('options');
  assert.match(await text('[data-action="pref-volume"]'),/100%/);
  await action('pref-volume');
  assert.match(await text('[data-action="pref-volume"]'),/70%/);
  await action('developer');await action('toggleDev');
  await action('test-11');await see('.detail');
  assert.equal(await page.locator('[data-action^="victory"]').count(),0);
  await action('home');await see('.home');
  await action('language');
  await see('html[lang=en] .home');
  assert.equal(await page.locator('#languageChoice').count(),0);
  assert.equal(await text('.gold'),'Begin the Watch');
  await shot('english');
  await go('endless');
  assert.equal(await page.locator('[data-action^="survival"]').count(),0);
  await go('journey');await see('.home');
  await go('rush');await see('.rush');
  assert.match(await page.locator('.rush a').getAttribute('href'),/\/ansturm\/$/);
  await go('journey');await see('.home');
  if(width===360) {
    for(const tab of ['heroes','armory','options','atlas','chapters']){
      await go(tab);
      await shot('en-'+tab);
      await go('journey');await see('.home');
    }
    for (const [i,id] of route.entries()) {
      await shot('watch-'+id);
      await action('start-'+id);
      await see('[data-action="victory-'+id+'"]');
      await action('victory-'+id);
      await see('.home');
      assert.equal(await text('.progress b'),(i+1)+' / 7');
      if(!i) {
        await go('endless');await action('survival-7');
        assert.equal(await page.locator('[data-action^="victory"]').count(),0);
        await action('home');await see('.home');
      }
    }
    await go('chapters');
    assert.equal(await page.locator('.chapter.complete').count(),7);
    await shot('completed');
    await go('journey');await see('.home');
  }
  assert.deepEqual(await clear(page),{'td2-language':'en'});
  await page.reload();await see('.home');
  assert.equal(await page.locator('#languageChoice').count(),0);
  await see('[data-action="start-7"]');
  await action('language');await see('html[lang=de] .home');
  await page.evaluate(()=>{
    const store=(key,data)=>localStorage.setItem(key,JSON.stringify({schemaVersion:1,lastUpdated:1,data}));
    store('denkmal-progress-v2',{level2:false,level4:false,level5:false,level6:false,level7:true});
    store('denkmal-preferences-v1',{character:'kim',graphics:'low',sound:false,zoom:'wide',tutorialSeen:true,telemetry:false});
    localStorage.setItem('td2.restoration.level7','2');
  });
  const saved=await clear(page);
  await page.reload();await see('[data-action="start-3"]');
  assert.match(await text('.hero-switch'),/Kim/i);
  await shot('saved');
  await go('chapters');
  assert.equal(await page.locator('[data-chapter="8"].open').count(),1,'legacy Heven');
  assert.match(await text('[data-chapter="7"]'),/2 \/ 3/);
  await shot('mixed');
  await click('[data-chapter="3"]');
  await action('start-3');await action('victory-3');
  await see('[data-action="start-4"]');
  assert.deepEqual(await clear(page),saved);
  if (width===360) {
    // Fresh English choice and a live language handoff with an in-memory win.
    await page.evaluate(()=>localStorage.clear());
    await page.reload();
    await click('#languageChoice button[lang="en"]');
    await see('html[lang=en] .home');
    await action('switch');
    await action('start-7');await action('victory-7');
    await see('[data-action="start-3"]');
    await action('language');
    await see('html[lang=de] [data-action="start-3"]');
    assert.match(await text('.hero-switch'),/Kim/i);
    await go('chapters');
    assert.equal(await page.locator('[data-chapter="8"].locked').count(),1,'new Westhofen victories do not open Heven');
    await go('options');
    await action('language');
    await see('html[lang=en] .options');
    await action('back');await see('.cards');
    await go('journey');await see('.home');
    await page.reload();await see('[data-action="start-7"]');
    assert.deepEqual(await clear(page),{'td2-language':'en'});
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
      await check(browser,...size,'http://127.0.0.1:'+server.address().port+'/');
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
