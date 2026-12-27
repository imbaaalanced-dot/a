/* Gut Schede – isolated developer chapter; balance and art review pending.
 * Enemy compositions are draft data, not a balance result. Preserve the
 * existing engine's base values; adapt level-local roles only after simulation. */
(() => {
  'use strict';
  const A='ascheling', K='kettling', G='glockling', H='geisterhirsch', W='waldwyrm';
  const make=(...pairs)=>pairs.flatMap(([role,count])=>Array(count).fill(role));
  const waves=[
    make([A,8]), make([A,10]), make([A,10],[K,1]), make([A,12],[K,1]),
    make([K,2],[A,10]), make([A,13],[G,1]), make([K,2],[A,11],[G,2]),
    make([A,14],[K,2],[G,2]), make([A,12],[K,3],[G,3]), make([H,1],[A,8],[G,2]),
    make([A,15],[K,3],[G,2]), make([K,4],[G,4],[A,9]), make([A,16],[G,4]),
    make([K,5],[A,12],[G,2]), make([G,5],[K,4],[A,10]), make([A,18],[K,3],[G,3]),
    make([K,6],[A,10],[G,4]), make([G,6],[A,12],[K,4]),
    make([K,5],[A,15],[G,5]), make([W,1],[A,10],[K,3],[G,3])
  ].map(Object.freeze);
  const names=[
    'DAS FLÜSTERN BEGINNT','SCHATTEN IM LAUB','DIE ERSTEN KETTEN','WEST UND SÜD',
    'DIE SCHWERE LAST','GLOCKEN IM DUNKEL','STILLE SCHÜTZEN','WURZELN IM WEG',
    'DER OBERE WALDWEG','DER GEISTERHIRSCH','NEBEL ÜBER DEM PFAD','GLOCKEN UND KETTEN',
    'RASSELN IM WALD','DIE EISERNE WACHT','RUFE ZWISCHEN BÄUMEN','ASCHE IM WIND',
    'DIE LETZTE ENGE','DER WALD ERWACHT','VOR DEM STURM','DER WALDWYRM'
  ];
  // Types refer to existing enemySpecs; role is retained separately for artwork
  // and boss labels. The fast elite's local speed / damage and the role binding
  // still need design, runtime integration and two-hero balance validation.
  const engineTypes=Object.freeze({ascheling:'wraith',kettling:'guardian',glockling:'archer',geisterhirsch:'boss',waldwyrm:'boss'});
  function validWave(wave){return Number.isInteger(wave)&&wave>=1&&wave<=waves.length;}
  function roles(wave){return validWave(wave)?waves[wave-1].slice():[];}
  function enemy(wave,index){
    if(!validWave(wave)||!Number.isInteger(index)||index<0||index>=waves[wave-1].length)return null;
    const role=waves[wave-1][index];
    return {role,engineType:engineTypes[role],boss:role===H||role===W};
  }
  function gates(wave){return validWave(wave)?(wave<9?[0,1]:[0,1,2]):[];}
  globalThis.DenkmalGutSchede=Object.freeze({roles,enemy,gates,name:wave=>validWave(wave)?names[wave-1]:null,engineTypes});
})();
