'use strict';
// Run against a local dist server or the published tester. Fresh contexts only.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.argv[2]||'http://127.0.0.1:8785/';
const output=process.argv[3]||'/tmp/td2-fx';
async function run(){
  fs.mkdirSync(output,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.TD2_CHROMIUM_PATH});
  try{
    for(const mode of ['desktop','portrait','reduced']){
      const mobile=mode!=='desktop';
      const page=await browser.newPage({viewport:mobile?{width:412,height:915}:{width:1280,height:800},
        isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      // Step the game's real frame callback for reproducible short-lived effects.
      await page.addInitScript(()=>{
        const raf=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=fn=>{
          if(fn.name!=='loop')return raf(fn);
          window.gameFrame=fn;
          if(!window.holdGame)return raf(fn);
        };
      });
      await page.goto(url,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.DenkmalTestHooks&&window.gameFrame&&!document.getElementById('td2Loading'));
      await page.evaluate(()=>{
        window.holdGame=true;
        DenkmalLevels.unlock();DenkmalTestHooks.startGame(2);
      });
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
      const info=await page.evaluate(async mobile=>{
        const h=DenkmalTestHooks,g=h.getGame(),a=TD2TowerArt;
        const kinds=['bow','cannon','mage','rift','barracks'];
        h.setGraphicsPreference(mobile?'low':'high');
        window.tick=performance.now();
        window.step=n=>{while(n-->0)gameFrame(window.tick+=1000/60+.01);};
        step(3);
        const {camera,zoom,viewDepth,width,height}=h.getView();
        const cx=camera.x+width/(2*zoom),cy=camera.y+height/(2*zoom*viewDepth);
        const hero={x:g.hero.x,y:g.hero.y};
        g.essence=1e5;
        const test=document.createElement('canvas').getContext('2d');
        for(const kind of kinds){
          for(let level=1;level<=5;level++){
            for(let attempt=0;!a.drawTower(test,kind,60,100,level);attempt++){
              if(attempt>300)throw Error('Missing sprite '+kind+' '+level);
              await new Promise(r=>setTimeout(r,20));
            }
          }
        }
        TD2RiftArt.warm();
        window.upgrades=new Set();
        window.views=new Set();
        window.TD2TowerArt={...a,
          drawUpgrade(...args){upgrades.add(args[1].kind);return a.drawUpgrade(...args);},
          projectileView(b){const view=a.projectileView(b);if(view!==b)views.add(b.kind);return view;}
        };
        for(const [i,kind] of kinds.entries()){
          const t={kind,x:cx+(mobile?(i%2?70:-70):(i-2)*145),y:cy+(mobile?(Math.floor(i/2)-1)*215:100),
            level:4,spent:80,fireCd:10,recruitCd:10,r:18};
          g.towers.push(t);g.hero.x=t.x;g.hero.y=t.y;
          document.getElementById('upgradeBtn').onclick();
        }
        Object.assign(g.hero,hero);
        step(15);
        return {level:g.level,state:h.getState(),tiers:g.towers.map(t=>t.level),effects:upgrades.size,speed:h.getSpeedMultiplier()};
      },mobile);
      assert.equal(info.state,'playing');assert.equal(info.level,2);
      assert.deepEqual(info.tiers,[5,5,5,5,5]);assert.equal(info.speed,1);
      assert.equal(info.effects,mode==='reduced'?0:5);
      await page.screenshot({path:output+'/'+mode+'-upgrade.png'});
      const shots=await page.evaluate(mobile=>{
        const h=DenkmalTestHooks,g=h.getGame();
        for(let i=0;i<42;i++)h.update(1/60);
        h.toggleSpeed();
        for(const t of g.towers.slice(0,4)){
          h.spawnEnemy();const e=g.enemies.at(-1);
          Object.assign(e,{x:t.x+(mobile?(g.towers.indexOf(t)%2?145:-145):0),y:t.y+(mobile?0:145),hp:1e6,speed:0,flying:false});
          t.fireCd=0;
        }
        step(1);
        return {views:views.size,speed:h.getSpeedMultiplier(),flashes:g.particles.filter(p=>p.anchored).length,
          detailed:g.particles.filter(p=>p.towerFlash).length};
      },mobile);
      assert.equal(shots.speed,2);assert.equal(shots.views,4);assert.equal(shots.flashes,4);
      assert.equal(shots.detailed,mode==='reduced'?0:3);
      await page.screenshot({path:output+'/'+mode+'-shot.png'});
      assert.deepEqual(errors,[]);
      console.log(mode,JSON.stringify({info,shots}));await page.close();
    }
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
