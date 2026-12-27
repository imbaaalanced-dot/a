/* Burg Blankenstein (Hattingen): 20 waves, three ground gates plus
 * an air lane from the north. Gates open per wave: B from wave 2, C from
 * wave 4, air from wave 9. Existing enemy types only; difficulty scales
 * via the standard per-wave HP/damage multipliers in game.js. */
(()=>{'use strict';
 const waves=[
  ['wraith','wraith','wraith','wraith','wraith','wraith','wraith','wraith'],
  ['wraith','wraith','wraith','wraith','wraith','wraith','runner','runner','runner'],
  ['wraith','wraith','wraith','wraith','wraith','wraith','wraith','wraith','runner','runner','runner','runner'],
  ['wraith','wraith','wraith','wraith','wraith','wraith','wraith','wraith','runner','runner','runner','runner'],
  ['brute','wraith','wraith','wraith','wraith','wraith','wraith'],
  ['wraith','wraith','wraith','wraith','wraith','wraith','wraith','runner','runner','runner','runner','runner','runner'],
  ['wraith','wraith','wraith','wraith','wraith','wraith','sapper','sapper','runner','runner','runner','runner'],
  ['runner','runner','runner','runner','runner','runner','wraith','wraith','wraith','wraith','wraith','wraith','guardian','guardian'],
  ['gargoyle','gargoyle','gargoyle','gargoyle','wraith','wraith','wraith','wraith','wraith','wraith','wraith','wraith'],
  ['boss','wraith','wraith','wraith','wraith','wraith','wraith'],
  ['mistcaller','mistcaller','wraith','wraith','wraith','wraith','wraith','wraith','runner','runner','runner','runner'],
  ['gargoyle','gargoyle','gargoyle','gargoyle','guardian','guardian','guardian','guardian','guardian','wraith','wraith','wraith','wraith'],
  ['sapper','sapper','sapper','wraith','wraith','wraith','wraith','wraith','wraith','runner','runner','runner','runner','runner','runner'],
  ['brute','brute','guardian','guardian','guardian','guardian','runner','runner','runner','runner'],
  ['mistcaller','mistcaller','mistcaller','wraith','wraith','wraith','wraith','wraith','wraith','gargoyle','gargoyle','gargoyle','gargoyle'],
  ['runner','runner','runner','runner','runner','runner','runner','runner','runner','runner','guardian','guardian','guardian','guardian'],
  ['brute','brute','sapper','sapper','sapper','sapper','gargoyle','gargoyle','gargoyle','gargoyle'],
  ['mistcaller','mistcaller','mistcaller','mistcaller','guardian','guardian','guardian','guardian','guardian','guardian','runner','runner','runner','runner','runner'],
  ['brute','brute','wraith','wraith','wraith','wraith','wraith','wraith','gargoyle','gargoyle','gargoyle','gargoyle','runner','runner','runner','runner'],
  ['boss','wraith','wraith','wraith','wraith','runner','runner','runner']
 ];
 const names={
  1:'DIE ERSTEN SCHATTEN',2:'ZUGANG FREIHEIT',3:'LÄUFER AUS DEM WESTEN',4:'OSTWEG GEHT AUF',
  5:'DER ERSTE BRECHER',6:'GEISTERFLUT',7:'SAPPEURE IM WESTEN',8:'WÄCHTER DER RUINE',
  9:'GARGOYLES ÜBER DEM TAL',10:'TORWÄCHTER',11:'NEBELRUFER AM TOR',12:'LUFTANGRIFF MIT WÄCHTERN',
  13:'SAPPEURE IN SCHAREN',14:'BRECHER UND WÄCHTER',15:'NEBEL UND FLÜGEL',16:'LÄUFERMASSEN',
  17:'BRECHER MIT SAPPEUREN',18:'NEBELRUFER-STURM',19:'DER ANSTURM',20:'DER SCHATTEN IM TOR'
 };
 function enemyType(wave,index){
  const local=wave-1;
  if(local<0||local>=waves.length||!Number.isInteger(index)||index<0)return 'wraith';
  const list=waves[local];
  if(index>=list.length)return list[list.length-1];
  return list[index];
 }
 function waveSize(wave){const local=wave-1;return local>=0&&local<waves.length?waves[local].length:0;}
 function waveName(wave){return names[wave]||'WACHT AN DER BURG';}
 function bossName(wave){
  if(wave===10)return 'TORWÄCHTER';
  if(wave===20)return 'DER SCHATTEN IM TOR';
  return null;
 }
 function isBossWave(wave){return bossName(wave)!==null;}
 function hasAirAttack(wave){return waves[wave-1]?.includes('gargoyle')??false;}
 function waveMods(wave){
  if(wave===10)return {miniBoss:true,hpAll:1.28,armorAll:.12,speedAll:.94,name:'MINI-BOSS · TORWÄCHTER'};
  if(wave===20)return {name:'BOSS · DER SCHATTEN IM TOR'};
  return null;
 }
 globalThis.DenkmalBlankenstein={enemyType,waveName,waveSize,waveMods,isBossWave,bossName,hasAirAttack};
})();
