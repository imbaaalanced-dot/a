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
  audio.hero = hero;
})();
