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
    audio.play(stem, [stem + '.mp3', stem + '-b.mp3'], {
      cooldown: kind === 'barracks' && event === 'recruit' ? .5 : .08,
      rate: rates[rank - 1], tone: 5100 + (rank - 1) * (kind === 'cannon' ? -430 : 740),
      level: event === 'impact' ? .52 : .56
    }, fallback);
    return true;
  }
  audio.hero = hero;
  audio.tower = tower;
})();
