/* CrazyGames SDK wrapper (SDK v3, docs.crazygames.com/sdk/data/).
   Outside CrazyGames this is inert: saves stay in localStorage exactly as
   before. On CrazyGames the existing save keys are mirrored into the SDK
   Data Module (progress save), migrating local values once when the Data
   Module is still empty for a key. */
(function (root) {
  'use strict';

  var SDK_URL = 'https://sdk.crazygames.com/crazygames-sdk-v3.js';

  function shouldLoadSdk(hostname, search) {
    if (/(^|\.)crazygames\.com$/i.test(hostname || '')) return true;
    // Not on localhost: local/CI runs must stay offline and deterministic.
    // Use ?crazygames=1 to test the SDK locally.
    try { return new URLSearchParams(search || '').get('crazygames') === '1'; }
    catch (e) { return false; }
  }

  function createStorage(real) {
    var cache = new Map();
    var dirty = new Set();
    var sdkData = null;

    function readReal(key) {
      try { return real ? real.getItem(key) : null; } catch (e) { return null; }
    }
    var storage = {
      getItem: function (key) {
        key = String(key);
        if (cache.has(key)) return cache.get(key);
        var value = readReal(key);
        cache.set(key, value);
        return value;
      },
      setItem: function (key, value) {
        key = String(key); value = String(value);
        cache.set(key, value);
        try { if (real) real.setItem(key, value); } catch (e) {}
        if (sdkData) { try { sdkData.setItem(key, value); } catch (e) {} }
        else dirty.add(key);
      },
      removeItem: function (key) {
        key = String(key);
        cache.set(key, null);
        try { if (real) real.removeItem(key); } catch (e) {}
        if (sdkData) { try { sdkData.removeItem(key); } catch (e) {} }
        else dirty.add(key);
      },
      clear: function () {
        cache.clear(); dirty.clear();
        try { if (real) real.clear(); } catch (e) {}
        if (sdkData) { try { sdkData.clear(); } catch (e) {} }
      },
      key: function (index) {
        try { return real ? real.key(index) : null; } catch (e) { return null; }
      },
      get length() {
        try { return real ? real.length : 0; } catch (e) { return 0; }
      }
    };

    // Called once the SDK is initialized. Migrates existing local values
    // into the Data Module where it is empty, lets stored Data Module
    // values win for keys the game already read, then flushes writes that
    // happened before the SDK was ready.
    function attachSdkData(data) {
      sdkData = data;
      var keys = [];
      try {
        for (var i = 0; i < (real ? real.length : 0); i++) {
          var k = real.key(i);
          if (k) keys.push(k);
        }
      } catch (e) {}
      cache.forEach(function (_, k) { if (keys.indexOf(k) === -1) keys.push(k); });
      keys.forEach(function (k) {
        var remote = null;
        try { remote = data.getItem(k); } catch (e) {}
        if (dirty.has(k)) return; // flushed below, newest write wins
        if (remote === null || remote === undefined) {
          var local = readReal(k);
          if (local !== null && local !== undefined) {
            try { data.setItem(k, local); } catch (e) {}
          }
        } else if (cache.has(k)) {
          cache.set(k, remote);
          try { if (real) real.setItem(k, remote); } catch (e) {}
        }
      });
      dirty.forEach(function (k) {
        var value = cache.get(k);
        try {
          if (value === null || value === undefined) data.removeItem(k);
          else data.setItem(k, value);
        } catch (e) {}
      });
      dirty.clear();
    }

    return { storage: storage, attachSdkData: attachSdkData };
  }

  var api = { shouldLoadSdk: shouldLoadSdk, createStorage: createStorage, SDK_URL: SDK_URL };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  if (!root || !root.document) return;
  if (root.TD2PixelPunkDemo) return; // demo keeps its isolated memory storage

  var real = null;
  try { real = root.localStorage; } catch (e) {}
  var wrapped = createStorage(real);
  try {
    Object.defineProperty(root, 'localStorage', { configurable: true, value: wrapped.storage });
  } catch (e) { return; }

  var sdk = null;
  var playing = false;
  var pendingGameplay = null;
  function callGame(name) {
    try { if (sdk && sdk.game && sdk.game[name]) sdk.game[name](); } catch (e) {}
  }
  function gameplay(start) {
    if (playing === start) return;
    playing = start;
    if (sdk) callGame(start ? 'gameplayStart' : 'gameplayStop');
    else pendingGameplay = start;
  }

  var ready = Promise.resolve(false);
  if (shouldLoadSdk(root.location && root.location.hostname, root.location && root.location.search)) {
    ready = new Promise(function (resolve) {
      var script = root.document.createElement('script');
      script.src = SDK_URL;
      script.onload = function () {
        var candidate = root.CrazyGames && root.CrazyGames.SDK;
        if (!candidate || !candidate.init) return resolve(false);
        Promise.resolve()
          .then(function () { return candidate.init(); })
          .then(function () {
            if (candidate.environment === 'disabled') return resolve(false);
            sdk = candidate;
            callGame('loadingStart');
            try { wrapped.attachSdkData(sdk.data); } catch (e) {}
            if (pendingGameplay !== null) {
              callGame(pendingGameplay ? 'gameplayStart' : 'gameplayStop');
              pendingGameplay = null;
            }
            var stopLoading = function () { callGame('loadingStop'); };
            if (root.document.readyState === 'complete') stopLoading();
            else root.addEventListener('load', stopLoading, { once: true });
            resolve(true);
          })
          .catch(function () { resolve(false); });
      };
      script.onerror = function () { resolve(false); };
      (root.document.head || root.document.documentElement).appendChild(script);
    });
  }

  root.TD2CrazyGames = {
    ready: ready,
    isActive: function () { return !!sdk; },
    gameplayStart: function () { gameplay(true); },
    gameplayStop: function () { gameplay(false); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
