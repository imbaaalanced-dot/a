/* Style 2 Kirchende visual-only regressions: caching and preserved interactions. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'../dist');
let canvases=0,siteRadials=0,rootRadials=0,siteLinear=0,drawn=0;
function context(offscreen=false){
  const state={globalAlpha:1};
  const ctx={
    drawImage(){drawn++;},
    createRadialGradient(){if(offscreen){siteRadials++;}return {addColorStop(){}};},
    createLinearGradient(){if(offscreen)siteLinear++;return {addColorStop(){}};
    }
  };
  return new Proxy(Object.assign(state,ctx),{
    get(obj,key){return key in obj?obj[key]:()=>{};},
    set(obj,key,value){obj[key]=value;return true;}
  });
}
function makeSandbox(search=''){
  const box={
    Math,location:{search},document:{createElement(tag){
      assert.equal(tag,'canvas','only canvas scratch buffers may be allocated');
      canvases++;const id=canvases;
      return {width:0,height:0,getContext:()=> {
        const c=context(true);
        const oldRadial=c.createRadialGradient;
        c.createRadialGradient=(...args)=>{if(id>1)rootRadials++;return oldRadial(...args);};
        return c;
      }};
    }}
  };
  vm.createContext(box);
  vm.runInContext(fs.readFileSync(path.join(root,'kirchende-art.js'),'utf8'),box,{filename:'kirchende-art.js'});
  return box;
}
const output=context(),sandbox=makeSandbox('?kirchende=classic');
const art=sandbox.KirchendeArt,center={x:1536,y:1536};
assert.ok(art,'Kirchende renderer must register');
assert.equal(art.classic,true,'classic query restores the previous Kirchende look');
assert.equal(canvases,0,'do not allocate graphics before opening a level');
const before=drawn;
art.drawSite(output,center);
assert.equal(canvases,1,'first site draw creates exactly one cached canvas');
assert.equal(drawn-before,1,'site drawn as one texture');
assert.ok(siteRadials>=1&&siteLinear>=1,'plaza uses static warm dapple and shaded edges');
const firstTrees=drawn;
art.drawScenery(output,center,[],{crowns:false,low:true});
assert.equal(canvases,6,'two cached village buildings and three floor variants are created once');
assert.equal(drawn-firstTrees,17,'fifteen root sprites and two cached buildings render successfully');
assert.equal(rootRadials,3,'one baked shadow per root variant');
const cached=canvases,images=drawn;
art.drawSite(output,center);
art.drawScenery(output,center,[],{crowns:false,low:false});
assert.equal(canvases,cached,'repeated frames allocate no canvases');
assert.equal(drawn-images,18,'repeat render reuses the site, fifteen roots and both village buildings');
art.drawScenery(output,center,[{x:center.x,y:center.y}],{crowns:true});
assert.equal(canvases,cached,'canopy translucency must not allocate more buffers');
// A narrow view just touches the right edge of the first root sprite.
const edge={left:center.x-565,right:center.x-562,top:center.y-760,bottom:center.y-758};
const previous=drawn;
art.drawScenery(output,center,null,{view:edge});
assert.equal(drawn-previous,1,'partially visible root survives even when its anchor is outside');
const empty={left:0,right:10,top:0,bottom:10};
art.drawScenery(output,center,null,{view:empty});
art.drawScenery(output,center,[{get x(){throw Error('offscreen occlusion check');}}],{crowns:true,view:empty});
assert.equal(drawn-previous,1,'offscreen scenery skipped');
assert.equal(canvases,cached,'camera movement reuses the same caches');
canvases=0;drawn=0;siteRadials=0;siteLinear=0;rootRadials=0;
const overhaul=makeSandbox('').KirchendeArt,overhaulOut=context();
assert.equal(overhaul.classic,false,'overhaul is the default Kirchende look');
assert.equal(overhaul.monumentHeight,220,'default memorial is drawn at height 220');
overhaul.drawSite(overhaulOut,center);
assert.equal(canvases,0,'default overhaul does not bake the old octagonal plaza');
overhaul.drawScenery(overhaulOut,center,[],{crowns:false,low:true});
assert.equal(canvases,5,'overhaul still caches two houses and three root variants');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.ok(html.includes('kirchende-art.js?v=kirchende-overhaul-1'),'updated renderer must invalidate browser cache');
const game=fs.readFileSync(path.join(root,'game.js'),'utf8');
// Current game.js cache key is audited centrally in cache-busting.test.cjs.
assert.ok(game.includes("location?.pathname?.includes('/v4-style2/')"),'style2 branch has a dedicated test-only route');
const states=game.slice(game.indexOf('function campaignState()'),game.indexOf('function menuStatus()'));
const preview=vm.runInNewContext(states+';campaignState().preview',{
  campaign:{route:[7,3,4,5,6,8,9],hevenUnlocked:()=>false},lootModel:{profile:{}},
  style2Preview:true,level4Preview:true,level5Preview:true,alpha8Preview:false
});
assert.equal(preview[3],true,'Level 3 must be available to testers');
assert.equal(preview[4],true,'Level 4 preview must still be accessible');
assert.ok(game.includes('game.level===3&&!style2Preview'),'preview must not persist Kirchende chapter completion');
const levels=fs.readFileSync(path.join(root,'levels.js'),'utf8');
assert.ok(levels.includes('KIRCHENDE'),'existing Kirchende level remains available');
console.log('Style 2 Kirchende: baked light, moss, roots, transparency, caching and cache-key checks passed.');
