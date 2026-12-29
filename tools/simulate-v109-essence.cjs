'use strict';
/* v1.09 essence curve simulation, chapter I (Westhofen, level 7).
   Deterministic: start essence + bounties of waves 1..9 vs a reference
   build order. No RNG, no game code execution beyond the wave planner. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const sandbox={};vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/campaign-20-wave-plan.js'),'utf8'),sandbox);
const P=sandbox.DenkmalCampaign20;
const bounty={wraith:2,runner:2,brute:3,archer:3,guardian:4,sapper:4,boss:35,shadowwing:3};
function simulate(){
  let essence=180; // levels.js startEssence Westhofen
  const rows=[];
  // Reference spend: bow+cannon before wave1, mage wave3, upgrades waves 5/7/9.
  const spend={1:60,3:46,5:35,7:35,9:40};
  for(let local=1;local<=10;local++){
    const wave=local; // chapter I planner level 1 in campaign-20 ids
    const plan=P.describe(1,wave);
    const before=essence-(spend[local]||0);
    let income=0;const comp={};
    for(let i=0;i<plan.count;i++){const t=P.enemyType(1,wave,i);comp[t]=(comp[t]||0)+1;income+=bounty[t]||2;}
    rows.push({local,count:plan.count,interval:+plan.interval.toFixed(3),comp,essenceBeforeWave:before,income});
    essence=before+income;
  }
  return rows;
}
if(require.main===module){
  const rows=simulate();
  for(const r of rows)console.log(`Welle ${r.local}: ${r.count} Gegner, Intervall ${r.interval}s, Essenz vorher ${r.essenceBeforeWave}, Einkommen ${r.income}, ${JSON.stringify(r.comp)}`);
  console.log('Essenz vor Bosswelle 10:',rows[9].essenceBeforeWave);
}
module.exports={simulate};
