'use strict';
// Exercise the real game canvas in isolated touch profiles, including failed art.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=process.argv[2]||'http://127.0.0.1:8787/';
async function run(){
  const browser=await chromium.launch({executablePath:process.env.TD2_CHROMIUM_PATH});
  try{
    for(const mode of ['normal','monument','enemy','bothFailed']){
      const page=await browser.newPage({viewport:{width:412,height:915},hasTouch:true,isMobile:true,deviceScaleFactor:1});
      let requests=0;
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('request',r=>{if(r.url().includes('/asset-atlas-style2.webp'))requests++;});
      if(mode==='monument'||mode==='bothFailed')await page.route('**/monument-level1-style2.webp*',r=>r.abort());
      if(mode==='bothFailed')await page.route('**/asset-atlas-style2.webp*',r=>r.abort());
      await page.addInitScript(()=>{
        localStorage.setItem('td2-v4-intro-tutorial','done');
        const proto=CanvasRenderingContext2D.prototype;
        const draw=proto.drawImage,fill=proto.fillRect,arc=proto.arc;
        window.paintCounts={primary:0,backup:0,stone:0,enemy:0,marker:0};
        proto.drawImage=function(img,...args){
          if(this.canvas.id==='game'){
            if(img.src?.includes('monument-level1-style2'))paintCounts.primary++;
            if(img instanceof HTMLCanvasElement&&img.width===390&&img.height===425)paintCounts.backup++;
            if(img instanceof HTMLCanvasElement&&img.width===130&&img.height===132)paintCounts.enemy++;
          }
          return draw.call(this,img,...args);
        };
        proto.fillRect=function(x,y,w,h){
          if(this.canvas.id==='game'&&x===-14&&y===-68&&w===28&&h===82)paintCounts.stone++;
          return fill.call(this,x,y,w,h);
        };
        proto.arc=function(...args){
          if(this.canvas.id==='game'&&this.fillStyle==='#522d30')paintCounts.marker++;
          return arc.apply(this,args);
        };
      });
      await page.goto(url,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.DenkmalTestHooks&&!document.getElementById('td2Loading'));
      if(mode==='normal'||mode==='enemy')assert.equal(requests,0);
      await page.evaluate(()=>{
        DenkmalTestHooks.startGame(1);HeroSaga.continueStory();
        if(document.querySelector('#tutorialSkip')?.offsetWidth)document.querySelector('#tutorialSkip').click();
      });
      await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing');
      if(mode==='enemy'||mode==='bothFailed'){
        await page.evaluate(()=>{
          // Simulate unavailable animation modules and a visible target.
          window.DenkmalEnemyAnimations=window.Style2Enemies=window.DenkmalArt=window.FlightEnemies=undefined;
          const h=DenkmalTestHooks,g=h.getGame();
          h.spawnEnemy('boss');
          Object.assign(g.enemies.at(-1),{x:g.hero.x+100,y:g.hero.y,speed:0,hp:1e6});
        });
      }
      await page.waitForFunction(mode=>{
        const c=paintCounts;
        return mode==='normal'?c.primary>=2:mode==='monument'?c.backup>=2:
          mode==='enemy'?c.enemy>=2:c.stone>=2&&c.marker>=2;
      },mode);
      assert.equal(requests,mode==='normal'?0:1);
      assert.deepEqual(errors,[]);
      console.log(mode,requests,await page.evaluate(()=>paintCounts));
      await page.close();
    }
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
