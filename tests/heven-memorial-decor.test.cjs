'use strict';
const fs=require('node:fs');
const check=(condition,message)=>{if(!condition)throw Error(message);};
const sizes={'mauer-gebogen-mitte':[1024,473],'mauer-gebogen-links':[2560,960],'rest-busch-gruen':[768,768]};
// PR #467 intentionally replaced duplicated wall segments and retired unverified benches and wreaths.
const expected={'mauer-gebogen-mitte':1,'mauer-gebogen-links':1,'rest-busch-gruen':2};
function run(){
 const draws=[],images=new Map(),requests=new Set();
 const ctx=new Proxy({drawImage(...args){draws.push(args);},createRadialGradient(){return {addColorStop(){}};},createLinearGradient(){return {addColorStop(){}};}},{get:(o,k)=>k in o?o[k]:(()=>{})});
 const box={document:{createElement(){return {getContext:()=>ctx};}},DenkmalAssets:{retain(group,urls){urls.forEach(u=>requests.add(u));},ready(url){const key=url.match(/([^/]+)\.webp/)[1];if(!sizes[key])return null;if(!images.has(key)){const [naturalWidth,naturalHeight]=sizes[key];images.set(key,{key,naturalWidth,naturalHeight});}return images.get(key);},release(){}}};
 for(const file of ['persisted-state.js','levels.js','witten-heven-art.js'])new Function('globalThis','document','localStorage',fs.readFileSync('dist/'+file,'utf8'))(box,box.document,undefined);
 const lib=box.DenkmalLevels,art=box.DenkmalWittenHevenArt,level=lib.levels[8],c=lib.center;
 for(const mode of ['campaign','endless']){
  lib.configureHeven(mode);art.release();draws.length=0;requests.clear();
  art.drawGround(ctx,level);art.drawMonument(ctx,c);
  for(const [key,count] of Object.entries(expected)){
   check(fs.existsSync('dist/assets/witten-heven/'+key+'.webp'),'missing committed sprite: '+key);
   const matches=draws.filter(d=>d[0]?.key===key&&d.length===9);
   check(matches.length===count,'unexpected trimmed memorial sprite count: '+key+' ('+matches.length+' instead of '+count+')');
   check([...requests].some(u=>u.includes('/'+key+'.webp')),'sprite must be retained: '+key);
   for(const d of matches){
    const [image,sx,sy,sw,sh,x,y,w,h]=d;
    check(sx>=0&&sy>=0&&sx+sw<=image.naturalWidth&&sy+sh<=image.naturalHeight,'source crop stays inside sprite');
    check(Math.abs(w/h-sw/sh)<.001,'sprite must preserve aspect ratio');
    const anchor={x:x+w/2,y:y+h};
    check(level.paths.every(r=>lib.pathDistance(anchor,r)>=120),'decor anchor clear of road');
    check(level.slots.every(s=>Math.hypot(s.x-anchor.x,s.y-anchor.y)>=115),'decor anchor clear of pads');
   }
  }
  check([...requests].some(u=>u.includes('/gedenkwand-neutral.webp')),'neutral memorial wall is retained');
  check(fs.existsSync('dist/assets/witten-heven/gedenkwand-neutral.webp'),'neutral memorial wall is committed');
  check(![...requests].some(u=>/\/(rest-bank-stein|rest-kranz)\.webp/.test(u)),'retired unverified furniture and wreaths must not be loaded');
  check(requests.size<35,'bounded unique asset requests');
 }
 console.log('Heven memorial decor: trimmed sprites, aspect ratio, road/pad clearance in campaign and endless, neutral wall and retired decor exclusions');
}
run();
