/* Ehrenmal Hemer-Westig: 20 waves, chapter X of the campaign. Park layout
 * between Iserlohner Straße and Lohstraße: the arc wall is backdrop and
 * objective, three gravel paths converge on the forecourt. Gates open per
 * wave: B from wave 3, C and the air lane from wave 6. Existing enemy types
 * only; the concept's variants (Schotterläufer, Bruchsteinpanzer,
 * Parknebelrufer) reuse their base values: runner, stoneguard, mistcaller.
 * Difficulty scales via the standard per-wave HP/damage multipliers in
 * game.js. */
(()=>{'use strict';
 const waves=[
  ['wraith','wraith','wraith','wraith','wraith','wraith','wraith','wraith'],
  ['wraith','wraith','wraith','wraith','wraith','wraith','runner','runner','runner'],
  ['wraith','wraith','wraith','wraith','wraith','runner','runner','runner','runner','archer'],
  ['wraith','wraith','wraith','wraith','wraith','runner','runner','runner','runner','archer','archer','mistcaller'],
  ['wraith','wraith','wraith','wraith','wraith','runner','runner','runner','archer','archer','brute','mistcaller'],
  ['wraith','wraith','wraith','wraith','runner','runner','runner','runner','archer','archer','mistcaller','shadowwing','shadowwing'],
  ['wraith','wraith','wraith','wraith','runner','runner','runner','runner','archer','archer','sapper','sapper','mistcaller','shadowwing','shadowwing'],
  ['runner','runner','runner','runner','runner','wraith','wraith','wraith','stoneguard','stoneguard','archer','archer','mistcaller','shadowwing','shadowwing'],
  ['wraith','wraith','wraith','wraith','stoneguard','stoneguard','guardian','sapper','sapper','archer','archer','gargoyle','gargoyle','gargoyle'],
  ['boss','wraith','wraith','wraith','wraith','runner','runner','runner','mistcaller','mistcaller','archer'],
  ['wraith','wraith','wraith','wraith','runner','runner','runner','runner','archer','archer','archer','sapper','sapper','mistcaller','shadowwing','shadowwing'],
  ['stoneguard','stoneguard','stoneguard','guardian','guardian','wraith','wraith','wraith','brute','brute','gargoyle','gargoyle','gargoyle','archer','archer'],
  ['sapper','sapper','sapper','sapper','runner','runner','runner','runner','runner','wraith','wraith','wraith','mistcaller','mistcaller','archer','archer','shadowwing','shadowwing'],
  ['brute','brute','brute','stoneguard','stoneguard','stoneguard','guardian','guardian','runner','runner','runner','runner','archer','archer','gargoyle','gargoyle'],
  ['wraith','wraith','wraith','wraith','wraith','archer','archer','archer','sapper','sapper','sapper','stoneguard','stoneguard','mistcaller','stormwing','stormwing','stormwing'],
  ['runner','runner','runner','runner','runner','runner','runner','runner','stoneguard','stoneguard','guardian','guardian','brute','brute','mistcaller','shadowwing','shadowwing','shadowwing'],
  ['brute','brute','brute','sapper','sapper','sapper','sapper','stoneguard','stoneguard','stoneguard','gargoyle','gargoyle','gargoyle','mistcaller','mistcaller'],
  ['stoneguard','stoneguard','stoneguard','stoneguard','guardian','guardian','archer','archer','archer','archer','sapper','sapper','sapper','mistcaller','mistcaller','stormwing','stormwing','stormwing'],
  ['brute','brute','brute','stoneguard','stoneguard','stoneguard','guardian','guardian','runner','runner','runner','runner','runner','sapper','sapper','sapper','gargoyle','gargoyle','gargoyle','stormwing','stormwing'],
  ['boss','wraith','wraith','wraith','runner','runner','runner','stoneguard','stoneguard','mistcaller','mistcaller','gargoyle','gargoyle']
 ];
 const names={
  1:'DIE ERSTEN SCHATTEN IM PARK',2:'LÄUFER AUF DEM SCHOTTER',3:'NORDOSTWEG GEHT AUF',4:'NEBEL ÜBER DER RASENFLÄCHE',
  5:'DER ERSTE BRECHER',6:'SÜDOSTWEG ÖFFNET · SCHATTENFLÜGLER',7:'SAPPEURE AM MAUERGEVIERT',8:'BRUCHSTEINPANZER RÜCKEN AN',
  9:'GARGOYLES ÜBER DEN BAUMKRONEN',10:'ZWISCHENBOSS · DER BOGENHALL',11:'NACHHALL',12:'STEINERNE REIHEN',
  13:'SAPPEURE IN SCHAREN',14:'BRECHER UND STEINPANZER',15:'STURMGEISTER ÜBER DEM PARK',16:'LÄUFERMASSEN AUF DEM SCHOTTER',
  17:'BRECHER MIT SAPPEUREN',18:'NEBEL UND STEIN',19:'DER ANSTURM VOR DEM MAHNRUF',20:'ENDBOSS · DER VERGESSENSMACHER'
 };
 const airTypes=['shadowwing','gargoyle','stormwing'];
 function enemyType(wave,index){
  const local=wave-1;
  if(local<0||local>=waves.length||!Number.isInteger(index)||index<0)return 'wraith';
  const list=waves[local];
  if(index>=list.length)return list[list.length-1];
  return list[index];
 }
 function waveSize(wave){const local=wave-1;return local>=0&&local<waves.length?waves[local].length:0;}
 function waveName(wave){return names[wave]||'WACHT IM PARK';}
 function bossName(wave){
  if(wave===10)return 'DER BOGENHALL';
  if(wave===20)return 'DER VERGESSENSMACHER';
  return null;
 }
 function isBossWave(wave){return bossName(wave)!==null;}
 function hasAirAttack(wave){return waves[wave-1]?.some(type=>airTypes.includes(type))??false;}
 function spawnInterval(wave){return Number.isInteger(wave)&&wave>=1&&wave<=20?Math.max(.38,.92-(wave-1)*.018-.084):null;}
 function waveMods(wave){
  if(wave===10)return {miniBoss:true,hpAll:1.28,armorAll:.12,speedAll:.94,name:'MINI-BOSS · DER BOGENHALL'};
  if(wave===20)return {name:'BOSS · DER VERGESSENSMACHER'};
  return null;
 }
 globalThis.DenkmalWestig={enemyType,waveName,waveSize,waveMods,isBossWave,bossName,hasAirAttack,spawnInterval};
})();
