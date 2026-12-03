/* Opt-in Android fallback: play local samples through HTML media, not Web Audio. */
(() => {
  'use strict';
  const base = globalThis.DenkmalAudio;
  if (!base || typeof Audio !== 'function' ||
      new URLSearchParams(location.search).get('audio-compat') !== '1') return;

  const TRACKS = ['music', 'ambient'];
  const MAX_EFFECTS = 6;
  const tracks = new Map(), effects = new Set(), recent = new Map(), picks = new Map();
  const badFiles = new Set();
  let ready = false, hidden = document.hidden, paused = false, speech = false, spoken;
  let loads = 0, failures = 0, peak = 0, dropped = 0;
  const safeFile = file => typeof file === 'string' && /^[a-z0-9/-]+\.mp3$/.test(file);
  const clamp = value => Math.max(0, Math.min(1, value));

  function level(clip) {
    const mix = base.settings(), bus = clip.bus === 'ui' ? 'sfx' : clip.bus;
    if (!ready || hidden || mix.muted || (paused && clip.bus !== 'ui')) return 0;
    return clamp(.72 * mix.master * mix[bus] * clip.level *
      (speech && TRACKS.includes(bus) ? .35 : 1));
  }
  function stop(clip) {
    if (!clip?.media) return;
    const media = clip.media;
    clip.media = null;
    clip.pending = false;
    media.onended = media.onerror = null;
    media.pause();
    media.removeAttribute('src');
    media.load();
  }
  function finish(clip, failed = false) {
    stop(clip);
    effects.delete(clip);
    if (spoken === clip) { spoken = null; speech = false; sync(); }
    (failed ? clip.onFailure : clip.onFinish)?.();
  }
  function start(clip) {
    const volume = level(clip);
    if (!volume || clip.done || clip.pending) return;
    if (!clip.media) {
      const media = new Audio();
      clip.media = media;
      media.preload = 'none';
      media.loop = clip.loop;
      media.playbackRate = clip.rate;
      media.onended = () => {
        if (clip.track) { clip.done = true; stop(clip); }
        else finish(clip);
      };
      media.onerror = () => fail(clip, media, media.error);
      media.src = 'assets/audio/' + clip.file;
      loads++;
    }
    const media = clip.media;
    media.volume = volume;
    if (!media.paused) return;
    clip.pending = true;
    try {
      Promise.resolve(media.play()).then(() => {
        if (clip.media === media) clip.pending = false;
      }, error => fail(clip, media, error));
    } catch (error) { fail(clip, media, error); }
  }
  function fail(clip, media, error) {
    if (clip.media !== media) return;
    if (error?.name === 'AbortError') { clip.pending = false; return; }
    failures++;
    if (clip.track) {
      stop(clip);
      // A genuine user gesture can retry autoplay. Broken files cannot.
      if (error?.name !== 'NotAllowedError') clip.done = true;
    } else {
      if (media.error) badFiles.add(clip.file);
      finish(clip, true);
    }
  }
  function sync() {
    for (const clip of tracks.values()) {
      const volume = level(clip);
      if (clip.media) clip.media.volume = volume;
      if (volume) start(clip);
      else if (clip.media) clip.media.pause();
    }
    for (const clip of effects) {
      const volume = level(clip);
      if (volume && clip.media) clip.media.volume = volume;
      else { stop(clip); effects.delete(clip); if (spoken === clip) { spoken = null; speech = false; } }
    }
  }
  function setTrack(bus, file, loop = true, volume = .65) {
    if (!TRACKS.includes(bus) || tracks.get(bus)?.file === file) return;
    stop(tracks.get(bus));
    tracks.delete(bus);
    if (!safeFile(file)) return;
    const clip = { bus, file, level: volume, loop, track:true, rate:1 };
    tracks.set(bus, clip);
    start(clip);
  }
  function play(key, files, options = {}) {
    const { bus = 'sfx', priority = 0, cooldown = 0, rate = 1, level: volume = .65, onFinish, onFailure } = options;
    const clip = { bus, priority, rate, level: volume, loop:false, onFinish, onFailure };
    if (!level(clip)) return;
    const now = performance.now() / 1000;
    if (cooldown && now - (recent.get(key) ?? -Infinity) < cooldown) return;
    const choices = files.filter(file => safeFile(file) && !badFiles.has(file));
    if (!choices.length) return;
    if (effects.size >= MAX_EFFECTS) {
      const replace = [...effects].find(other => other.priority < priority);
      if (!replace) { dropped++; return; }
      finish(replace);
    }
    const pick = (picks.get(key) ?? 0) % choices.length;
    clip.file = choices[pick];
    picks.set(key, pick + 1);
    recent.set(key, now);
    effects.add(clip);
    peak = Math.max(peak, effects.size);
    start(clip);
    return effects.has(clip) ? clip : undefined;
  }
  function stopSpeech() {
    const clip = spoken;
    if (clip) { stop(clip); effects.delete(clip); }
    spoken = null;
    speech = false;
    sync();
  }
  globalThis.DenkmalAudio = {
    hasSavedMix:base.hasSavedMix, settings:base.settings, context:() => undefined, fallback:() => undefined,
    unlock() {
      // Touch pointerdown can precede activation; the captured click retries.
      if (!ready && globalThis.navigator?.userActivation?.isActive === false) return;
      ready = true;
      sync();
    },
    setVolume(key, value, persist) { base.setVolume(key, value, persist); sync(); },
    mute(value, persist) {
      const changed = base.settings().muted !== !!value;
      base.mute(value, persist);
      if (changed) sync();
    },
    pause(value) { paused = !!value; sync(); },
    setHidden(value) { hidden = !!value; sync(); },
    setSpeech(value) { speech = !!value; sync(); },
    setTrack, play, stopSpeech,
    speak(file, onFailure, onFinish) {
      stopSpeech();
      spoken = play(file, [file], { bus:'voices', priority:3, level:.87, onFailure, onFinish });
      if (spoken) { speech = true; sync(); }
      return !!spoken;
    },
    allowsFallback:() => false,
    preload:() => Promise.resolve(),
    diagnostics:() => ({ backend:'media', loads, failures, peak, dropped, active:effects.size,
      tracks:[...tracks.values()].filter(clip => clip.media && !clip.media.paused).length,
      trackFiles:[...tracks.values()].filter(clip => clip.media && !clip.media.paused).map(clip => clip.file) })
  };
})();
