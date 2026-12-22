/* GameMonetize SDK wrapper (gamemonetize.com/sdk).
   Outside GameMonetize this is inert: no SDK script, no SDK_OPTIONS, no ads,
   gameplay/audio/saves exactly as before. On GameMonetize it registers
   window.SDK_OPTIONS with our gameId, loads https://api.gamemonetize.com/sdk.js,
   pauses + mutes on SDK_GAME_PAUSE and resumes + restores audio on
   SDK_GAME_START. Ads are requested via sdk.showBanner() at natural breaks
   (pause, level end, game over), frequency-capped. */
(function (root) {
  'use strict';

  var GAME_ID = 'm3ov2rtju0mc2w7mtvrrypl9pjqigcsx';
  var SDK_URL = 'https://api.gamemonetize.com/sdk.js';
  var AD_COOLDOWN_MS = 60000;

  function shouldLoadSdk(hostname, search) {
    if (/(^|\.)gamemonetize\.com$/i.test(hostname || '')) return true;
    // Not on localhost/GitHub Pages/itch.io: those stay offline and ad-free.
    // Use ?gamemonetize=1 to test the SDK locally.
    try { return new URLSearchParams(search || '').get('gamemonetize') === '1'; }
    catch (e) { return false; }
  }

  function createController(env) {
    var hooks = null;
    var ready = false;
    var adActive = false;
    var mutedBeforeAd = null;
    var lastAdAt = -Infinity;

    function audio() { return env && env.DenkmalAudio; }

    function onEvent(event) {
      var name = event && event.name;
      if (name === 'SDK_READY') { ready = true; return; }
      if (name === 'SDK_GAME_PAUSE') {
        if (adActive) return;
        adActive = true;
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
        if (!adActive) return;
        adActive = false;
        var b = audio();
        if (b) {
          try { if (b.pause) b.pause(false); } catch (e) {}
          // Restore the player's own mute setting, never force-unmute.
          try { if (b.mute && mutedBeforeAd !== null) b.mute(mutedBeforeAd, false); } catch (e) {}
        }
        mutedBeforeAd = null;
        try { if (hooks && hooks.resume) hooks.resume(); } catch (e) {}
      }
    }

    function showBanner(now) {
      var sdk = env && env.sdk;
      if (!sdk || typeof sdk.showBanner !== 'function') return false;
      var at = typeof now === 'number' ? now : Date.now();
      if (adActive || at - lastAdAt < AD_COOLDOWN_MS) return false;
      lastAdAt = at;
      try { sdk.showBanner(); return true; } catch (e) { return false; }
    }

    return {
      onEvent: onEvent,
      showBanner: showBanner,
      bind: function (next) { hooks = next || null; },
      isReady: function () { return ready; },
      isAdActive: function () { return adActive; }
    };
  }

  var api = {
    shouldLoadSdk: shouldLoadSdk,
    createController: createController,
    GAME_ID: GAME_ID,
    SDK_URL: SDK_URL,
    AD_COOLDOWN_MS: AD_COOLDOWN_MS
  };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  if (!root || !root.document) return;
  if (root.TD2PixelPunkDemo) return; // demo stays ad-free
  if (!shouldLoadSdk(root.location && root.location.hostname, root.location && root.location.search)) {
    root.TD2GameMonetize = {
      isActive: function () { return false; },
      showBanner: function () { return false; },
      bind: function () {}
    };
    return;
  }

  var controller = createController(root);
  root.SDK_OPTIONS = { gameId: GAME_ID, onEvent: controller.onEvent };
  if (!root.document.getElementById('gamemonetize-sdk')) {
    var script = root.document.createElement('script');
    script.id = 'gamemonetize-sdk';
    script.src = SDK_URL;
    var first = root.document.getElementsByTagName('script')[0];
    if (first && first.parentNode) first.parentNode.insertBefore(script, first);
    else (root.document.head || root.document.documentElement).appendChild(script);
  }

  root.TD2GameMonetize = {
    isActive: function () { return true; },
    isReady: controller.isReady,
    showBanner: controller.showBanner,
    bind: controller.bind
  };
})(typeof window !== 'undefined' ? window : globalThis);
