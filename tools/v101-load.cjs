const {chromium,devices}=require('playwright');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.TD2_CHROMIUM_EXECUTABLE});
try{
const p=await browser.newPage({...devices['Pixel 5'],viewport:{width:390,height:844},deviceScaleFactor:1});
p.setDefaultTimeout(120000);
await p.goto(process.env.TD2_TEST_URL||'http://127.0.0.1:8777/');
await p.locator('#languageChoice button[lang=de]').tap();
await p.locator('#td2Loading').waitFor({state:'detached'});
await p.evaluate(()=>{DenkmalTestHooks.toggleDeveloperMode();DenkmalTestHooks.startGame(9)});
await p.waitForFunction(()=>DenkmalTestHooks.getState()==='playing');
console.log(await p.evaluate(async()=>{
const t=DenkmalTestHooks,g=t.getGame();g.hero.hp=g.monument.hp=100000;
for(let i=0;i<48;i++){t.spawnEnemy('runner');let e=g.enemies.at(-1);e.x=g.hero.x+(i%6-3)*34;e.y=g.hero.y+(Math.floor(i/6)-4)*36}
const start=performance.now(),dt=[];let prev=start;
while(prev-start<Number(process.env.TD2_DURATION_MS||12000)){await new Promise(requestAnimationFrame);const n=performance.now();dt.push(n-prev);prev=n}
return {enemies:g.enemies.length,frames:dt.length,ms:prev-start,p95:dt.sort((a,b)=>a-b)[Math.floor(dt.length*.95)],state:t.getState()}
}));
}finally{await browser.close()}
})();
