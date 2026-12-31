/* Ehrenmal Deilinghofen (Hemer): 20 waves, chapter IX of the campaign.
 * Kirchhof loop around the Stephanus church, three ground gates plus an
 * air lane from the north. Gates open per wave: B from wave 3, C and the
 * air lane from wave 6. Existing enemy types only; the concept's variants
 * (Heckenläufer, Tafelhüter, Uhrwerkswächter) reuse their base values:
 * runner, archer and guardian. Difficulty scales via the standard
 * per-wave HP/damage multipliers in game.js. */
(()=>{'use strict';
 const waves=[
  ['wraith','wraith','wraith','wraith','wraith','wraith','wraith','wraith'],
  ['wraith','wraith','wraith','wraith','wraith','wraith','runner','runner','runner'],
  ['wraith','wraith','wraith','wraith','wraith','wraith','runner','runner','runner','runner'],
  ['wraith','wraith','wraith','wraith','wraith','wraith','runner','runner','runner','runner','archer','archer'],
  ['wraith','wraith','wraith','wraith','wraith','wraith','runner','runner','runner','archer','archer','brute'],
  ['wraith','wraith','wraith','wraith','wraith','runner','runner','runner','runner','archer','archer','shadowwing','shadowwing'],
  ['wraith','wraith','wraith','wraith','wraith','runner','runner','runner','runner','archer','archer','sapper','sapper','shadowwing','shadowwing'],
  ['runner','runner','runner','runner','runner','runner','wraith','wraith','wraith','wraith','guardian','guardian','archer','archer','shadowwing','shadowwing'],
  ['wraith','wraith','wraith','wraith','wraith','guardian','guardian','guardian','archer','archer','shadowwing','shadowwing','gargoyle','gargoyle','gargoyle'],
  ['boss','wraith','wraith','wraith','wraith','wraith','runner','runner','runner','archer','archer'],
  ['wraith','wraith','wraith','wraith','wraith','runner','runner','runner','runner','archer','archer','archer','shadowwing','shadowwing'],
  ['guardian','guardian','guardian','guardian','wraith','wraith','wraith','wraith','brute','brute','gargoyle','gargoyle','archer','archer'],
  ['sapper','sapper','sapper','sapper','runner','runner','runner','runner','runner','wraith','wraith','wraith','wraith','archer','archer','shadowwing','shadowwing'],
  ['brute','brute','brute','guardian','guardian','guardian','guardian','wraith','wraith','wraith','wraith','archer','archer','gargoyle','gargoyle'],
  ['wraith','wraith','wraith','wraith','wraith','wraith','archer','archer','archer','sapper','sapper','sapper','guardian','guardian','guardian','stormwing','stormwing','stormwing'],
  ['runner','runner','runner','runner','runner','runner','runner','runner','guardian','guardian','guardian','archer','archer','archer','shadowwing','shadowwing','shadowwing'],
  ['brute','brute','brute','sapper','sapper','sapper','sapper','guardian','guardian','guardian','gargoyle','gargoyle','archer','archer'],
  ['guardian','guardian','guardian','guardian','guardian','archer','archer','archer','archer','wraith','wraith','wraith','wraith','stormwing','stormwing','stormwing'],
  ['brute','brute','brute','guardian','guardian','guardian','guardian','sapper','sapper','sapper','sapper','sapper','gargoyle','gargoyle','gargoyle','stormwing','stormwing'],
  ['boss','wraith','wraith','wraith','wraith','runner','runner','runner','guardian','guardian','gargoyle','gargoyle']
 ];
 const names={
  1:'DIE ERSTEN SCHATTEN',2:'LÄUFER VON DER STRASSE',3:'OSTWEG GEHT AUF',4:'SCHÜTZEN AM SÜDPORTAL',
  5:'DER ERSTE BRECHER',6:'ERSTE SCHATTENFLÜGLER · NORDWEG ÖFFNET',7:'SAPPEURE AM KIRCHHOF',8:'WÄCHTER DER NAMENSTAFELN',
  9:'GARGOYLES ÜBER DEM KIRCHDACH',10:'ZWISCHENBOSS · DER GLOCKENWÄCHTER',11:'NACHHALL DER GLOCKE',12:'STEINERNE WACHT',
  13:'SAPPEURE IN SCHAREN',14:'BRECHER UND WÄCHTER',15:'STURMGEISTER ÜBER DEM TURM',16:'LÄUFERMASSEN',
  17:'BRECHER MIT SAPPEUREN',18:'TAFELHÜTER-STURM',19:'DER ANSTURM VOR DER LETZTEN GLOCKE',20:'ENDBOSS · DER NAMENLÖSCHER'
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
 function waveName(wave){return names[wave]||'WACHT AM KIRCHHOF';}
 function bossName(wave){
  if(wave===10)return 'DER GLOCKENWÄCHTER';
  if(wave===20)return 'DER NAMENLÖSCHER';
  return null;
 }
 function isBossWave(wave){return bossName(wave)!==null;}
 function hasAirAttack(wave){return waves[wave-1]?.some(type=>airTypes.includes(type))??false;}
 function spawnInterval(wave){return Number.isInteger(wave)&&wave>=1&&wave<=20?Math.max(.38,.92-(wave-1)*.018-.084):null;}
 function waveMods(wave){
  if(wave===10)return {miniBoss:true,hpAll:1.28,armorAll:.12,speedAll:.94,name:'MINI-BOSS · DER GLOCKENWÄCHTER'};
  if(wave===20)return {name:'BOSS · DER NAMENLÖSCHER'};
  return null;
 }
 // Gedenklichter: four small lights in front of the name plates. A light
 // only ignites when the memorial survived its phase without damage.
 const lightWaves=[5,10,15,20];
 globalThis.DenkmalDeilinghofen={enemyType,waveName,waveSize,waveMods,isBossWave,bossName,hasAirAttack,spawnInterval,lightWaves};
})();
