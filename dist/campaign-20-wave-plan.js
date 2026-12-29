/* Denkmal TD2: deterministic twenty-wave campaign progression (eight chapters).
 * Pressure follows the journey order, not the level id. Legacy endless numbering stays separate.
 */
(() => {
  'use strict';
  const chapterStarts=Object.freeze([1,21,41,61,81,101,121,141]);
  const bossTypes=Object.freeze(['boss','boss','uprooted','boss','boss','boss','boss','boss']);
  // Same order as DenkmalLevels.route. Off-route levels stay at the opening pressure.
  const route=Object.freeze([7,3,4,5,6,8,9,11]);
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
  function journeyIndex(level){
    const i=route.indexOf(level);
    return i>=0?i:0;
  }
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
    const pressure=journeyIndex(level);
    // Opening chapter starts short. Later chapters add a flat step, not a level-id spike.
    let count=Math.min(60,9+Math.floor((localWave-1)*1.15)+Math.floor(pressure*1.5));
    let interval=Math.max(.38,.92-(localWave-1)*.018-pressure*.012);
    if(pressure===0&&localWave<=3)interval+=.10;
    // v1.09: waves 4-6 are the first test, not a wall - slower trickle.
    if(pressure===0&&localWave>=4&&localWave<=6)interval+=.09;
    return Object.freeze({level,wave,localWave,boss,bossType:boss?bossTypes[level-1]:null,
      count,interval,pressure,firstWave:c.firstWave,lastWave:c.lastWave});
  }
  function enemyType(level,wave,index,mode='campaign'){
    const p=describe(level,wave,mode);
    if(!p||!Number.isInteger(index)||index<0||index>=p.count)return null;
    if(p.boss&&index===0)return p.bossType;
    // Opening chapter teaches one flyer from local wave 6. Heven still brings air from wave 4.
    if(level===7&&p.pressure===0&&p.localWave>=6&&index%8===7)return 'shadowwing';
    if(level===8&&p.localWave>=4&&index%8===7)return air[Math.floor(index/8)%Math.min(3,1+Math.floor((p.localWave-4)/5))];
    const pool=pools[level-1];
    const step=p.pressure===0&&p.localWave<=6?3:p.pressure===0?2:3; // v1.09: archer joins chapter I at wave 7, not 5
    const unlocked=Math.min(pool.length,2+Math.floor((p.localWave-1)/step));
    let type=pool[(index+Math.floor(p.localWave/2))%unlocked];
    if(air.includes(type)&&p.localWave<4)type='wraith';
    return type;
  }
  globalThis.DenkmalCampaign20=Object.freeze({
    chapter,describe,enemyType,journeyIndex,chapterStarts,bossTypes
  });
})();
