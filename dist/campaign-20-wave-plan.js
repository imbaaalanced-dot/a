/* Denkmal TD2: deterministic twenty-wave campaign progression (eight chapters).
 * Legacy endless wave numbering remains separate.
 */
(() => {
  'use strict';
  const chapterStarts=Object.freeze([1,21,41,61,81,101,121,141]);
  const bossTypes=Object.freeze(['boss','boss','uprooted','boss','boss','boss','boss','boss']);
  const pools=Object.freeze([
    Object.freeze(['wraith','runner','brute','archer','guardian','sapper']),
    Object.freeze(['wraith','runner','brute','archer','guardian','sapper']),
    Object.freeze(['wraith','rootrunner','stoneguard','mistcaller','guardian','archer']),
    Object.freeze(['wraith','runner','guardian','archer','sapper','brute']),
    Object.freeze(['wraith','runner','guardian','archer','sapper','shadowwing','gargoyle','stormwing']),
    Object.freeze(['wraith','runner','guardian','archer','sapper','shadowwing','gargoyle','stormwing']),
    Object.freeze(['wraith','runner','guardian','archer','sapper','shadowwing','gargoyle','stormwing']),
    Object.freeze(['wraith','runner','guardian','archer','brute','sapper'])
  ]);
  const air=Object.freeze(['shadowwing','gargoyle','stormwing']);
  function chapter(level){
    if(!Number.isInteger(level)||level<1||level>8)return null;
    const firstWave=chapterStarts[level-1];
    return Object.freeze({level,firstWave,lastWave:firstWave+19,bossWaves:Object.freeze([firstWave+9,firstWave+19])});
  }
  function describe(level,wave,mode='campaign'){
    const c=chapter(level);
    if(!c||mode!=='campaign'||!Number.isInteger(wave)||wave<c.firstWave||wave>c.lastWave)return null;
    const localWave=wave-c.firstWave+1;
    const boss=localWave===10||localWave===20;
    // Keep the authored wave size bounded for the 4GB Android target.
    let count=Math.min(60,9+Math.floor((localWave-1)*1.35)+Math.floor((level-1)*1.2));
    let interval=Math.max(.38,.88-(localWave-1)*.022-(level-1)*.013);
    // v1.04 learning curve: chapter 1 is Westhofen (level 7), so the level-id
    // term above would front-load the very first waves. Waves 1-3 spawn fewer
    // enemies (16/17/18 -> 12/13/14) at a slower cadence; wave 4+ is unchanged.
    if(level===7&&localWave<=3){count=Math.max(10,count-4);interval+=.18;}
    return Object.freeze({level,wave,localWave,boss,bossType:boss?bossTypes[level-1]:null,
      count,interval,firstWave:c.firstWave,lastWave:c.lastWave});
  }
  function enemyType(level,wave,index,mode='campaign'){
    const p=describe(level,wave,mode);
    if(!p||!Number.isInteger(index)||index<0||index>=p.count)return null;
    if(p.boss&&index===0)return p.bossType;
    // Heven: two forest lanes first; air joins from local wave 4.
    if(level===8&&p.localWave>=4&&index%8===7)return air[Math.floor(index/8)%Math.min(3,1+Math.floor((p.localWave-4)/5))];
    const pool=pools[level-1];
    const unlocked=Math.min(pool.length,2+Math.floor((p.localWave-1)/3));
    let type=pool[(index+Math.floor(p.localWave/2))%unlocked];
    if(air.includes(type)&&p.localWave<4)type='wraith';
    return type;
  }
  globalThis.DenkmalCampaign20=Object.freeze({
    chapter,describe,enemyType,chapterStarts,bossTypes
  });
})();
