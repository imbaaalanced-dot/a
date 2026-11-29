'use strict';
const fs=require('node:fs');
const check=(condition,message)=>{if(!condition)throw Error(message);};
const sizes={'mauer-gebogen-mitte':[1024,473],'rest-bank-stein':[768,512],'rest-busch-gruen':[768,768],'rest-kranz':[768,640]};
function run(){
 const draws=[],images=new Map(),requests=new Set();
 const ctx=new Proxy({drawImage(...args){draws.push(args);},createRadialGradient(){return {addColorStop(){}};},createLinearGradient(){return {addColorStop(){}};}},{get:(o,k)=>k in o?o[k]:(()=>{})});
 const box={document:{createElement(){return {getContext:()=>ctx};}},DenkmalAssets:{retain(group,urls){urls.forEach(u=>requests.add(u));},ready(url){const key=url.match(/([^/]+)\.webp/)[1];if(!sizes[key])return null;if(!images.has(key)){const [naturalWidth,naturalHeight]=sizes[key];images.set(key,{key,naturalWidth,naturalHeight});}return images.get(key);},release(){}}};
 for(const file of ['persisted-state.js','levels.js','witten-heven-art.js'])new Function('globalThis','document','localStorage',fs.readFileSync('dist/'+file,'utf8'))(box,box.document,undefined);
 const lib=box.DenkmalLevels,art=box.DenkmalWittenHevenArt,level=lib.levels[8],c=lib.center;
 for(const mode of ['campaign','endless']){
  lib.configureHeven(mode);art.release();draws.length=0;
  art.drawGround(ctx,level);art.drawMonument(ctx,c);
  for(const key of ['mauer-gebogen-mitte','rest-bank-stein','rest-busch-gruen','rest-kranz']){
   const matches=draws.filter(d=>d[0]?.key===key&&d.length===9);
   check(matches.length>=(key==='rest-kranz'?1:2),'missing trimmed memorial sprite: '+key);
   for(const d of matches){
    const [image,sx,sy,sw,sh,x,y,w,h]=d;
    check(sx>=0&&sy>=0&&sx+sw<=image.naturalWidth&&sy+sh<=image.naturalHeight,'source crop stays inside sprite');
    check(Math.abs(w/h-sw/sh)<.001,'sprite must preserve aspect ratio');
    if(key!=='rest-kranz'){
     const anchor={x:x+w/2,y:y+h};
     check(level.paths.every(r=>lib.pathDistance(anchor,r)>=120),'decor anchor clear of road');
     check(level.slots.every(s=>Math.hypot(s.x-anchor.x,s.y-anchor.y)>=115),'decor anchor clear of pads');
    }else{
     check(Math.abs(x+w/2-c.x)<1&&y+h<=c.y+50,'wreath anchors to monument base');
    }
   }
  }
  check(requests.size<35,'bounded unique asset requests');
 }
 console.log('Heven memorial decor: trimmed sprites, aspect ratio, road/pad clearance in campaign and endless, wreath base anchor');
}
run();
