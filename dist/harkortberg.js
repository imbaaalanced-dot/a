/* Level 9: Kaiser-Wilhelm-Turm Harkortberg (Wetter, Ruhr). Campaign waves
   33-36 plus endless. Layout: two forest lanes (west/east) merge at the round
   stone plaza in front of the observation tower, the broad southern staircase
   joins from wave 35; air corridor from the north starting wave 34. Design:
   docs/HARKORTBERG_LEVEL.md. Inspired gameplay, not surveyed paths. */
(()=>{'use strict';
 const air=['shadowwing','gargoyle','stormwing'];
 // Only the four campaign waves use the tuned chapter opening (counts may
 // exceed the legacy 48-cap, as on level 7). Wave 33 starts gently after L8.
 const opening={33:{count:44,interval:.56},34:{count:52,interval:.46},35:{count:58,interval:.40},36:{count:64,interval:.36}};
 // Per-wave stat modifiers, applied by game.js wavePlan dispatch.
 const mods={34:{armorAll:.05},35:{speedAll:1.06},36:{damageAll:1.08}};
 function campaignWave(wave,mode='campaign'){return mode==='campaign'&&opening[wave]||null;}
 function waveMods(wave,mode='campaign'){return mode==='campaign'&&mods[wave]||null;}
 function enemyType(wave,index,mode='campaign'){
  if(campaignWave(wave,mode)){
   if(wave===36&&index===0)return 'boss';
   if(wave>=34&&index%8===7)return air[Math.floor(index/8)%Math.min(3,wave-33)];
   const ground=wave===33?['wraith','wraith','runner']
    :wave===34?['wraith','runner','guardian']
    :wave===35?['wraith','runner','guardian','archer','brute']
    :['wraith','runner','guardian','archer','brute','sapper'];
   return ground[(index+wave)%ground.length];
  }
  if(wave%4===0&&index===0)return 'boss';
  if(index%6===3)return air[(Math.floor(index/6)+Math.max(0,wave-33))%Math.min(3,Math.max(1,wave-32))];
  const ground=wave>=35?['wraith','runner','guardian','archer','brute','sapper']
   :wave>=34?['wraith','runner','guardian','archer','brute']
   :['wraith','runner','guardian'];
  return ground[(index+wave)%ground.length];
 }
 const names={33:'NEBEL ÜBER DEM HARKORTSEE',34:'DIE VIER WEGE',35:'STURM VOM BERG',36:'DIE LETZTE WACHT AM TURM'};
 const waveName=wave=>names[wave]||'WACHT AM KAISER-WILHELM-TURM';
 const warning=(wave,mode='campaign')=>wave===33&&mode==='campaign'
  ?'BODENANGRIFF: WEST- UND OSTWEG · LUFT AB WELLE 34'
  :'LUFTANGRIFF AUS DEM NORDEN · BOGEN, MAGIE ODER RIFTLANZE BEREITHALTEN';
 globalThis.DenkmalHarkortberg={enemyType,waveName,warning,campaignWave,waveMods};
})();
