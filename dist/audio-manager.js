/* Local Web Audio playback. The simulation never waits for a fetch or decode. */
(() => {
  'use strict';
  const STORAGE = 'td2-audio-mix-v1';
  const DECODED_LIMIT = 24 * 1024 * 1024;
  const CONCURRENT_LOADS = 4;
  const WAITING_LIMIT = 16;
  const RETRY_DELAY = 5000;
  const TRACK_RETRIES = 2;
  const BUSES = ['music', 'sfx', 'ambient', 'voices', 'ui'];
  const LOOP_FILES = new Set([
    'music/menu.mp3', 'music/watch.mp3', 'music/battle.mp3', 'music/boss.mp3',
    'ambient/wind.mp3', 'ambient/forest.mp3', 'ambient/church.mp3', 'ambient/village.mp3'
  ]);
  const fileUrl = file => 'assets/audio/' + file + (LOOP_FILES.has(file) ? '?v=loops-20261204' : '');
  const defaults = { master: 1, music: .45, sfx: .85, ambient: .45, voices: 1, muted: false };
  const volumes = { ...defaults };
  let hasMix = false;
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE);
    const saved = JSON.parse(raw || '{}');
    hasMix = !!raw;
    for (const key of Object.keys(defaults)) {
      if (typeof saved?.[key] === 'number' && key !== 'muted') volumes[key] = clamp(saved[key], 0, 1);
    }
    volumes.muted = saved?.muted === true;
  } catch {}

  const clips = new Map(), voices = new Set(), lastPlayed = new Map(), picks = new Map(), waiting = [];
  const tracks = new Map(), trackRequests = new Map(), tails = new Set();
  let context, master, buses, fallback, paused = false, hidden = false, resume, suspension;
  let duckUntil = 0, speech = false, spokenVoice, voiceRequest = 0;
  let loads = 0, failures = 0, peak = 0, dropped = 0, loading = 0, loadPeak = 0, decodedBytes = 0;
  let fallbackVoiceCount = () => 0, stopFallbackVoices = () => {};
  const effectLimits = [8, 10, 11, 12];
  const voiceLimit = priority => effectLimits[Math.max(0, Math.min(3, priority | 0))];
  function allowsFallback(priority) {
    return !hidden && !paused && !volumes.muted && voices.size + fallbackVoiceCount() < voiceLimit(priority);
  }
  function reportFallbackVoice() {
    peak = Math.max(peak, voices.size + fallbackVoiceCount());
  }

  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
  function save() {
    try { globalThis.localStorage?.setItem(STORAGE, JSON.stringify(volumes)); hasMix = true; } catch {}
  }
  function gain(node, value) {
    node.gain.setTargetAtTime(value, context.currentTime, .025);
  }
  function mix() {
    if (!master) return;
    gain(master, volumes.muted || hidden ? 0 : .72 * volumes.master);
    for (const key of BUSES) {
      if (key === 'music' || key === 'ambient') {
        const node = buses[key], now = context.currentTime;
        node.gain.cancelScheduledValues?.(now);
        const base = paused ? 0 : volumes[key];
        gain(node, base * (speech || duckUntil > now ? .35 : 1));
        if (!speech && duckUntil > now) node.gain.setTargetAtTime(base, duckUntil, .28);
      } else gain(buses[key], volumes[key === 'ui' ? 'sfx' : key] * (paused && key !== 'ui' ? 0 : 1));
    }
  }
  function setVolume(key, value, persist = true) {
    if (key === 'muted' || !Object.hasOwn(defaults, key) || !Number.isFinite(value)) return;
    volumes[key] = clamp(value, 0, 1);
    mix();
    if (persist) save();
    if (key === 'master') syncTracks();
    else if (key === 'music' || key === 'ambient') syncTrack(key);
  }
  function mute(value, persist = true) {
    if (volumes.muted === !!value) {
      if (persist) save();
      return;
    }
    volumes.muted = !!value;
    if (volumes.muted) stopFallbackVoices();
    mix();
    if (persist) save();
    if (!volumes.muted) { drainLoads(); syncTracks(); }
  }
  function unlock() {
    if (hidden) return;
    if (suspension) return suspension.then(() => { if (!hidden) return unlock(); });
    try {
      if (!context) {
        const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!Audio) return;
        const nav = globalThis.navigator;
        const android = nav?.userAgentData?.platform === 'Android' || /\bAndroid\b/i.test(nav?.userAgent || '');
        // Let Android Chrome and WebView use the current output device's rate.
        // The decoded-audio cache budget is still measured in actual PCM bytes.
        if (android) context = new Audio();
        else {
          try { context = new Audio({ sampleRate: 24000 }); } catch { context = new Audio(); }
        }
        master = context.createGain();
        master.gain.value = 0;
        if (context.createDynamicsCompressor) {
          const limiter = context.createDynamicsCompressor();
          limiter.threshold.value = -12;
          limiter.knee.value = 6;
          limiter.ratio.value = 14;
          limiter.attack.value = .003;
          limiter.release.value = .17;
          master.connect(limiter).connect(context.destination);
        } else master.connect(context.destination);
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
      if (context.state !== 'running') {
        const attempt = Promise.resolve(context.resume()).then(syncTracks).catch(() => {}).finally(() => {
          if (resume === attempt) resume = null;
        });
        resume = attempt;
      }
      if (context.state === 'running') syncTracks();
      return resume;
    } catch {}
  }

  function trimCache(current) {
    if (decodedBytes <= DECODED_LIMIT) return;
    for (const [file, record] of clips) {
      if (!record.buffer || file === current ||
          tracks.get('music')?.request.file === file || tracks.get('ambient')?.request.file === file ||
          [...voices].some(voice => voice.source.buffer === record.buffer) ||
          [...tails].some(track => track.source.buffer === record.buffer)) continue;
      clips.delete(file);
      decodedBytes -= record.bytes;
      if (decodedBytes <= DECODED_LIMIT) break;
    }
  }
  function load(file, priority = 0) {
    if (!context || !file || !/^[a-z0-9/-]+\.mp3$/.test(file)) return;
    const saved = clips.get(file);
    if (saved) {
      if (saved.retryAt !== undefined && Date.now() >= saved.retryAt) {
        clips.delete(file);
      } else {
        if (saved.buffer) {
          clips.delete(file);
          clips.set(file, saved);
        }
        return saved;
      }
    }
    if (waiting.length >= WAITING_LIMIT) {
      const victim = waiting.findIndex(entry => entry.priority < priority);
      if (victim < 0) return;
      const [removed] = waiting.splice(victim, 1);
      clips.delete(removed.file);
      removed.done();
    }
    const record = {};
    record.pending = new Promise(done => waiting.push({ file, priority, record, done }));
    clips.set(file, record);
    drainLoads();
    return record;
  }
  function drainLoads() {
    while (!hidden && !volumes.muted && loading < CONCURRENT_LOADS && waiting.length) {
      let index = 0;
      for (let i = 1; i < waiting.length; i++) if (waiting[i].priority > waiting[index].priority) index = i;
      const [next] = waiting.splice(index, 1);
      void decode(next);
    }
  }
  async function decode({ file, record, done }) {
    loading++;
    loadPeak = Math.max(loadPeak, loading);
    loads++;
    let retryable = true;
    try {
      const response = await globalThis.fetch(fileUrl(file));
      if (!response.ok) {
        retryable = response.status === 408 || response.status === 429 ||
          (response.status >= 500 && response.status < 600);
        throw Error('audio HTTP');
      }
      const bytes = await response.arrayBuffer();
      retryable = false; // Invalid audio data is not a temporary network error.
      record.buffer = await context.decodeAudioData(bytes);
      record.bytes = record.buffer.length * record.buffer.numberOfChannels * 4;
      decodedBytes += record.bytes;
      trimCache(file);
    } catch {
      failures++;
      if (retryable) record.retryAt = Date.now() + RETRY_DELAY;
    }
    finally {
      loading--;
      done();
      drainLoads();
    }
  }
  function preload(files) {
    return Promise.all(files.map(file => load(file)?.pending));
  }
  function fadeTrack(track, immediate = false) {
    if (!track) return;
    const now = context.currentTime;
    if (immediate) {
      try { track.source.stop(); } catch {}
      track.cleanup();
      return;
    }
    tails.add(track);
    if (tails.size > 2) fadeTrack(tails.values().next().value, true);
    track.output.gain.cancelScheduledValues(now);
    track.output.gain.setTargetAtTime(0, now, .24);
    try { track.source.stop(now + 1.15); } catch { track.cleanup(); }
  }
  function scheduleTrackRetry(bus, request, retryAt) {
    if (request.retries >= TRACK_RETRIES) return false;
    request.retryTimer ??= setTimeout(() => {
      request.retryTimer = undefined;
      syncTrack(bus);
    }, Math.max(1, retryAt - Date.now()));
    return true;
  }
  function syncTrack(bus) {
    const next = trackRequests.get(bus), old = tracks.get(bus);
    if (!next?.file || (next.started && !next.loop) || old?.request === next || context?.state !== 'running' ||
        hidden || paused || volumes.muted || !volumes.master || !volumes[bus]) return;
    const cached = clips.get(next.file);
    const record = load(next.file, 1);
    if (!record) return;
    if (cached?.retryAt !== undefined && record !== cached) {
      next.retries++;
      clearTimeout(next.retryTimer);
      next.retryTimer = undefined;
    }
    if (!record.buffer) {
      if (next.waiting) return;
      next.waiting = true;
      record.pending.then(() => {
        next.waiting = false;
        if (next !== trackRequests.get(bus)) return;
        if (record.buffer) {
          syncTrack(bus);
          return;
        }
        if (record.retryAt !== undefined && scheduleTrackRetry(bus, next, record.retryAt)) return;
        if (old === tracks.get(bus)) {
          fadeTrack(old);
          tracks.delete(bus);
        }
      });
      return;
    }
    const source = context.createBufferSource(), output = context.createGain();
    const now = context.currentTime;
    source.buffer = record.buffer;
    source.loop = next.loop;
    output.gain.value = 0;
    source.connect(output).connect(buses[bus]);
    const track = { source, output, request: next, cleanup() {
      if (tracks.get(bus) === track) tracks.delete(bus);
      tails.delete(track);
      source.disconnect();
      output.disconnect();
      trimCache();
    } };
    tracks.set(bus, track);
    source.onended = track.cleanup;
    output.gain.setTargetAtTime(next.gain, now, .23);
    try { source.start(); next.started = true; } catch { track.cleanup(); }
    fadeTrack(old);
  }
  function syncTracks() {
    syncTrack('music');
    syncTrack('ambient');
  }
  function setTrack(bus, file, loop = true, level = .65) {
    const previous = trackRequests.get(bus);
    if (previous?.file === file) return;
    clearTimeout(previous?.retryTimer);
    trackRequests.set(bus, { file, loop, gain: level, waiting: false, retries: 0 });
    if (!file) {
      fadeTrack(tracks.get(bus));
      tracks.delete(bus);
    } else syncTrack(bus);
  }
  function setSpeech(value) {
    speech = !!value;
    mix();
  }
  function duck(seconds) {
    if (!context) return;
    duckUntil = Math.max(duckUntil, context.currentTime + seconds);
    mix();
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
    trimCache();
    voice.onFinish?.();
  }
  function play(key, files, options = {}, synth) {
    const { bus = 'sfx', priority = 0, cooldown = 0, rate = 1, tone, level = .65, onFinish } = options;
    if (!context || context.state !== 'running' || hidden || volumes.muted || !volumes.master ||
        !volumes[bus === 'ui' ? 'sfx' : bus] || (paused && bus !== 'ui')) return;
    const now = context.currentTime;
    if (cooldown && now - (lastPlayed.get(key) ?? -Infinity) < cooldown) return;
    const limit = voiceLimit(priority);
    if (voices.size + fallbackVoiceCount() >= limit) {
      const victim = [...voices].find(voice => voice.priority < priority);
      if (!victim || voices.size + fallbackVoiceCount() > limit) { dropped++; return; }
      stop(victim);
    }
    if (cooldown) lastPlayed.set(key, now);
    if (priority >= 2) duck(.72);
    const index = (picks.get(key) ?? -1) + 1;
    picks.set(key, index % files.length);
    const selected = load(files[index % files.length], priority);
    let buffer = selected?.buffer;
    if (!buffer) for (const file of files) {
      buffer = clips.get(file)?.buffer;
      if (buffer) break;
    }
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
      const voice = { source, output, filter, priority, bus, onFinish };
      voices.add(voice);
      reportFallbackVoice();
      source.onended = () => finish(voice);
      try { source.start(); return voice; } catch { finish(voice); synth?.(); }
    } catch { synth?.(); }
  }
  function stopSpeech() {
    voiceRequest++;
    if (spokenVoice) stop(spokenVoice);
    spokenVoice = null;
    setSpeech(false);
  }
  function speak(file, onFailure, onEnd) {
    if (!context || volumes.muted || hidden || paused) return false;
    const record = load(file, 2);
    if (!record) return false;
    const request = ++voiceRequest;
    record.pending.then(() => {
      if (request !== voiceRequest) return;
      spokenVoice = play(file, [file], {
        bus: 'voices', priority: 2, level: .87, onFinish: () => { spokenVoice = null; setSpeech(false); if (request === voiceRequest) onEnd?.(); }
      });
      if (spokenVoice) setSpeech(true);
      else onFailure?.();
    });
    return true;
  }
  function pause(value) {
    paused = !!value;
    mix();
    if (paused) {
      stopFallbackVoices();
      for (const voice of voices) if (voice.bus !== 'ui') stop(voice);
    } else syncTracks();
  }
  function setHidden(value) {
    hidden = !!value;
    mix();
    if (hidden) {
      stopFallbackVoices();
      stopSpeech();
      for (const voice of voices) stop(voice);
      if (context && !suspension) {
        suspension = Promise.resolve(resume).then(() => { if (hidden) return context.suspend(); })
          .catch(() => {}).finally(() => { suspension = null; });
      }
    } else if (context) {
      void unlock();
      drainLoads();
    }
  }

  globalThis.DenkmalAudio = {
    unlock, play, preload, setVolume, mute, pause, setHidden, setTrack, setSpeech, speak, stopSpeech, fileUrl,
    hasSavedMix: () => hasMix, allowsFallback, reportFallbackVoice,
    trackFallbackVoices: (count, stop) => { fallbackVoiceCount = count; stopFallbackVoices = stop; },
    settings: () => ({ ...volumes }),
    context: () => context,
    fallback: () => fallback,
    diagnostics: () => ({ loads, failures, peak, dropped, loading, loadPeak, decodedBytes, active: voices.size + fallbackVoiceCount(), tracks: tracks.size, trackFiles: [...tracks.values()].map(track => track.request.file), tails: tails.size, cached: clips.size })
  };
})();
