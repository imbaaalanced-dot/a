'use strict';
const {chromium,devices}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.argv[3]||'/tmp/td2-menu-art';
const url=process.argv[2]||'http://127.0.0.1:8782/';
async function run(){
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.TD2_CHROMIUM_PATH});
  try {
    for(const mobile of [true,false]){
      const page=await browser.newPage(mobile?{...devices['Pixel 5'],viewport:{width:390,height:844},deviceScaleFactor:1}:{viewport:{width:1280,height:800}});
      const errors=[],requests=[];
      const scenery=[];
      page.on('request',r=>{if(r.url().includes('memorial-yard-'))scenery.push(r.url());});
      page.on('pageerror',e=>errors.push(e.message));
      page.on('request',r=>{if(r.url().includes('v095-gen/'))requests.push(r.url().split('/').pop());});
      const orientation=mobile?'portrait':'landscape';
      const check=async (selector,name,side=orientation)=>{
        await page.waitForFunction(([selector,file])=>{
          const el=document.querySelector(selector);
          return el && el.offsetWidth && getComputedStyle(el).backgroundImage.includes(file);
        },[selector,name+'-bg-'+side+'.webp'],{timeout:15000});
        await page.screenshot({animations:'disabled',path:out+'/'+orientation+'-'+name+'-'+side+'.png'});
      };
      await page.goto(url,{waitUntil:'domcontentloaded'});
      await page.locator('#td2Loading').waitFor({state:'detached',timeout:60000});
      await check('#startScreen','menu');
      assert.deepEqual(scenery,[],'no legacy yard downloads on a healthy start');
      if(!mobile)await page.locator('#menuCampaignBtn').click();
      await check('#campaignMenu .world-map','worldmap');
      assert.ok(!requests.some(r=>r.includes('inventory')));
      await page.keyboard.press('i');
      await check('#inventoryScreen','inventory');
      assert.equal(new Set(requests).size,3);
      if(mobile){
        await page.setViewportSize({width:844,height:390});
        await check('#inventoryScreen','inventory','landscape');
        await page.setViewportSize({width:390,height:844});
        await check('#inventoryScreen','inventory');
      }
      await page.keyboard.press('Escape');
      await page.locator('#inventoryScreen').waitFor({state:'hidden'});
      assert.deepEqual(errors,[]);
      console.log(orientation,requests);
      await page.close();
    }
    const fallback=await browser.newPage({viewport:{width:1280,height:800}});
    const blocked=[];
    await fallback.route('**/v095-gen/**',route=>{
      blocked.push(route.request().url());
      return route.abort();
    });
    const failed=name=>fallback.waitForEvent('requestfailed',request=>request.url().endsWith(name+'-bg-landscape.webp'));
    const menuFailed=failed('menu');
    await fallback.goto(url,{waitUntil:'domcontentloaded'});
    await fallback.locator('#td2Loading').waitFor({state:'detached',timeout:60000});
    await menuFailed;
    await fallback.waitForFunction(()=>document.querySelector('.menu-scene img:not(.menu-scene-mobile)')?.naturalWidth>0);
    await Promise.all([failed('worldmap'),fallback.locator('#menuCampaignBtn').click()]);
    await fallback.waitForFunction(()=>document.querySelector('#campaignMenu .world-map')?.offsetWidth);
    await Promise.all([failed('inventory'),fallback.keyboard.press('i')]);
    await fallback.locator('#inventoryScreen').waitFor({state:'visible'});
    assert.equal(new Set(blocked).size,3);
    assert.equal(await fallback.locator('.td2-backdrop-ready').count(),0);
    assert.match(await fallback.locator('#campaignMenu .world-map').evaluate(el=>getComputedStyle(el).backgroundImage),/ruhr-ardey-map/);
    console.log('Blocked images: original basemap and menu controls available');
    await fallback.close();
  } finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
