/* Adaptive mobile canvas resolution: sustained frame rate, cooldown, recovery and pause. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../dist/game.js'),'utf8');
const start=source.indexOf('  function updateAdaptiveResolution(now){');
const end=source.indexOf('  function simulationStepsPerFrame()',start);
assert.ok(start>0&&end>start);
assert.match(source,/Math\.sqrt\(pixelBudget\/Math\.max\(1,W\*H\)\)\)\*\(graphicsMode==='auto'&&mobileRender\?adaptiveScale:1\)/);
let mobileRender=true,graphicsMode='auto',state='playing',adaptiveScale=1,adaptivePrevious=0,
 adaptiveWindowMs=0,adaptiveWindowFrames=0,adaptiveLastChange=0,adaptiveFastWindows=0,resizeCalls=0;
const document={hidden:false};
const stateBundle={mobileRender,graphicsMode,state,adaptiveScale,adaptivePrevious,
 adaptiveWindowMs,adaptiveWindowFrames,adaptiveLastChange,adaptiveFastWindows,document,resize(){resizeCalls++;}};
vm.createContext(stateBundle);
vm.runInContext(source.slice(start,end)+';this.tick=updateAdaptiveResolution;',stateBundle);
function frames(startTime,interval,count){
 let now=startTime;
 for(let i=0;i<count;i++){now+=interval;stateBundle.tick(now);}
 return now;
}
let now=frames(1000,1000/30,130);
assert.equal(stateBundle.adaptiveScale,.85,'sustained 30fps lowers scale one step');
assert.equal(resizeCalls,1,'one canvas resize');
now=frames(now,1000/30,130);
assert.equal(stateBundle.adaptiveScale,.85,'cooldown avoids repeated rapid resize');
now=frames(now,1000/30,400);
assert.equal(stateBundle.adaptiveScale,.85,'v1.05: slow hardware uses floor .85');
now=frames(now,1000/30,500);
assert.equal(stateBundle.adaptiveScale,.85,'never shrink below v1.05 minimum');
now=frames(now,1000/60,1500);
assert.equal(stateBundle.adaptiveScale,1,'long stable 60fps recovers to full scale');
stateBundle.document.hidden=true;
now=frames(now,1000/30,350);
assert.equal(stateBundle.adaptiveScale,1,'hidden tab cannot trigger downgrade');
stateBundle.document.hidden=false;
stateBundle.graphicsMode='high';
now=frames(now,1000/30,350);
assert.equal(stateBundle.adaptiveScale,1,'manual settings bypass adaptation');
stateBundle.graphicsMode='auto';
stateBundle.state='paused';
now=frames(now,1000/30,350);
assert.equal(stateBundle.adaptiveScale,1,'pause bypasses adaptation');
// Distinguish ordinary 30 FPS slowdown from a sustained severe ~23 FPS hitch.
stateBundle.state='playing';
stateBundle.graphicsMode='auto';
stateBundle.adaptiveScale=1;
stateBundle.adaptivePrevious=0;
stateBundle.adaptiveWindowMs=0;
stateBundle.adaptiveWindowFrames=0;
stateBundle.adaptiveLastChange=0;
const oldResizeCount=resizeCalls;
now=frames(now,1000/23,85);
assert.equal(stateBundle.adaptiveScale,.85,'sustained 23 FPS goes directly to safe .85 canvas floor');
assert.equal(resizeCalls,oldResizeCount+1,'emergency downgrade resizes once, not every slow frame');
now=frames(now,1000/23,110);
assert.equal(stateBundle.adaptiveScale,.85,'severe slowdown cannot reduce backing resolution below floor');
console.log('Adaptive resolution: normal slowdown, emergency 23 FPS reduction, cooldown, floor, recovery and pause passed.');

// Replay foreground callback intervals in the range seen in the Android HUD.
// This is a deterministic controller test, not a device FPS benchmark.
function resetAuto(){
  Object.assign(stateBundle,{adaptiveScale:1,adaptivePrevious:0,adaptiveWindowMs:0,
    adaptiveWindowFrames:0,adaptiveLastChange:0,adaptiveFastWindows:0});
  resizeCalls=0;
}
for(const interval of [250,333,366]){
  resetAuto();
  now=frames(now,interval,9);
  assert.equal(stateBundle.adaptiveScale,.85,'sustained '+interval+' ms intervals must reach the v1.05 floor');
  assert.equal(resizeCalls,1);
  now=frames(now,interval,20);
  assert.equal(resizeCalls,1,'no repeated resize at floor');
}
resetAuto();
now=frames(now,100,11);
assert.equal(stateBundle.adaptiveScale,.85,'10 FPS gets early relief');
now=frames(now,1000/60,1500);
assert.equal(stateBundle.adaptiveScale,1,'stable recovery still works after severe load');
resetAuto();
now=frames(now,1000/60,4);
now=frames(now,900,1);
now=frames(now,1000/60,240);
assert.equal(resizeCalls,0,'one stall amid smooth frames is insufficient');
resetAuto();
now=frames(now,250,5);
now=frames(now,2000,1);
now=frames(now,250,4);
assert.equal(resizeCalls,0,'a long interruption breaks the slow streak');
document.hidden=true;
now=frames(now,250,20);
document.hidden=false;
now=frames(now,250,4);
assert.equal(resizeCalls,0,'hidden frames do not prime the next foreground window');
for(const mode of ['high','low']){
  stateBundle.graphicsMode=mode;
  now=frames(now,250,30);
  assert.equal(resizeCalls,0,'manual quality stays unchanged');
}
console.log('Android slow callback, single stall, resume and manual graphics cases passed.');
