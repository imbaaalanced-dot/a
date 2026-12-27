/* GameMonetize SDK wrapper — preroll/queue fix.
   Official flow (gamemonetize.com/sdk): window.SDK_OPTIONS {gameId,onEvent},
   load https://api.gamemonetize.com/sdk.js, sdk.showBanner() for ads,
   SDK_GAME_PAUSE = pause+mute, SDK_GAME_START = resume.
   Fix vs previous wrapper: showBanner() was callable before SDK_READY and
   consumed the 60s cooldown even when the SDK dropped the call, so pause/
   game-over breaks produced no ad and verification never completed.
   Now: (1) one preroll showBanner() fires on SDK_READY, (2) breaks requested
   before SDK_READY are queued and flushed on SDK_READY, (3) cooldown is only
   consumed by an actual sdk.showBanner() call after SDK_READY.
   Outside GameMonetize: inert, no SDK, no ads. */
(function (root) {
  'use strict';
  var GAME_ID = 'm3ov2rtju0mc2w7mtvrrypl9pjqigcsx';
  var SDK_URL = 'https://api.gamemonetize.com/sdk.js';
  var AD_COOLDOWN_MS = 60000;

  function shouldLoadSdk(hostname, search, referrer) {
    if (/(^|\.)gamemonetize\.com$/i.test(hostname || '')) return true;
    try { if (/(^|\.)gamemonetize\.com$/i.test(new URL(referrer).hostname)) return true; } catch (e) {}
    try { return new URLSearchParams(search || '').get('gamemonetize') === '1'; }
    catch (e) { return false; }
  }

  function createController(env) {
    var hooks = null, ready = false, adActive = false;
    var mutedBeforeAd = null, lastAdAt = -Infinity;
    var pending = false, prerollDone = false;

    function audio() { return env && env.DenkmalAudio; }
    function sdkFn() {
      var s = env && env.sdk;
      return (s && typeof s.showBanner === 'function') ? s : null;
    }
    function visible() {
      return !(env && env.document && env.document.hidden);
    }
    function callBanner(now) {
      var s = sdkFn(); if (!s || adActive) return false;
      var at = typeof now === 'number' ? now : Date.now();
      if (at - lastAdAt < AD_COOLDOWN_MS) return false;
      lastAdAt = at; pending = false;
      try { s.showBanner(); return true; }
      catch (e) { lastAdAt = -Infinity; return false; }
    }
    function flush(now) {
      if (!ready || adActive || !visible()) return false;
      if (pending) { prerollDone = true; return callBanner(now); }
      if (!prerollDone) { prerollDone = true; return callBanner(now); }
      return false;
    }
    function onEvent(event) {
      var name = event && event.name;
      try { console.log('[GameMonetize]', name); } catch (e) {}
      if (name === 'SDK_READY') { ready = true; flush(); return; }
      if (name === 'SDK_ERROR') { pending = false; return; }
      if (name === 'SDK_GAME_PAUSE') {
        if (adActive) return; adActive = true; pending = false;
        var a = audio();
        if (a) {
          try { mutedBeforeAd = !!(a.settings && a.settings().muted); } catch (e) { mutedBeforeAd = null; }
          try { if (a.mute) a.mute(true, false); } catch (e) {}
          try { if (a.pause) a.pause(true); } catch (e) {}
          try { if (a.stopSpeech) a.stopSpeech(); } catch (e) {}
        }
        try { if (hooks && hooks.pause) hooks.pause(); } catch (e) {}
        return;
      }
      if (name === 'SDK_GAME_START') {
        if (!adActive) return; adActive = false;
        var b = audio();
        if (b) {
          try { if (b.pause) b.pause(false); } catch (e) {}
          try { if (b.mute && mutedBeforeAd !== null) b.mute(mutedBeforeAd, false); } catch (e) {}
        }
        mutedBeforeAd = null;
        try { if (hooks && hooks.resume) hooks.resume(); } catch (e) {}
      }
    }
    function showBanner(now) {
      if (adActive) return false;
      if (!ready || !sdkFn() || !visible()) { pending = true; return false; }
      return callBanner(now);
    }
    function forceBanner(now) { // fallback if SDK_READY never fires
      if (adActive || !visible() || !sdkFn()) return false;
      if (prerollDone && !pending) return false;
      prerollDone = true; return callBanner(now);
    }
    return {
      onEvent: onEvent, showBanner: showBanner, flush: flush, forceBanner: forceBanner,
      bind: function (n) { hooks = n || null; },
      isReady: function () { return ready; },
      isAdActive: function () { return adActive; },
      isPending: function () { return pending; }
    };
  }

  var api = { shouldLoadSdk: shouldLoadSdk, createController: createController,
    GAME_ID: GAME_ID, SDK_URL: SDK_URL, AD_COOLDOWN_MS: AD_COOLDOWN_MS };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  if (!root || !root.document || root.TD2PixelPunkDemo) return;
  if (root.TD2WesthofenPilot?.preview || !shouldLoadSdk(root.location && root.location.hostname,
                     root.location && root.location.search,
                     root.document && root.document.referrer)) {
    root.TD2GameMonetize = { isActive: function(){return false;},
      showBanner: function(){return false;}, bind: function(){} };
    return;
  }
  var controller = createController(root);
  root.SDK_OPTIONS = { gameId: GAME_ID, onEvent: controller.onEvent };
  if (!root.document.getElementById('gamemonetize-sdk')) {
    var script = root.document.createElement('script');
    script.id = 'gamemonetize-sdk'; script.src = SDK_URL;
    script.onload = function () {
      try { console.log('[GameMonetize] sdk.js loaded, sdk=', typeof root.sdk); } catch (e) {}
      [0, 2000, 5000, 10000].forEach(function (ms) {
        setTimeout(function () { if (!controller.isReady()) controller.forceBanner(); }, ms);
      });
    };
    script.onerror = function () { try { console.warn('[GameMonetize] sdk.js failed to load'); } catch (e) {} };
    var first = root.document.getElementsByTagName('script')[0];
    if (first && first.parentNode) first.parentNode.insertBefore(script, first);
    else (root.document.head || root.document.documentElement).appendChild(script);
  }
  if (root.document.addEventListener) {
    root.document.addEventListener('visibilitychange', function(){ controller.flush(); });
  }
  root.TD2GameMonetize = { isActive: function(){return true;},
    isReady: controller.isReady, showBanner: controller.showBanner,
    bind: controller.bind };
})(typeof window !== 'undefined' ? window : globalThis);
