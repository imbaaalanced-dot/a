/* Playgama Bridge SDK wrapper (Bridge v2, wiki.playgama.com/playgama/bridge-sdk).
   Active on Playgama and its partner/sandbox hosts (unknown portal hosts),
   inert on GitHub Pages, itch.io, CrazyGames, GameMonetize and localhost so
   those builds stay unchanged and ad-free. Use ?playgama=1 to test locally,
   ?playgama=0 to force off. Saves mirror into bridge.storage, interstitials
   only at natural pauses (pause screen, level complete, game over). */
(function (root) {
  'use strict';
  var SDK_URL = 'https://bridge.playgama.com/v2/stable/playgama-bridge.js';
  var INERT = /(^|\.)(github\.io|itch\.io|itch\.zone|crazygames\.com|gamemonetize\.com)$/i;

  function shouldLoadSdk(hostname, search) {
    var host = String(hostname || '').toLowerCase();
    try {
      var q = new URLSearchParams(search || '').get('playgama');
      if (q === '1') return true;
      if (q === '0') return false;
    } catch (e) {}
    if (!host || host === 'localhost' || host === '127.0.0.1') return false;
    if (INERT.test(host)) return false;
    return true; // playgama.com + partner/sandbox hosts
  }

  function createStorage(real) {
    var cache = new Map(), dirty = new Set(), bridgeStorage = null;
    function readReal(k) { try { return real ? real.getItem(k) : null; } catch (e) { return null; } }
    function push(k) {
      if (!bridgeStorage) { dirty.add(k); return; }
      var v = cache.get(k);
      try {
        if (v === null || v === undefined) {
          if (bridgeStorage.delete) bridgeStorage.delete([k]);
          else bridgeStorage.set([k], [null]);
        } else bridgeStorage.set([k], [v]);
      } catch (e) {}
    }
    var storage = {
      getItem: function (k) { k = String(k); if (cache.has(k)) return cache.get(k); var v = readReal(k); cache.set(k, v); return v; },
      setItem: function (k, v) { k = String(k); v = String(v); cache.set(k, v); try { if (real) real.setItem(k, v); } catch (e) {} push(k); },
      removeItem: function (k) { k = String(k); cache.set(k, null); try { if (real) real.removeItem(k); } catch (e) {} push(k); },
      clear: function () { cache.clear(); try { if (real) real.clear(); } catch (e) {} },
      key: function (i) { try { return real ? real.key(i) : null; } catch (e) { return null; } },
      get length() { try { return real ? real.length : 0; } catch (e) { return 0; } }
    };
    function attach(bs) {
      bridgeStorage = bs;
      var keys = [];
      try { for (var i = 0; i < (real ? real.length : 0); i++) { var k = real.key(i); if (k) keys.push(k); } } catch (e) {}
      cache.forEach(function (_, k) { if (keys.indexOf(k) === -1) keys.push(k); });
      var done = function () { dirty.forEach(push); dirty.clear(); };
      if (!keys.length || !bs.get) { done(); return Promise.resolve(); }
      return Promise.resolve(bs.get(keys)).then(function (data) {
        keys.forEach(function (k, i) {
          if (dirty.has(k)) return;
          var remote = data && data[i];
          if (remote === null || remote === undefined) {
            var local = readReal(k);
            if (local !== null && local !== undefined) { try { bs.set([k], [local]); } catch (e) {} }
          } else {
            cache.set(k, String(remote));
            try { if (real) real.setItem(k, String(remote)); } catch (e) {}
          }
        });
        done();
      }).catch(done);
    }
    return { storage: storage, attach: attach };
  }

  function createController(env) {
    var bridge = null, hooks = null, adOpen = false, mutedBefore = null;
    function audio() { return env && env.DenkmalAudio; }
    function setMuted(m) { var a = audio(); if (a && a.mute) { try { a.mute(m, false); } catch (e) {} } }
    function onAdState(state) {
      if (state === 'opened' && !adOpen) {
        adOpen = true;
        var a = audio();
        try { mutedBefore = a && a.settings ? !!a.settings().muted : null; } catch (e) { mutedBefore = null; }
        setMuted(true);
        if (a && a.pause) { try { a.pause(true); } catch (e) {} }
        if (hooks && hooks.pause) hooks.pause();
      } else if ((state === 'closed' || state === 'failed') && adOpen) {
        adOpen = false;
        var b = audio();
        if (b && b.pause) { try { b.pause(false); } catch (e) {} }
        if (mutedBefore !== null) setMuted(mutedBefore);
        mutedBefore = null;
        if (hooks && hooks.resume) hooks.resume();
      }
    }
    function showInterstitial(placement) {
      if (!bridge || !bridge.advertisement || adOpen) return false;
      if (bridge.advertisement.isInterstitialSupported === false) return false;
      try { bridge.advertisement.showInterstitial(placement || 'level_completed'); return true; }
      catch (e) { return false; }
    }
    function sendMessage(msg, params) {
      if (!bridge || !bridge.platform || !bridge.platform.sendMessage) return false;
      try { bridge.platform.sendMessage(msg, params); return true; } catch (e) { return false; }
    }
    function attach(b) {
      bridge = b;
      try {
        if (b.advertisement && b.advertisement.on && b.EVENT_NAME)
          b.advertisement.on(b.EVENT_NAME.INTERSTITIAL_STATE_CHANGED, onAdState);
        if (b.platform && b.platform.on && b.EVENT_NAME) {
          b.platform.on(b.EVENT_NAME.AUDIO_STATE_CHANGED, function (enabled) { setMuted(!enabled); });
          b.platform.on(b.EVENT_NAME.PAUSE_STATE_CHANGED, function (paused) {
            if (paused && hooks && hooks.pause) hooks.pause();
            if (!paused && hooks && hooks.resume) hooks.resume();
          });
        }
        if (b.platform && b.platform.isAudioEnabled === false) setMuted(true);
        var lang = b.platform && b.platform.language;
        if ((lang === 'de' || lang === 'en') && env && env.localStorage &&
            !env.localStorage.getItem('td2-language'))
          env.localStorage.setItem('td2-language', lang);
      } catch (e) {}
    }
    return { attach: attach, showInterstitial: showInterstitial, sendMessage: sendMessage,
      onAdState: onAdState, bind: function (h) { hooks = h || null; },
      isActive: function () { return !!bridge; }, isAdOpen: function () { return adOpen; } };
  }

  var api = { shouldLoadSdk: shouldLoadSdk, createStorage: createStorage,
    createController: createController, SDK_URL: SDK_URL };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  if (!root || !root.document || root.TD2PixelPunkDemo) return;
  if (root.TD2WesthofenPilot?.preview || !shouldLoadSdk(root.location && root.location.hostname,
                     root.location && root.location.search)) {
    root.TD2Playgama = { isActive: function () { return false; },
      showInterstitial: function () { return false; },
      sendMessage: function () { return false; }, bind: function () {} };
    return;
  }
  var real = null;
  try { real = root.localStorage; } catch (e) {}
  var wrapped = createStorage(real);
  try { Object.defineProperty(root, 'localStorage', { configurable: true, value: wrapped.storage }); }
  catch (e) {}
  var controller = createController(root);
  root.TD2Playgama = controller;
  var script = root.document.createElement('script');
  script.src = SDK_URL;
  script.onload = function () {
    var b = root.bridge;
    if (!b || !b.initialize) return;
    Promise.resolve(b.initialize()).then(function () {
      controller.attach(b);
      if (b.storage) return wrapped.attach(b.storage);
    }).then(function () {
      try { if (b.setGameLoadingProgress) b.setGameLoadingProgress(100); } catch (e) {}
      controller.sendMessage('game_ready');
    }).catch(function () {});
  };
  (root.document.head || root.document.documentElement).appendChild(script);
})(typeof window !== 'undefined' ? window : globalThis);
