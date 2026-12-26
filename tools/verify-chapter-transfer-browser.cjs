/* Real Chromium chapter export/import through the player-facing inventory. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=process.env.TD2_ENVIRONMENT_ROOT||path.resolve(__dirname,'../dist');
const output=process.env.TD2_CHAPTER_TRANSFER_OUT||'/tmp/td2-chapter-transfer';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.json':'application/json'};
const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  fs.readFile(file,(err,data)=>{res.writeHead(err?404:200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(err?'missing':data);});
});
(async()=>{
  fs.mkdirSync(output,{recursive:true});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({headless:true,executablePath:process.env.TD2_CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
  const results=[];
  try{
    for(const mobile of [false,true]){
      const context=await browser.newContext({viewport:mobile?{width:412,height:915}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,acceptDownloads:true});
      await context.addInitScript(()=>{
        localStorage.setItem('denkmal-level2-unlocked-v1','true');
        localStorage.setItem('denkmal-level7-completed-v1','true');
        localStorage.setItem('denkmal-loot-v1','chapter-browser-loot-sentinel');
        localStorage.setItem('td2-developer-mode-v2','enabled');
      });
      const page=await context.newPage(),errors=[],failed=[];
      page.on('pageerror',error=>errors.push(error.message));page.on('requestfailed',request=>failed.push({url:request.url(),error:request.failure()?.errorText}));
      await page.route('https://fonts.googleapis.com/**',route=>route.fulfill({status:200,contentType:'text/css',body:'/* QA: existing fallback fonts. */'}));
      await page.goto(`http://127.0.0.1:${server.address().port}/index.html`,{waitUntil:'domcontentloaded'});
      await page.locator('#languageChoice button[lang=de]').click();
      await page.locator('#td2Loading').waitFor({state:'detached',timeout:45000});
      await page.locator('[data-go=options]').click();await page.locator('[data-action=saves]').click();
      await page.locator('#inventoryScreen').waitFor({state:'visible'});
      const downloadEvent=page.waitForEvent('download');await page.locator('#chapterExportBtn').click();
      const download=await downloadEvent;assert.equal(download.suggestedFilename(),'Denkmal-TD2-Kapitel.json');
      const downloadPath=await download.path(),exported=JSON.parse(fs.readFileSync(downloadPath,'utf8'));
      assert.equal(exported.format,'denkmal-td2/chapter-flags/v1');assert.equal(exported.flags.level2,true);assert.equal(exported.flags.level7,true);
      exported.flags.level5=true;
      await page.locator('#chapterImportFile').setInputFiles({name:'kapitel.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(exported))});
      await page.locator('#lootConfirm').waitFor({state:'visible'});
      assert.equal(await page.evaluate(()=>DenkmalLevels.level5Completed),false,'confirmation is mandatory');
      await page.getByRole('button',{name:'BESTÄTIGEN',exact:true}).click();
      await page.locator('#lootNotice').filter({hasText:'Kapitel übernommen'}).waitFor({state:'visible'});
      const saved=await page.evaluate(()=>({progress:JSON.parse(localStorage.getItem('denkmal-progress-v2')),loot:localStorage.getItem('denkmal-loot-v1'),developer:localStorage.getItem('td2-developer-mode-v2')}));
      assert.equal(saved.progress.data.level2,true);assert.equal(saved.progress.data.level5,true);assert.equal(saved.progress.data.level7,true);
      assert.equal(saved.loot,'chapter-browser-loot-sentinel');assert.equal(saved.developer,'enabled');
      const screenshot=path.join(output,`${mobile?'touch':'desktop'}-chapter-transfer.png`);
      await page.locator('#inventoryScreen').screenshot({path:screenshot,animations:'disabled',timeout:15000});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'no horizontal page overflow');
      await page.locator('#inventoryClose').click();await page.locator('[data-go=journey]').click();
      await page.locator('[data-go=chapters]').click();
      await page.locator('[data-chapter="6"].open').waitFor();
      await page.locator('[data-chapter="8"].open').waitFor();
      assert.equal(await page.locator('#level6Btn').isEnabled(),true,'imported level5 flag refreshes chapter VI access');
      assert.equal(await page.locator('#level8Btn').isEnabled(),true,'imported level7 flag refreshes chapter VIII access');
      assert.deepEqual(errors,[],'no JavaScript runtime errors');
      assert.equal(failed.filter(r=>new URL(r.url).origin===new URL(page.url()).origin).length,0,'no local asset failures');
      results.push({touchEmulation:mobile,exportedFlags:exported.flags,savedFlags:saved.progress.data,screenshot:path.basename(screenshot),errors,failedRequests:failed});
      await context.close();
    }
    fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({chromium:browser.version(),physicalAndroidTested:false,results},null,2));
    console.log(JSON.stringify({chromium:browser.version(),chapterTransferScenarios:results.length,physicalAndroidTested:false}));
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
