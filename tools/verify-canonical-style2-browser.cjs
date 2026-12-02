/* Chromium smoke: canonical hero/tower art, desktop and touch emulation. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.join(__dirname,'../dist');
const screenshots=process.env.TD2_CANONICAL_ART_OUT||'/tmp/td2-canonical-art-pilot';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  fs.readFile(file,(error,data)=>{res.writeHead(error?404:200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(error?'not found':data);});
});
(async()=>{
  fs.mkdirSync(screenshots,{recursive:true});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader']});
  const results=[];
  try{
    for(const mobile of [false,true]){
      const context=await browser.newContext({viewport:mobile?{width:412,height:915}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
      const page=await context.newPage(),errors=[],missing=[],requests=[];
      page.on('pageerror',error=>errors.push(error.message));
      page.on('response',response=>{if(response.status()>=400)missing.push(response.url());});
      page.on('request',request=>requests.push(request.url()));
      await page.goto(`http://127.0.0.1:${server.address().port}/index.html`,{waitUntil:'networkidle'});
      await page.locator('#td2Loading').waitFor({state:'detached',timeout:45000});
      const device=mobile?'mobile-touch':'desktop';
      await page.locator('#menuCharacterBtn').click();
      await page.locator('#heroMenu').waitFor({state:'visible'});
      await page.locator('#chooseKim').click();
      await page.waitForFunction(()=>{
        const portrait=globalThis.TD2CanonicalHeroArt?.kim?.portrait;
        return !!portrait&&document.querySelector('#heroHudPortrait')?.style.backgroundImage.includes(portrait);
      },null,{timeout:15000});
      await page.locator('#chooseMarcel').click();
      await page.locator('#menuBackBtn').click();
      await page.locator('#menuHomeActions').waitFor({state:'visible'});
      const output=await page.evaluate(async()=>{
        const kinds=['bow','cannon','mage','rift','barracks'];
        const projectileKinds=['bow','cannon','mage','rift','boomerang'];
        const canvas=document.createElement('canvas');canvas.width=180;canvas.height=180;
        const ctx=canvas.getContext('2d');let rendered=0;
        for(const kind of kinds)for(let tier=1;tier<=5;tier++){
          ctx.clearRect(0,0,180,180);
          // The Android-oriented adapter permits only a few concurrent image
          // loads. Wait for its bounded queue; a cold image is not a failure.
          const started=performance.now();
          while(!TD2TowerArt.drawTower(ctx,kind,90,120,tier)){
            if(performance.now()-started>15000)throw Error(`canonical ${kind}/${tier} did not render within 15 s`);
            await new Promise(resolve=>setTimeout(resolve,35));
          }
          if(!ctx.getImageData(0,0,180,180).data.some((value,i)=>i%4===3&&value>16))throw Error(`blank ${kind}/${tier}`);
          rendered++;
        }
        const warmStart=performance.now();
        while(!TD2RiftArt.warm()){
          if(performance.now()-warmStart>15000)throw Error('Rift shot atlas did not load within 15 s');
          await new Promise(resolve=>setTimeout(resolve,35));
        }
        let projectiles=0,impacts=0;
        for(const kind of projectileKinds)for(let tier=1;tier<=3;tier++){
          const bullet={kind,level:tier,x:90,y:90,vx:1,vy:0};
          const started=performance.now();
          while(!UserStyle2Towers.drawProjectile(ctx,bullet)){
            if(performance.now()-started>15000)throw Error(`V4 ${kind}/${tier} projectile did not render within 15 s`);
            await new Promise(resolve=>setTimeout(resolve,35));
          }
          projectiles++;
          const particle={kind,level:tier,x:90,y:90,life:.15,max:.3};
          const impactUrl=`assets/style2-user-towers-v4/runtime-webp/impact_${kind}_6x3.webp?v=impactv3-20261122`;
          const impactStarted=performance.now();
          while(!Style2ImpactsV4.draw(ctx,particle)){
            if(performance.now()-impactStarted>15000)throw Error(`V4 ${kind}/${tier} impact atlas did not draw within 15 s`);
            await new Promise(resolve=>setTimeout(resolve,35));
          }
          const atlas=DenkmalAssets.ready(impactUrl);
          if(!atlas||atlas.naturalWidth!==768||atlas.naturalHeight!==384)throw Error(`invalid V4 ${kind} impact atlas`);
          impacts++;
        }
        const riftLayers=[
          () => TD2RiftArt.projectile(ctx,{x:90,y:90,vx:100,vy:-40,level:5}),
          () => TD2RiftArt.muzzle(ctx,{x:65,y:130,riftMuzzle:5,life:.07,max:.1}),
          () => TD2RiftArt.impact(ctx,{x:90,y:90,level:5,life:.15,max:.3}),
          () => TD2RiftArt.arc(ctx,{riftArc:[48,115,130,62],life:.13,max:.2}),
        ];
        for(const draw of riftLayers){
          ctx.clearRect(0,0,180,180);
          if(!draw()||!ctx.getImageData(0,0,180,180).data.some((v,i)=>i%4===3&&v>16))
            throw Error('missing Rift effect in real canvas');
        }
        // Decode each V2 Marcel FX row in the real Canvas API. Mobile touch
        // uses the same atlas; no browser-only or asset-free mock passes here.
        const staffCanvas=document.createElement('canvas');staffCanvas.width=64;staffCanvas.height=64;
        const staffCtx=staffCanvas.getContext('2d'),staffRows=[];
        for(let row=0;row<3;row++){
          const started=performance.now();
          while(true){
            staffCtx.clearRect(0,0,64,64);
            if(DenkmalCombatFX.drawStaffFrame(staffCtx,32,32,row,.5,0,40))break;
            if(performance.now()-started>15000)throw Error('Marcel staff V2 atlas did not decode');
            await new Promise(resolve=>setTimeout(resolve,35));
          }
          const alpha=staffCtx.getImageData(0,0,64,64).data;
          const pixels=alpha.filter((value,index)=>index%4===3&&value>16).length;
          if(pixels<20)throw Error('empty Marcel staff V2 row '+row);
          staffRows.push(pixels);
        }
        DenkmalTestHooks.startGame(1);HeroSaga.continueStory();
        return {rendered,projectiles,impacts,staffRows,riftLayers:riftLayers.length,level:DenkmalTestHooks.getGame()?.level};
      });
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      assert.equal(output.rendered,25);
      assert.equal(output.projectiles,15);
      assert.equal(output.impacts,15);
      assert.equal(output.staffRows.length,3,'all V2 rows render in real canvas');
      assert.equal(requests.filter(url=>/marcel-staff-fx-v2-40\.png/.test(url)).length,1,'one Marcel FX texture per browser context');
      assert.equal(output.level,1);
      await page.screenshot({path:path.join(screenshots,`${device}-gameplay.png`),fullPage:false,animations:'disabled',timeout:60000});
      const banned=/marcel-lantern-sprite|directional-v410\/(?:kim|marcel)[.-]|tower-boomerang-atlas|projectile-fx-v3\.svg|tower-(?:bow|cannon|mage|rift|boomerang)-(?:l[123]|infernal|ash)/i;
      assert.deepEqual(requests.filter(url=>banned.test(url)),[],'no competing hero/tower art fetched');
      const towerRequests=requests.filter(url=>url.includes('/assets/towers-v5/'));
      assert.equal(towerRequests.length,25,'all five tiers of each of the five towers load once');
      assert(towerRequests.every(url=>new URL(url).origin===new URL(page.url()).origin),'tower art must stay same-origin');
      assert.deepEqual(requests.filter(url=>/runtime-webp\/towers\/|\/tuerme\/upgrade_stufen\//.test(url)),[],'retired tower bodies never load');
      // Cache eviction may re-request a URL; verify all distinct variants.
      assert.equal(new Set(requests.filter(url=>/style2-user-towers-v4\/runtime-webp\/projectiles\//.test(url))).size,12,'only twelve non-Rift V4 projectile tiers fetched');
      assert.equal(output.riftLayers,4);
      const riftFx=requests.filter(url=>url.includes('/assets/elemental/rift-shot-effects-v2.webp'));
      assert.equal(riftFx.length,1,'Rift effects share one lazy texture');
      assert.equal(new URL(riftFx[0]).origin,new URL(page.url()).origin);
      assert.equal(requests.filter(url=>/style2-user-towers-v4\/runtime-webp\/impact_/.test(url)).length,5,'one V4 impact atlas per family fetched');
      assert.deepEqual(errors,[],'no JavaScript exceptions');
      assert.deepEqual(missing,[],'no HTTP errors');
      results.push({mobileTouchEmulation:mobile,...output,errors,missing,legacyRequests:0});
      await context.close();
    }
    console.log(JSON.stringify({chromium:browser.version(),physicalAndroidTested:false,results},null,2));
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
