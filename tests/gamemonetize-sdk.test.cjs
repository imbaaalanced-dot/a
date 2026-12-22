/* GameMonetize SDK wrapper: domain gate, pause/mute/resume, ad breaks.
   Run: node tests/gamemonetize-sdk.test.cjs */
'use strict';
const assert = require('node:assert/strict');
const { shouldLoadSdk, createController, GAME_ID, SDK_URL } = require('../dist/gamemonetize-sdk.js');

assert.equal(GAME_ID, 'm3ov2rtju0mc2w7mtvrrypl9pjqigcsx');
assert.equal(SDK_URL, 'https://api.gamemonetize.com/sdk.js');

// SDK only loads on GameMonetize / explicit opt-in, nowhere else.
assert.equal(shouldLoadSdk('gamemonetize.com', ''), true);
assert.equal(shouldLoadSdk('html5.gamemonetize.com', ''), true);
assert.equal(shouldLoadSdk('localhost', ''), false);
assert.equal(shouldLoadSdk('localhost', '?gamemonetize=1'), true);
assert.equal(shouldLoadSdk('imbaaalanced-dot.github.io', ''), false);
assert.equal(shouldLoadSdk('imbaaalanced-dot.itch.io', ''), false);
assert.equal(shouldLoadSdk('www.crazygames.com', ''), false);
assert.equal(shouldLoadSdk('notgamemonetize.com', ''), false);
assert.equal(shouldLoadSdk('gamemonetize.com.evil.example', ''), false);

// Pause/mute on ad start, resume + restore player's mute setting after.
{
  const calls = [];
  let muted = true; // player had sound off before the ad
  const env = {
    DenkmalAudio: {
      settings: () => ({ muted }),
      mute: (v, persist) => { calls.push(['mute', v, persist]); muted = v; },
      pause: v => calls.push(['pause', v]),
      stopSpeech: () => calls.push(['stopSpeech'])
    },
    sdk: { showBanner: () => calls.push(['showBanner']) }
  };
  const c = createController(env);
  c.bind({ pause: () => calls.push(['hookPause']), resume: () => calls.push(['hookResume']) });
  c.onEvent({ name: 'SDK_READY' });
  assert.equal(c.isReady(), true);
  assert.equal(c.showBanner(100000), true);
  assert.equal(c.showBanner(110000), false, 'cooldown blocks second ad');
  c.onEvent({ name: 'SDK_GAME_PAUSE' });
  assert.equal(c.isAdActive(), true);
  assert.equal(muted, true);
  c.onEvent({ name: 'SDK_GAME_PAUSE' }); // duplicate is a no-op
  c.onEvent({ name: 'SDK_GAME_START' });
  assert.equal(c.isAdActive(), false);
  assert.equal(muted, true, 'player mute setting restored, not force-unmuted');
  assert.deepEqual(calls, [
    ['showBanner'],
    ['mute', true, false], ['pause', true], ['stopSpeech'], ['hookPause'],
    ['pause', false], ['mute', true, false], ['hookResume']
  ]);
  assert.equal(c.showBanner(100000 + 60000), true, 'ad allowed after cooldown');
}

// Without SDK object showBanner is a safe no-op.
{
  const c = createController({});
  assert.equal(c.showBanner(0), false);
  c.onEvent({ name: 'SDK_GAME_PAUSE' });
  c.onEvent({ name: 'SDK_GAME_START' });
  c.onEvent(null);
}

console.log('gamemonetize-sdk.test.cjs: ok');
