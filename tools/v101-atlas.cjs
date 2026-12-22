// Run against a local checkout only. Expose painters inside this isolated browser.
const {chromium,devices}=require('playwright'),fs=require('node:fs');
const out=process.argv[2],port=Number(process.argv[3]||8777);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.TD2_CHROMIUM_EXECUTABLE||undefined});
 try{
 const page=await browser.newPage({...devices['Pixel 5'],viewport:{width:390,height:844},deviceScaleFactor:1});
 page.setDefaultTimeout(90000);
 page.on('pageerror',e=>console.error(e.message));
 await page.route('https://**/*',r=>r.abort());
 await page.route('**/game.js*',async r=>{
  const res=await r.fetch();
  await r.fulfill({response:res,body:(await res.text()).replace('globalThis.DenkmalTestHooks={','globalThis.DenkmalTestHooks={drawEnemy,drawHero,drawTower,pauseGame,ctx,')});
 });
 await page.goto('http://127.0.0.1:'+port+'/');
 await page.locator('#languageChoice button[lang=de]').tap();
 await page.locator('#td2Loading').waitFor({state:'detached'});
 await page.evaluate(()=>{DenkmalTestHooks.toggleDeveloperMode();DenkmalTestHooks.startGame(7);});
 await page.waitForFunction(()=>DenkmalTestHooks.getState()==='playing');
 await page.evaluate(async()=>{
  const t=DenkmalTestHooks,g=t.getGame();t.pauseGame();window.requestAnimationFrame=()=>0;
  window.types=['wraith','runner','brute','guardian','archer','sapper','rootrunner','stoneguard','mistcaller','shadowwing','gargoyle','stormwing','uprooted','boss','boss','boss'];
  for(const type of types)t.spawnEnemy(type);
  await Promise.all([TD2TowerArt.preload(true),HeroSaga.walkAtlas('kim').decode(),HeroSaga.walkAtlas('marcel').decode()]);
  window.renderSheet=async ()=>{
   const q=t.ctx,c=q.canvas;c.width=900;c.height=2180;q.fillStyle='#414b40';q.fillRect(0,0,c.width,c.height);
   const item=(x,y,name,paint)=>{
    q.save();q.translate(x,y);q.fillStyle='#ffeaca';q.textAlign='center';q.font='16px sans-serif';q.fillText(name,0,36);paint();q.restore();
   };
   const level=g.level;
   for(const [i,e] of g.enemies.entries()){
    g.level=[3,9,7,8][i-12]||7;
    item(112+i%4*224,180+Math.floor(i/4)*217,e.type+(i>=13?' L'+g.level:''),()=>t.drawEnemy({...e,x:0,y:0,velX:55,velY:2}));
   }
   g.level=level;
   for(const [i,kind] of ['bow','cannon','mage','rift','barracks','frost','lightning','poison'].entries()){
    for(let j=1;j<=5;j++)item(90+(j-1)*180,966+i*142,kind+' '+j,()=>t.drawTower({kind,x:0,y:0,level:j,range:0}));
   }
   for(const [i,character] of ['marcel','kim'].entries()){await HeroSaga.walkAtlas(character).decode();for(const [j,direction] of ['down','left','right','up'].entries()){
    item(60+110*(4*i+j),2120,character,()=>t.drawHero({...g.hero,x:0,y:0,direction,character}));
   }
   }return c.toDataURL('image/webp',.94).split(',')[1];
  };
  await renderSheet();
 });
 await page.waitForTimeout(3000);
 fs.writeFileSync(out+'/atlas.webp',Buffer.from(await page.evaluate(()=>renderSheet()),'base64'));
 fs.writeFileSync(out+'/requests.json',JSON.stringify(await page.evaluate(()=>performance.getEntriesByType('resource').map(e=>new URL(e.name).pathname))));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
