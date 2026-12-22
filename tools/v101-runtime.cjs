/* Capture renderer image requests and canvas draws in disposable profiles.
   Start a static server serving dist/ on localhost and pass its origin. */
'use strict';
const {chromium}=require('playwright');
const origin=new URL(process.argv[2]||'http://127.0.0.1:8777');
if(!['localhost','127.0.0.1'].includes(origin.hostname)) throw Error('local dist only');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.TD2_CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  const reports=[];
  try{
    for(const [character,mobile,query] of [['marcel',true,''],['kim',false,''],['kim',true,'?elemente=1&td2ProjectileRefresh=1&td2PavementV4=1']]){
      const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:800},hasTouch:mobile,isMobile:mobile});
      const page=await context.newPage(),requested=new Set(),fetched=new Set(),errors=[],levels=[];
      // No live CDN or account writes. Observe its requested URLs and force local fallbacks.
      await page.route('**/*',route=>{
        const u=new URL(route.request().url());
        if(/\.(webp|png|jpe?g|svg|gif)$/i.test(u.pathname))requested.add(u.pathname);
        return u.origin===origin.origin?route.continue():route.abort();
      });
      page.on('pageerror',err=>errors.push(err.message));
      page.on('response',resp=>{
        const p=new URL(resp.url()).pathname;
        if(!resp.ok())errors.push(resp.status()+' '+p);
        else if(requested.has(p))fetched.add(p);
      });
      await page.addInitScript(actor=>{
        localStorage.setItem('td2-language','de');
        localStorage.setItem('denkmal-character',actor);
        window.imageDraws=new Set();
        const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
        proto.drawImage=function(image,...args){
          const value=draw.call(this,image,...args);
          if(image instanceof HTMLImageElement && image.currentSrc)window.imageDraws.add(new URL(image.currentSrc).pathname);
          return value;
        };
      },character);
      page.setDefaultTimeout(90000);
      await page.goto(new URL('/index.html'+query,origin).href);
      await page.waitForSelector('#td2Loading',{state:'detached'});
      for(const id of ['menuCampaignBtn','menuBackBtn','menuCharacterBtn','menuBackBtn','menuOptionsBtn','menuBackBtn']){
        await page.evaluate(id=>document.getElementById(id)?.click(),id);
        await page.evaluate(()=>new Promise(requestAnimationFrame));
      }
      await page.evaluate(()=>DenkmalTestHooks.toggleDeveloperMode());
      for(const id of [7,1,2,3,4,5,6,8,9]){
        await page.evaluate(n=>DenkmalTestHooks.startGame(n),id);
        await page.waitForFunction(([n,hero])=>{
          const g=DenkmalTestHooks.getGame();
          for(const name of ['storyContinue','tutorialSkip','levelIntroContinue']){
            const el=document.getElementById(name);
            if(el?.offsetWidth)el.click();
          }
          return g?.level===n&&g.hero.character===hero&&DenkmalTestHooks.getState()==='playing';
        },[id,character],{timeout:90000});
        await page.evaluate(async()=>{
          for(const name of ['storyContinue','tutorialSkip']){
            const button=document.getElementById(name);
            if(button?.offsetWidth)button.click();
          }
          DenkmalTestHooks.launchWave();
          for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
        });
        levels.push(id);
      }
      const drawn=await page.evaluate(()=>[...window.imageDraws].sort());
      reports.push({character,mobile,query,levels,requested:[...requested].sort(),fetched:[...fetched].sort(),drawn,errors});
      console.error(character,mobile,query,levels.length,requested.size,fetched.size,drawn.length,errors);
      await context.close();
    }
    console.log(JSON.stringify({version:browser.version(),reports},null,2));
    if(reports.some(r=>r.errors.length))process.exitCode=1;
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
