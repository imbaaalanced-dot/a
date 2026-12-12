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
        (fail?DenkmalChurch.churchSpriteFailed:DenkmalChurch.churchSpriteReady)&&DenkmalChurch.graveAtlasReady,blocked);
      const gap=await page.evaluate(blocked=>{
        const {camera,zoom,viewDepth}=DenkmalTestHooks.getView();
        const f=blocked?DenkmalChurch.churchFrame:DenkmalChurch.churchSpriteFrame;
        const foot=(DenkmalLevels.center.y+f.y+f.h-camera.y)*zoom*viewDepth;
        return foot-f.h*zoom-document.querySelector('#compactHud').getBoundingClientRect().bottom;
      },blocked);
      assert.ok(gap>=0,'church must clear the compact HUD, gap '+gap);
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
