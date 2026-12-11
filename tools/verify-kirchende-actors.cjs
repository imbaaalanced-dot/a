'use strict';
// Supply a running dist/ server or the Pages tester and an optional screenshot directory.
const {chromium, devices} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const url = process.argv[2] || 'http://127.0.0.1:8782/';
const output = process.argv[3] || '/tmp/td2-actors';
const types = ['stoneguard','mistcaller','uprooted','shadowwing','gargoyle','stormwing'];
async function run(){
  fs.mkdirSync(output, {recursive:true});
  const browser = await chromium.launch({executablePath:process.env.TD2_CHROMIUM_PATH});
  try {
    for(const mobile of [true,false]){
      const page = await browser.newPage(mobile ? {...devices['Pixel 5'], viewport:{width:390,height:844},deviceScaleFactor:1} : {viewport:{width:1280,height:800}});
      const errors = [], downloads = [];
      page.on('pageerror',err=>errors.push(err.message));
      page.on('request',req=>{
        if(/-poses-v5.webp|stormwing-style2.webp/.test(req.url())) downloads.push(req.url());
        if(/td2-gegner-v5-(shadowwing|gargoyle|stormwing|stoneguard|mistcaller|uprooted)-/.test(req.url())) errors.push(req.url());
      });
      if(process.env.TD2_ART_BASE) {
        const body = require('node:child_process').execFileSync('git',['show',process.env.TD2_ART_BASE+':dist/enemy-art-v5.js']);
        await page.route('**/enemy-art-v5.js*',route=>route.fulfill({contentType:'text/javascript',body}));
      }
      await page.addInitScript(()=>localStorage.setItem('td2-v4-intro-tutorial','done'));
      await page.goto(url,{waitUntil:'domcontentloaded'});
      await page.locator('#td2Loading').waitFor({state:'detached',timeout:60000});
      assert.equal(downloads.length,0);
      await page.evaluate(()=>{
        DenkmalTestHooks.toggleDeveloperMode();
        DenkmalTestHooks.startGame(3,'campaign');
      });
      await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing');
      await page.evaluate(types=>{
        const t=DenkmalTestHooks,g=t.getGame();
        g.intermission=300;
        for(const type of types)t.spawnEnemy(type);
        const draw=CanvasRenderingContext2D.prototype.drawImage;
        window.actorsSeen=new Set();
        CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
          if(/-poses-v5.webp|stormwing-style2.webp/.test(img.src))actorsSeen.add(img.src);
          return draw.call(this,img,...args);
        };
        const position=()=>{
          const v=t.getView();
          g.enemies.slice(0,6).forEach((e,i)=>{
            e.x=v.camera.x+v.width*(.21+.29*(i%3))/v.zoom;
            e.y=v.camera.y+v.height*(i<3 ? .37 : .69)/(v.zoom*v.viewDepth);
            e.speed=0;
            e.hp=e.maxHp=99999;
          });
          requestAnimationFrame(position);
        };
        position();
      },types);
      if(!process.env.TD2_ART_BASE) await page.waitForFunction(()=>actorsSeen.size===4);
      await page.waitForTimeout(1800);
      const name=mobile?'portrait':'desktop';
      await page.screenshot({path:path.join(output,name+'.png')});
      console.log(name,await page.evaluate(()=>DenkmalTestHooks.getGame().enemies.map(e=>e.type)),downloads.length,errors.length);
      if(!process.env.TD2_ART_BASE){
        assert.equal(downloads.length,4);
        assert.equal(new Set(downloads).size,4);
        assert.deepEqual(errors,[]);
      }
      await page.close();
    }
  } finally {await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
