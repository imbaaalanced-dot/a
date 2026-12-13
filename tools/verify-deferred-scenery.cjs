'use strict';
// Fresh test profiles. Run against a local dist server or the published build.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=process.argv[2]||'http://127.0.0.1:8786/';
async function run(){
  const browser=await chromium.launch({executablePath:process.env.TD2_CHROMIUM_PATH});
  try{
    for(const blocked of [false,true]){
      const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
      const requests=[],errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('request',r=>requests.push(new URL(r.url()).pathname));
      const count=name=>requests.filter(path=>path.endsWith(name)).length;
      const church='church-ende-reference-20261114.webp',backup='guardian-atlas-style2.webp';
      if(blocked){
        await page.route('**/expansion-v2/legacy.webp*',route=>route.abort());
        await page.route('**/'+church+'*',route=>route.abort());
      }
      await page.addInitScript(()=>localStorage.setItem('td2-developer-mode-v2','enabled'));
      await page.goto(url,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.DenkmalTestHooks&&!document.getElementById('td2Loading'));
      await page.waitForFunction(()=>DenkmalArt.draw(document.createElement('canvas').getContext('2d'),'gate',50,50,45));
      assert.equal(count(church),0);
      assert.equal(count(backup),Number(blocked));
      await page.evaluate(()=>{DenkmalTestHooks.startGame(4);DenkmalLevelIntro.close();});
      await page.waitForFunction(fail=>DenkmalTestHooks.getState()==='playing'&&DenkmalTestHooks.getGame().level===4&&
        (fail?DenkmalChurch.churchSpriteFailed:DenkmalChurch.churchSpriteReady)&&DenkmalChurch.lionSpriteReady&&DenkmalChurch.graveAtlasReady,blocked);
      const gap=await page.evaluate(blocked=>{
        const {camera,zoom,viewDepth}=DenkmalTestHooks.getView();
        const f=blocked?DenkmalChurch.churchFrame:DenkmalChurch.churchSpriteFrame;
        const foot=(DenkmalLevels.center.y+f.y+f.h-camera.y)*zoom*viewDepth;
        return foot-f.h*zoom-document.querySelector('#compactHud').getBoundingClientRect().bottom;
      },blocked);
      assert.ok(gap>=0,'church must clear the compact HUD, gap '+gap);
      const overlaps=await page.evaluate(()=>{
        // Isolate upright architecture from the graveyard dressing. Use the
        // actual draw transforms so the roof above the footprint counts too.
        const mask=document.createElement('canvas');
        mask.width=2000;mask.height=2000;
        const ink=mask.getContext('2d',{willReadFrequently:true});
        const ctx=document.createElement('canvas').getContext('2d');
        ctx.translate(1000,1000);ctx.scale(1,Style2Phase6.depth);
        const origin={x:0,y:0,hp:1,maxHp:1};
        let images=0;
        ctx.drawImage=(...args)=>{
          if(images++)return;
          ink.setTransform(ctx.getTransform());
          ink.drawImage(...args);
        };
        DenkmalChurch.drawBackdrop(ctx,origin);
        if(!images)throw Error('Missing church');
        images=0;
        Style2Phase6.upright(ctx,origin,()=>DenkmalChurch.drawLion(ctx,origin));
        if(!images)throw Error('Missing lion');
        const {center,levels}=DenkmalLevels;
        return levels[4].slots.map(p=>[p.x-center.x,p.y-center.y]).filter(([x,y])=>{
          const pixels=ink.getImageData(1000+x-30,Math.round(1000+y*Style2Phase6.depth)-24,60,48).data;
          for(let i=3;i<pixels.length;i+=4)if(pixels[i]>100)return true;
          return false;
        });
      });
      assert.deepEqual(overlaps,[],'build markers must clear the church and lion');
      await page.screenshot({path:'/tmp/td2-church-'+(blocked?'fallback':'normal')+'.png'});
      assert.equal(count(church),1);
      assert.equal(count(backup),Number(blocked));
      assert.deepEqual(errors,[]);
      console.log({blocked,gap,churchRequests:count(church),backupRequests:count(backup)});
      await page.close();
    }
  }finally{await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
