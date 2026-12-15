/* Opt-in CPU simulation and Canvas draw timings. These are JS costs, not GPU timings. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../dist/game.js'),'utf8');
const varsStart=src.indexOf('  const frameSamples=new Float32Array(120)');
const varsEnd=src.indexOf('  const reducedMotion=',varsStart);
const functionsStart=src.indexOf('  function resetFrameTelemetry(){');
const functionsEnd=src.indexOf('  function updateAdaptiveResolution(now){',functionsStart);
assert.ok(varsStart>0&&varsEnd>varsStart&&functionsStart>0&&functionsEnd>functionsStart);
assert.match(src,/const profile=telemetryOn&&state==='playing'&&!document.hidden/);
assert.match(src,/recordCpuFrame\(renderStart-simulationStart,shouldDraw\?performance.now\(\)-renderStart:0,shouldDraw\)/);
const overlay={textContent:'',classList:{add(){},remove(){}}};
const box={
 graphicsMode:'auto',canvas:{width:252,height:560},Float32Array,Math,document:{hidden:false},performance:{memory:null},
 state:'playing',telemetryOn:true,telemetryFrames:0,telemetryLast:0,telemetryFps:0,
 game:{enemies:[1,2,3],particles:[1]},$:id=>{assert.equal(id,'fpsOverlay');return overlay;}
};
vm.createContext(box);
vm.runInContext(src.slice(varsStart,varsEnd)+src.slice(functionsStart,functionsEnd)+
 ';this.record=recordCpuFrame;this.update=updateTelemetry;this.reset=resetFrameTelemetry;',box);
box.mark=(start,map,objects)=>vm.runInContext('drawStart='+start+';mapEnd='+map+';objectsEnd='+objects,box);
box.mark(10,11,13);
box.record(2,4,true);box.update(1000);
box.mark(20,23,24);box.record(4,6,true);box.update(1600);
assert.match(overlay.textContent,/SIM 3\.0ms/,'simulation mean in telemetry');
assert.match(overlay.textContent,/DRAW 5\.0ms/,'draw mean in telemetry');
assert.ok(overlay.textContent.includes('MAP 2.0 · OBJ 1.5 · REST 1.5 ms · AUTO 252×560'));
box.mark(100,104,111);
box.record(8,12,true);box.update(2200);
assert.match(overlay.textContent,/SIM 8\.0ms/,'window accumulators reset after reporting');
assert.match(overlay.textContent,/DRAW 12\.0ms/);
assert.ok(overlay.textContent.includes('MAP 4.0 · OBJ 7.0 · REST 1.0 ms'));
box.record(5,999,false);box.update(2800);
assert.match(overlay.textContent,/SIM 5\.0ms/);
assert.match(overlay.textContent,/DRAW 0\.0ms/,'draw samples only when drawing');
assert.ok(!overlay.textContent.includes('MAP '),'skipped draws have no phase timings');
box.telemetryOn=false;box.record(300,300,true);box.update(3400);
box.telemetryOn=true;box.record(1,1,true);box.update(4000);
box.record(3,7,true);box.update(4600);
assert.match(overlay.textContent,/SIM 2\.0ms/,'disabled telemetry does not retain previous samples');
assert.match(overlay.textContent,/DRAW 4\.0ms/);
box.document.hidden=true;box.update(5200);
box.document.hidden=false;box.record(2,3,true);box.update(5800);
box.record(4,5,true);box.update(6400);
assert.match(overlay.textContent,/SIM 3\.0ms/,'background resets averages');
assert.match(overlay.textContent,/DRAW 4\.0ms/);
// A 60 Hz rAF callback stream that paints only every other callback is 30 *drawn* FPS.
assert.match(src,/updateTelemetry\(now,shouldDraw\)/,'game loop must pass draw decision');
box.reset();
for(let i=0;i<120;i++)box.update(7000+i*1000/60,i%2===0);
assert.match(overlay.textContent,/FPS (29|30|31|32) · P95 33\.3ms/,'HUD must report real 30 FPS, not 60 rAF callbacks');
console.log('CPU timing telemetry: averaging, drawn-only samples, gated profiling and resets passed.');

// A short slow window must survive later recovery and remain readable on pause.
const reportModule=fs.readFileSync(path.join(__dirname,'../dist/frame-report.js'),'utf8');
vm.runInContext(reportModule,box);
const run=box.TD2FrameReport.create();
const g={level:7,wave:122,firstWave:121,mode:'campaign',intermission:0,enemies:Array(11),particles:Array(54)};
const frame=(now,didDraw=true)=>run.record(now,g,'auto',box.canvas,1,3,didDraw,230,200,22);
for(let i=0;i<=8;i++)frame(250*i);
const worst=run.lines()[0];
assert.match(worst,/Level 7 · Welle 2 \(122\) · 1× · AUTO 252×560/);
assert.match(worst,/4.0 FPS · P95 250.0 ms · E 11 · FX 54/);
assert.match(worst,/SIM 3.0 · DRAW 230.0 ms/);
assert.match(worst,/MAP 200.0 · OBJ 22.0 · REST 8.0 ms/);
for(let i=1;i<=200;i++)frame(2000+10*i,i%2===0);
assert.deepEqual(run.lines()[0],worst);
for(let wave=123;wave<=125;wave++){
 g.wave=wave;
 for(let i=0;i<=200;i++)frame(wave*3000+10*i,i%2===0);
}
assert.equal(run.lines().length,3);assert.match(run.lines()[0],/50.0 FPS/);
assert.match(run.lines()[0],/SIM 6.0/,'two simulation callbacks per actual draw');
assert.ok(run.lines().every(s=>!s.includes('(122)')));
run.clear();assert.equal(run.lines().length,0);
g.level=3;g.wave=44;g.firstWave=41;
frame(0);frame(1000);run.interrupt();frame(1500);frame(2000);
box.canvas.width=176;frame(2500);frame(3000);frame(5000);
g.intermission=1;frame(5500);frame(6500);frame(7500);
assert.equal(run.lines().length,0,'ignore partial windows, gaps, resizes and build phases');
g.intermission=0;for(let i=0;i<=60;i++)frame(8000+i*34);
assert.match(run.lines()[0],/Level 3 · Welle 4 \(44\)/);
console.log('Opt-in performance report retains bounded, wave-specific slow windows.');
