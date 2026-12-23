/* Playgama Bridge wrapper: host gate, storage mirror, interstitial pause/mute.
   Run: node tests/playgama-sdk.test.cjs */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { shouldLoadSdk, createStorage, createController, SDK_URL } = require('../dist/playgama-sdk.js');

assert.equal(SDK_URL, 'https://bridge.playgama.com/v2/stable/playgama-bridge.js');
assert.equal(shouldLoadSdk('playgama.com', ''), true);
assert.equal(shouldLoadSdk('sandbox.playgama.com', ''), true);
assert.equal(shouldLoadSdk('games.example-portal.com', ''), true, 'partner host');
assert.equal(shouldLoadSdk('localhost', ''), false);
assert.equal(shouldLoadSdk('localhost', '?playgama=1'), true);
assert.equal(shouldLoadSdk('playgama.com', '?playgama=0'), false);
assert.equal(shouldLoadSdk('imbaaalanced-dot.github.io', ''), false);
assert.equal(shouldLoadSdk('imbaaalanced-dot.itch.io', ''), false);
assert.equal(shouldLoadSdk('www.crazygames.com', ''), false);
assert.equal(shouldLoadSdk('html5.gamemonetize.com', ''), false);

// Config next to index.html, placements used by game.js.
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'dist', 'playgama-bridge-config.json'), 'utf8'));
assert.equal(cfg.advertisement.minimumDelayBetweenInterstitial, 60);
assert.deepEqual(cfg.advertisement.interstitial.placements.map(p => p.id),
  ['level_completed', 'game_over', 'pause']);
const game = fs.readFileSync(path.join(__dirname, '..', 'dist', 'game.js'), 'utf8');
assert.match(game, /TD2Playgama\?\.showInterstitial\('level_completed'\)/);
assert.match(game, /TD2Playgama\?\.showInterstitial\('game_over'\)/);

// Storage mirror: local write before attach flushes, remote wins on attach.
(async () => {
  const realMap = new Map([['a', 'local-a'], ['unread', 'local-old']]);
  const real = { getItem: k => realMap.get(k) ?? null, setItem: (k, v) => realMap.set(k, v),
    removeItem: k => realMap.delete(k), clear: () => realMap.clear(),
    key: i => [...realMap.keys()][i] ?? null, get length() { return realMap.size; } };
  const w = createStorage(real);
  assert.equal(w.storage.getItem('a'), 'local-a');
  w.storage.setItem('b', 'new-b');
  const remote = new Map([['a', 'remote-a'], ['unread', 'remote-new']]);
  await w.attach({ get: async keys => keys.map(k => remote.get(k) ?? null),
    set: async (keys, vals) => keys.forEach((k, i) => remote.set(k, vals[i])),
    delete: async keys => keys.forEach(k => remote.delete(k)) });
  assert.equal(w.storage.getItem('a'), 'remote-a', 'remote save wins');
  assert.equal(w.storage.getItem('unread'), 'remote-new', 'remote wins without an earlier local read');
  assert.equal(realMap.get('unread'), 'remote-new', 'remote value is mirrored back to local storage');
  assert.equal(remote.get('b'), 'new-b', 'pre-attach write flushed');
  w.storage.setItem('c', '3');
  assert.equal(remote.get('c'), '3');
  w.storage.removeItem('c');
  assert.equal(remote.has('c'), false);

  // Interstitial: mute+pause on open, restore player mute on close.
  const calls = []; let muted = false;
  const env = { DenkmalAudio: { settings: () => ({ muted }),
      mute: v => { calls.push(['mute', v]); muted = v; }, pause: v => calls.push(['pause', v]) },
    localStorage: { getItem: () => null, setItem: (k, v) => calls.push(['lang', v]) } };
  const c = createController(env);
  c.bind({ pause: () => calls.push(['hookPause']), resume: () => calls.push(['hookResume']) });
  assert.equal(c.showInterstitial('pause'), false, 'inert before attach');
  const handlers = {};
  c.attach({ EVENT_NAME: { INTERSTITIAL_STATE_CHANGED: 'i', AUDIO_STATE_CHANGED: 'a', PAUSE_STATE_CHANGED: 'p' },
    advertisement: { isInterstitialSupported: true,
      on: (e, fn) => handlers[e] = fn,
      showInterstitial: p => calls.push(['ad', p]) },
    platform: { language: 'de', isAudioEnabled: true,
      on: (e, fn) => handlers[e] = fn,
      sendMessage: m => calls.push(['msg', m]) } });
  assert.equal(c.isActive(), true);
  assert.equal(c.showInterstitial('level_completed'), true);
  handlers.i('opened');
  assert.equal(c.showInterstitial('pause'), false, 'no stacked ad');
  handlers.i('closed');
  assert.equal(muted, false, 'mute restored');
  assert.equal(c.sendMessage('game_ready'), true);
  assert.deepEqual(calls, [['lang', 'de'], ['ad', 'level_completed'],
    ['mute', true], ['pause', true], ['hookPause'],
    ['pause', false], ['mute', false], ['hookResume'], ['msg', 'game_ready']]);
  console.log('playgama-sdk.test.cjs: ok');
})().catch(e => { console.error(e); process.exit(1); });
