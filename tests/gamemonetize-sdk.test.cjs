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
assert.equal(shouldLoadSdk('example.com', '', 'https://gamemonetize.com/game'), true, 'referrer gate');
assert.equal(shouldLoadSdk('example.com', '', 'https://evil.example/'), false);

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
  c.onEvent({ name: 'SDK_READY' }); // fires the one preroll showBanner
  assert.equal(c.isReady(), true);
  assert.equal(c.showBanner(Date.now() + 10000), false, 'cooldown after preroll blocks second ad');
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
  assert.equal(c.showBanner(Date.now() + 60000), true, 'ad allowed after cooldown');
}

// Preroll: exactly one showBanner on SDK_READY, none before, no repeat.
{
  let n = 0;
  const c = createController({ sdk: { showBanner: () => n++ } });
  assert.equal(n, 0);
  c.onEvent({ name: 'SDK_READY' });
  assert.equal(n, 1, 'preroll on SDK_READY');
  c.onEvent({ name: 'SDK_READY' });
  assert.equal(n, 1, 'no double preroll');
}

// Break before SDK_READY is queued, flushed on ready, cooldown not consumed early.
{
  let n = 0;
  const c = createController({ sdk: { showBanner: () => n++ } });
  assert.equal(c.showBanner(1000), false, 'queued before ready');
  assert.equal(c.isPending(), true);
  assert.equal(n, 0);
  c.onEvent({ name: 'SDK_READY' });
  assert.equal(n, 1, 'queued break flushed once on ready');
  assert.equal(c.isPending(), false);
  assert.equal(c.showBanner(Date.now() + 61000), true, 'cooldown runs from real call');
  assert.equal(n, 2);
}

// sdk appearing late: queued until flush after ready.
{
  let n = 0;
  const env = {};
  const c = createController(env);
  c.onEvent({ name: 'SDK_READY' });
  assert.equal(c.showBanner(1000), false, 'no sdk yet, queued');
  env.sdk = { showBanner: () => n++ };
  assert.equal(c.flush(), true);
  assert.equal(n, 1);
}

// Without SDK object showBanner is a safe no-op.
{
  const c = createController({});
  assert.equal(c.showBanner(0), false);
  c.onEvent({ name: 'SDK_GAME_PAUSE' });
  c.onEvent({ name: 'SDK_GAME_START' });
  c.onEvent(null);
}

// Fallback: forceBanner without SDK_READY, once only.
{
  let n = 0;
  const c = createController({ sdk: { showBanner: () => n++ } });
  assert.equal(c.forceBanner(1000), true, 'fallback fires without READY');
  assert.equal(c.forceBanner(2000), false, 'fallback only once');
  assert.equal(n, 1);
}
console.log('gamemonetize-sdk.test.cjs: ok');
