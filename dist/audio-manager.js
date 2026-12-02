/* Local Web Audio playback. The simulation never waits for a fetch or decode. */
(() => {
  'use strict';
  const STORAGE = 'td2-audio-mix-v1';
  const BUSES = ['music', 'sfx', 'ambient', 'voices', 'ui'];
  const defaults = { master: 1, music: .45, sfx: .85, ambient: .45, voices: 1, muted: false };
  const volumes = { ...defaults };
  try {
    const saved = JSON.parse(globalThis.localStorage?.getItem(STORAGE) || '{}');
    for (const key of Object.keys(defaults)) {
      if (typeof saved?.[key] === 'number' && key !== 'muted') volumes[key] = clamp(saved[key], 0, 1);
    }
    volumes.muted = saved?.muted === true;
  } catch {}

  const clips = new Map(), voices = new Set(), lastPlayed = new Map(), picks = new Map();
  let context, master, buses, fallback, paused = false, hidden = false, resume;
  let loads = 0, failures = 0, peak = 0, dropped = 0;

  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
  function save() {
    try { globalThis.localStorage?.setItem(STORAGE, JSON.stringify(volumes)); } catch {}
  }
  function gain(node, value) {
    node.gain.setTargetAtTime(value, context.currentTime, .025);
  }
  function mix() {
    if (!master) return;
    gain(master, volumes.muted || hidden ? 0 : .72 * volumes.master);
    for (const key of BUSES) gain(buses[key], volumes[key === 'ui' ? 'sfx' : key] * (paused && key !== 'ui' ? 0 : 1));
  }
  function setVolume(key, value, persist = true) {
    if (key === 'muted' || !Object.hasOwn(defaults, key) || !Number.isFinite(value)) return;
    volumes[key] = clamp(value, 0, 1);
    mix();
    if (persist) save();
  }
  function mute(value, persist = true) {
    volumes.muted = !!value;
    mix();
    if (persist) save();
  }
  function unlock() {
    if (hidden) return;
    try {
      if (!context) {
        const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!Audio) return;
        context = new Audio();
        master = context.createGain();
        master.gain.value = 0;
        master.connect(context.destination);
        buses = Object.fromEntries(BUSES.map(key => {
          const bus = context.createGain();
          bus.gain.value = 0;
          bus.connect(master);
          return [key, bus];
        }));
        fallback = context.createGain();
        fallback.gain.value = .9;
        fallback.connect(buses.sfx);
        mix();
      }
      if (context.state !== 'running' && !resume) {
        resume = Promise.resolve(context.resume()).catch(() => {}).finally(() => { resume = null; });
      }
      return resume;
    } catch {}
  }

  function load(file) {
    if (!context || !file || !/^[a-z0-9/-]+\.mp3$/.test(file)) return;
    const saved = clips.get(file);
    if (saved) return saved;
    const record = {};
    clips.set(file, record);
    loads++;
    record.pending = (async () => {
      try {
        const response = await globalThis.fetch('assets/audio/' + file);
        if (!response.ok) throw Error('audio HTTP');
        record.buffer = await context.decodeAudioData(await response.arrayBuffer());
      } catch {
        failures++;
      }
    })();
    return record;
  }
  function preload(files) {
    return Promise.all(files.map(file => load(file)?.pending));
  }
  function stop(voice) {
    try { voice.source.stop(); } catch {}
    finish(voice);
  }
  function finish(voice) {
    if (!voices.delete(voice)) return;
    voice.source.disconnect();
    voice.output.disconnect();
    voice.filter?.disconnect();
  }
  function play(key, files, options = {}, synth) {
    const { bus = 'sfx', priority = 0, cooldown = 0, rate = 1, tone, level = .65 } = options;
    if (!context || context.state !== 'running' || hidden || volumes.muted || !volumes.master ||
        !volumes[bus === 'ui' ? 'sfx' : bus] || (paused && bus !== 'ui')) return;
    const now = context.currentTime;
    if (cooldown && now - (lastPlayed.get(key) ?? -Infinity) < cooldown) return;
    const limit = priority >= 2 ? 12 : priority === 1 ? 10 : 8;
    if (voices.size >= limit) {
      const victim = [...voices].find(voice => voice.priority < priority);
      if (!victim) { dropped++; return; }
      stop(victim);
    }
    if (cooldown) lastPlayed.set(key, now);
    const index = (picks.get(key) ?? -1) + 1;
    picks.set(key, index % files.length);
    const selected = load(files[index % files.length]);
    const buffer = selected?.buffer || files.map(file => clips.get(file)?.buffer).find(Boolean);
    if (!buffer) { synth?.(); return; }
    try {
      const source = context.createBufferSource(), output = context.createGain();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      output.gain.value = level;
      const filter = tone && context.createBiquadFilter ? context.createBiquadFilter() : null;
      if (filter) {
        filter.type = 'lowpass';
        filter.frequency.value = tone;
        source.connect(filter).connect(output);
      } else source.connect(output);
      output.connect(buses[bus]);
      const voice = { source, output, filter, priority, bus };
      voices.add(voice);
      peak = Math.max(peak, voices.size);
      source.onended = () => finish(voice);
      try { source.start(); } catch { finish(voice); synth?.(); }
    } catch { synth?.(); }
  }
  function pause(value) {
    paused = !!value;
    mix();
    if (paused) for (const voice of voices) if (voice.bus !== 'ui') stop(voice);
  }
  function setHidden(value) {
    hidden = !!value;
    mix();
    if (hidden) {
      for (const voice of voices) stop(voice);
      if (context?.state === 'running') context.suspend().catch(() => {});
    } else if (context) unlock();
  }

  globalThis.DenkmalAudio = {
    unlock, play, preload, setVolume, mute, pause, setHidden,
    settings: () => ({ ...volumes }),
    context: () => context,
    fallback: () => fallback,
    diagnostics: () => ({ loads, failures, peak, dropped, active: voices.size, cached: clips.size })
  };
})();
