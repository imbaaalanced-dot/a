(() => {
  'use strict';
  const audio = globalThis.DenkmalAudio;
  const heroEvents = {
    step:      { cooldown: .23, level: .31 },
    shot:      { cooldown: .07, level: .62 },
    impact:    { cooldown: .08, level: .49 },
    hurt:      { cooldown: .1, level: .63, priority: 1 },
    dodge:     { cooldown: .16, level: .63, priority: 1 },
    ability:   { cooldown: .25, level: .72, priority: 2 },
    burst:     { cooldown: .25, level: .72, priority: 2 },
    defeat:    { cooldown: .25, level: .76, priority: 2 }
  };
  function hero(character, event, fallback) {
    const profile = heroEvents[event];
    if (!profile || !['marcel', 'kim'].includes(character)) return false;
    const stem = `heroes/${character}-${event}`;
    const files = ['step', 'shot', 'impact'].includes(event) ? [stem + '.mp3', stem + '-b.mp3'] : [stem + '.mp3'];
    audio.play(stem, files, profile, fallback);
    return true;
  }
  const towerProfiles = {
    bow:     [.89, .95, 1, 1.08, 1.16],
    cannon:  [1.12, 1.05, 1, .94, .88],
    mage:    [.87, .94, 1, 1.09, 1.18],
    rift:    [.82, .91, 1, 1.10, 1.20],
    barracks:[1.14, 1.07, 1, .92, .85]
  };
  function tower(kind, tier, event, fallback) {
    const rates = towerProfiles[kind];
    if (!rates || !['shot', 'impact', 'recruit'].includes(event)) return false;
    const rank = Math.min(5, Math.max(1, Math.trunc(tier) || 1));
    const stem = `towers/${kind}-${event}`;
    const files = [stem + '.mp3', stem + '-b.mp3'];
    if (kind === 'barracks' && event === 'impact') files.push('towers/barracks-shot.mp3','towers/barracks-shot-b.mp3');
    audio.play(stem, files, {
      cooldown: kind === 'barracks' && event === 'recruit' ? .5 : .08,
      rate: rates[rank - 1], tone: 5100 + (rank - 1) * (kind === 'cannon' ? -430 : 740),
      level: event === 'impact' ? .52 : .56
    }, fallback);
    return true;
  }
  const enemyGroups = {
    wraith:'spectral', mistcaller:'spectral', runner:'swift', rootrunner:'swift',
    brute:'armored', guardian:'armored', stoneguard:'armored', archer:'ranged', sapper:'sapper'
  };
  function enemy(unit, event, fallback) {
    if (!unit) return false;
    const boss = ['boss', 'uprooted'].includes(unit.type);
    const group = boss ? (unit.type === 'uprooted' ? 'uprooted' : 'besieger') :
      (unit.flying ? 'air' : enemyGroups[unit.type]);
    if (!group || !['attack', 'hit', 'death', 'spawn', 'warning', 'phase'].includes(event)) return false;
    const stem = `${boss ? 'bosses' : 'enemies'}/${group}-${event}`;
    const file = boss && event === 'hit' ? `enemies/${unit.type === 'uprooted' ? 'spectral' : 'armored'}-hit.mp3` : stem + '.mp3';
    const critical = boss && event !== 'attack' && event !== 'hit';
    audio.play(stem, [file], {
      priority: event === 'warning' || (boss && event === 'spawn') ? 3 : critical ? 2 : 0,
      cooldown: critical ? .22 : event === 'hit' ? .18 : .12,
      level: critical ? .85 : boss ? .7 : .41
    }, fallback);
    return true;
  }
  const legacyEvents = {
    gameStart:'game-start', waveLaunch:'wave-launch', waveCleared:'wave-cleared',
    towerBuild:'tower-build', towerUpgrade:'tower-upgrade', towerSell:'tower-sell',
    enemyDie:'enemy-die', bossSpawn:'boss-spawn', bossLoot:'boss-loot', heroHurt:'hero-hurt',
    monumentHit:'monument-hit', lootPickup:'loot-pickup', lootItem:'loot-item',
    dodge:'dodge', victory:'victory', defeat:'defeat', uiClick:'ui-click', uiToggle:'ui-toggle'
  };
  function named(name, fallback) {
    const event = legacyEvents[name];
    if (!event) return false;
    const ui = name === 'uiClick' || name === 'uiToggle';
    const priority = ['bossSpawn','bossLoot','victory','defeat','monumentHit'].includes(name) ? 2 : 1;
    audio.play(name, [`${ui ? 'ui' : 'combat'}/${event}.mp3`], {
      bus: ui ? 'ui' : 'sfx', priority, cooldown: name === 'lootPickup' ? .06 : .105,
      level: ui ? .5 : .67
    }, fallback);
    return true;
  }
  const levelAmbience = ['wind','forest','church','church','wind','village','church','forest'];
  audio.ambience = level => {
    const scene = levelAmbience[level - 1];
    return scene ? `ambient/${scene}.mp3` : null;
  };
  audio.named = named;
  audio.enemy = enemy;
  audio.hero = hero;
  audio.tower = tower;
})();
