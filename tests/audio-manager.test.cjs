const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { test } = require('node:test');

function setup(respond, navigator, nativeRateOnly = false, clock, resumeSequence = []) {
  const contextOptions = [];
  const values = new Map();
  const requests = [];
  const sources = [];
  const parameter = () => ({ value: 0, cancelScheduledValues() {}, setTargetAtTime(value) { this.value = value; } });
  const timers = new Map();
  let timerId = 0;
  const advance = async ms => {
    clock.now += ms;
    for (const [id, { due, callback }] of timers) {
      if (due > clock.now) continue;
      timers.delete(id);
      callback();
    }
    await new Promise(resolve => setImmediate(resolve));
  };
  const node = () => ({ connect(other) { return other; }, disconnect() {} });
  class AudioContext {
    constructor(options) {
      contextOptions.push(options?.sampleRate);
      if (nativeRateOnly && options?.sampleRate) {
        // Model a context that accepts an explicit rate but never resumes.
        this.resume = () => new Promise(() => {});
      }
    }
    state = 'suspended';
    resumeCalls = 0;
    currentTime = 0;
    destination = node();
    resume() {
      this.resumeCalls++;
      if (resumeSequence[this.resumeCalls - 1] === 'pending') return new Promise(() => {});
      this.state = 'running';
      return Promise.resolve();
    }
    suspend() { this.state = 'suspended'; return Promise.resolve(); }
    createGain() { return { ...node(), gain: parameter() }; }
    createBufferSource() {
      const source = { ...node(), playbackRate: parameter(), start() {}, stop() { this.onended?.(); } };
      sources.push(source);
      return source;
    }
    decodeAudioData(bytes) {
      return bytes.byteLength ? Promise.resolve({ length: 2400, numberOfChannels: 1 }) : Promise.reject(Error('decode'));
    }
  }
  const sandbox = vm.createContext({
    AudioContext, navigator, Date: clock ? { now: () => clock.now } : Date,
    setTimeout: clock ? (callback, ms) => {
      timers.set(++timerId, {callback, due:clock.now + ms});
      return timerId;
    } : setTimeout,
    clearTimeout: clock ? id => timers.delete(id) : clearTimeout,
    localStorage: { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) },
    fetch: async url => { requests.push(url); return respond(url); }
  });
  const source = fs.readFileSync(require('node:path').join(__dirname, '../dist/audio-manager.js'), 'utf8');
  vm.runInContext(source, sandbox);
  return { manager: sandbox.DenkmalAudio, requests, sources, contextOptions, advance, reload() { vm.runInContext(source, sandbox); return sandbox.DenkmalAudio; } };
}

test('Android Chrome and WebView use the device-native AudioContext rate', async () => {
  for (const navigator of [
    { userAgentData: { platform: 'Android' }, userAgent: 'generic Chrome' },
    { userAgent: 'Mozilla/5.0 (Linux; Android 15; Device; wv) AppleWebKit/537.36' },
  ]) {
    const { manager, contextOptions } = setup(() => ({}), navigator, true);
    manager.unlock();
    assert.deepEqual(contextOptions, [undefined]);
    assert.equal(manager.context().state, 'running');
  }
});
test('desktop keeps the 24 kHz decoded-audio setting', async () => {
  const { manager, contextOptions } = setup(() => ({}), { userAgent: 'Mozilla/5.0 (X11; Linux x86_64)' });
  await manager.unlock();
  assert.deepEqual(contextOptions, [24000]);
});

test('switching apps during a pending unlock does not block the next gesture', async () => {
  const { manager } = setup(() => ({}), {}, false, undefined, ['pending', 'pending', 'running']);
  manager.unlock();
  manager.setHidden(true);
  await new Promise(resolve => setImmediate(resolve));
  manager.setHidden(false);
  await new Promise(resolve => setImmediate(resolve));
  manager.unlock();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(manager.context().state, 'running');
});

test('retries AudioContext resume after an early activation attempt stays pending', async () => {
  const { manager } = setup(() => ({}), { userAgent: 'Mozilla/5.0 (Linux; Android 15; Device)' }, false, undefined, ['pending', 'running']);
  manager.unlock();
  assert.equal(manager.context().state, 'suspended');
  manager.unlock();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(manager.context().state, 'running');
});

test('loads only after unlock, deduplicates requests, and uses the immediate fallback while loading', async () => {
  const { manager, requests, sources } = setup(() => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(4) }));
  const files = ['heroes/marcel-shot.mp3'];
  let fallbacks = 0;
  const fallback = () => { fallbacks++; };
  manager.play('shot', files, {}, fallback);
  assert.equal(requests.length, 0);
  assert.equal(fallbacks, 0);
  await manager.unlock();
  manager.play('shot', files, {}, fallback);
  manager.play('shot', files, {}, fallback);
  assert.equal(fallbacks, 2);
  await manager.preload(files);
  manager.play('shot', files, {}, fallback);
  assert.equal(requests.length, 1);
  assert.equal(sources.length, 1);
  assert.equal(fallbacks, 2);
});

test('missing and corrupt samples fall back without repeated requests and settings survive reload', async () => {
  const { manager, requests, reload } = setup(url => ({ ok: !url.includes('missing'), arrayBuffer: async () => new ArrayBuffer(0) }));
  await manager.unlock();
  const files = ['heroes/missing.mp3', 'heroes/corrupt.mp3'];
  await manager.preload(files);
  let fallbacks = 0;
  for (let i = 0; i < 10; i++) manager.play('broken', files, {}, () => { fallbacks++; });
  assert.equal(requests.length, 2);
  assert.equal(fallbacks, 10);
  manager.setVolume('voices', .25);
  manager.mute(true);
  assert.equal(reload().settings().voices, .25);
  assert.equal(reload().settings().muted, true);
});

test('raising a persisted zero master volume starts the waiting scene tracks', async () => {
  const { manager, requests, reload } = setup(() => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(4) }));
  manager.setVolume('master', 0);

  const reloaded = reload();
  reloaded.setTrack('music', 'music/waiting.mp3');
  reloaded.setTrack('ambient', 'ambient/waiting.mp3');
  await reloaded.unlock();
  assert.equal(requests.length, 0);

  reloaded.setVolume('master', .1);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual([...reloaded.diagnostics().trackFiles].sort(), ['ambient/waiting.mp3', 'music/waiting.mp3']);
  assert.equal(requests.length, 2);
});

test('reserves warning capacity and stops combat playback while paused', async () => {
  const { manager, sources } = setup(() => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(2) }));
  await manager.unlock();
  const files = ['heroes/marcel-shot.mp3'];
  await manager.preload(files);
  for (let i = 0; i < 100; i++) manager.play('shot', files);
  assert.equal(sources.length, 8);
  manager.play('warning', files, { priority: 2 });
  assert.equal(sources.length, 9);
  manager.pause(true);
  manager.play('warning', files, { priority: 2 });
  assert.equal(sources.length, 9);
  manager.pause(false);
  manager.play('warning', files, { priority: 2 });
  assert.equal(sources.length, 10);
});

test('the most recent music scene wins over delayed downloads and stingers start once', async () => {
  let release;
  const { manager, sources } = setup(url => url.includes('slow')
    ? new Promise(resolve => { release = resolve; })
    : { ok: true, arrayBuffer: async () => new ArrayBuffer(4) });
  await manager.unlock();
  manager.setTrack('music', 'music/slow.mp3');
  manager.setTrack('music', 'music/victory.mp3', false);
  await manager.preload(['music/victory.mp3']);
  assert.equal(sources.length, 1);
  release({ ok: true, arrayBuffer: async () => new ArrayBuffer(4) });
  await manager.preload(['music/slow.mp3']);
  assert.equal(sources.length, 1);
  sources[0].onended();
  await manager.unlock();
  assert.equal(sources.length, 1);
});

test('decode concurrency is bounded under cold-start combat bursts', async () => {
  const { manager, requests } = setup(() => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(4) }));
  await manager.unlock();
  const files = Array.from({ length: 20 }, (_, i) => `combat/clip-${i}.mp3`);
  const ready = manager.preload(files);
  assert.equal(requests.length, 4);
  await ready;
  assert.equal(requests.length, 20);
  assert.equal(manager.diagnostics().loadPeak, 4);
  assert.equal(manager.diagnostics().decodedBytes, 20 * 2400 * 4);
});

test('boss warnings retain a voice when critical effects already fill their budget', async () => {
  const { manager, sources } = setup(() => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(4) }));
  await manager.unlock();
  const files = ['combat/clip.mp3'];
  await manager.preload(files);
  for (let i = 0; i < 50; i++) manager.play('impact', files, { priority: 2 });
  assert.equal(sources.length, 11);
  manager.play('boss-warning', files, { priority: 3 });
  assert.equal(sources.length, 12);
});

// A temporary outage must not poison the cache for the entire game session.
test('temporary audio failures retry only after backoff; permanent failures stay cached', async () => {
  const clock = { now: 1000 };
  let recovered = false;
  const { manager, requests, sources } = setup(url => {
    if (url.includes('missing')) return { ok: false, status: 404 };
    if (url.includes('corrupt')) return { ok: true, arrayBuffer: async () => new ArrayBuffer(0) };
    if (!recovered && url.includes('network')) throw Error('offline');
    if (!recovered && url.includes('unavailable')) return { ok: false, status: 503 };
    return { ok: true, arrayBuffer: async () => new ArrayBuffer(4) };
  }, undefined, false, clock);
  const files = ['combat/network.mp3', 'combat/unavailable.mp3', 'combat/missing.mp3', 'combat/corrupt.mp3'];
  await manager.unlock();
  await manager.preload(files);
  assert.equal(manager.diagnostics().failures, 4);
  recovered = true;
  clock.now += 4999;
  await manager.preload(files);
  assert.equal(requests.length, 4, 'do not hammer failing requests');
  clock.now++;
  await manager.preload(files);
  assert.equal(requests.length, 6, 'only transient failures retry');
  manager.play('recovered-network', [files[0]]);
  manager.play('recovered-http', [files[1]]);
  assert.equal(sources.length, 2);
  clock.now += 60000;
  await manager.preload(files);
  assert.equal(requests.length, 6, 'successful and permanent entries remain cached');
});

test('a scene track recovers after a transient fault without another gesture', async () => {
  let failed = false;
  const { manager, requests, advance } = setup(url => {
    if (url.includes('/battle.mp3') && !failed) {
      failed = true;
      return {ok:false, status:503};
    }
    return {ok:true, arrayBuffer:async () => new ArrayBuffer(4)};
  }, undefined, false, {now:1000});
  await manager.unlock();
  manager.setTrack('music', 'music/watch.mp3');
  await advance(0);
  manager.setTrack('music', 'music/battle.mp3');
  await advance(0);
  await advance(4999);
  assert.equal(requests.length, 2);
  assert.equal(manager.diagnostics().trackFiles[0], 'music/watch.mp3');
  await advance(1);
  assert.equal(requests.length, 3);
  assert.equal(manager.diagnostics().trackFiles[0], 'music/battle.mp3');
});

test('automatic track retries are bounded, respect pause and stop on scene changes', async () => {
  const { manager, requests, advance } = setup(url => ({
    ok: false, status: url.endsWith('missing.mp3') ? 404 : 503
  }), undefined, false, {now:1000});
  await manager.unlock();
  manager.setTrack('ambient', 'ambient/wind.mp3');
  await advance(0);
  manager.pause(true);
  await advance(5000);
  assert.equal(requests.length, 1, 'no downloads during pause');
  manager.pause(false);
  await advance(0);
  assert.equal(requests.length, 2);
  await advance(5000);
  assert.equal(requests.length, 3);
  await advance(30000);
  assert.equal(requests.length, 3, 'a continuous outage gets at most two automatic retries');

  manager.setTrack('ambient', 'ambient/forest.mp3');
  await advance(0);
  manager.setTrack('ambient', 'ambient/missing.mp3');
  await advance(0);
  await advance(30000);
  assert.deepEqual(requests.slice(3), ['assets/audio/ambient/forest.mp3?v=loops-20261204', 'assets/audio/ambient/missing.mp3']);
});

test('only the eight revised loops receive the new asset cache key', async () => {
  const {manager, requests} = setup(() => ({ok:true, arrayBuffer:async () => new ArrayBuffer(4)}));
  const files = ['music/menu', 'music/watch', 'music/battle', 'music/boss',
    'ambient/wind', 'ambient/forest', 'ambient/church', 'ambient/village'];
  await manager.unlock();
  await manager.preload([...files, 'music/victory', 'music/defeat', 'ui/ui-click'].map(file => file + '.mp3'));
  assert.deepEqual(requests.sort(), [...files.map(file => 'assets/audio/' + file + '.mp3?v=loops-20261204'),
    'assets/audio/music/victory.mp3', 'assets/audio/music/defeat.mp3', 'assets/audio/ui/ui-click.mp3'].sort());
});

test('ending a crossfade trims the cache and retains the playing tracks', async () => {
  const {manager, requests} = setup(() => ({ok:true, arrayBuffer:async () => new ArrayBuffer(4)}));
  await manager.unlock();
  const context = manager.context();
  const budget = 24 * 1024 * 1024;
  context.decodeAudioData = async () => ({length:budget / 32, numberOfChannels:2});
  const createSource = context.createBufferSource.bind(context);
  context.createBufferSource = () => {
    const source = createSource();
    const stop = source.stop;
    source.stop = when => { if (when === undefined) stop(); };
    return source;
  };
  for (const [bus, file] of [['ambient','ambient/forest.mp3'], ['music','music/menu.mp3'],
      ['music','music/watch.mp3'], ['music','music/battle.mp3'], ['music','music/boss.mp3']]) {
    manager.setTrack(bus, file);
    await manager.preload([file]);
    assert.ok(manager.diagnostics().trackFiles.includes(file));
  }
  assert.equal(manager.diagnostics().tails, 2);
  assert.equal(manager.diagnostics().decodedBytes, budget, 'the retired tail releases its cached buffer');
  await manager.preload(['music/boss.mp3', 'ambient/forest.mp3']);
  assert.equal(requests.length, 5, 'playing music and ambience are reused');
});

test('a finished effect releases its buffer under cache pressure', async () => {
  const {manager, sources} = setup(() => ({ok:true, arrayBuffer:async () => new ArrayBuffer(4)}));
  await manager.unlock();
  const budget = 24 * 1024 * 1024;
  manager.context().decodeAudioData = async () => ({length:budget / 24, numberOfChannels:2});
  for (const file of ['first', 'second', 'third', 'fourth'].map(name => 'combat/' + name + '.mp3')) {
    await manager.preload([file]);
    assert.ok(manager.play(file, [file]));
  }
  assert.ok(manager.diagnostics().decodedBytes > budget, 'temporarily pinned by active playback');
  sources[0].onended();
  assert.equal(manager.diagnostics().decodedBytes, budget);
  assert.equal(manager.diagnostics().active, 3);
});
