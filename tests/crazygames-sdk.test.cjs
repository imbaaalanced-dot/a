/* CrazyGames SDK wrapper: fallback + Data Module migration.
   Run: node tests/crazygames-sdk.test.cjs */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { shouldLoadSdk, createStorage, SDK_URL } = require('../dist/crazygames-sdk.js');
const browserSource = fs.readFileSync(__dirname + '/../dist/crazygames-sdk.js', 'utf8');

function memoryStore(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    map,
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(String(k), String(v)),
    removeItem: k => map.delete(k),
    clear: () => map.clear(),
    key: i => [...map.keys()][i] ?? null,
    get length() { return map.size; }
  };
}

// SDK only loads on CrazyGames or with explicit opt-in; localhost stays off by default.
assert.equal(shouldLoadSdk('www.crazygames.com', ''), true);
assert.equal(shouldLoadSdk('games.crazygames.com', ''), true);
assert.equal(shouldLoadSdk('localhost', ''), false);
assert.equal(shouldLoadSdk('localhost', '?crazygames=1'), true);
assert.equal(shouldLoadSdk('imbaaalanced-dot.github.io', ''), false);
assert.equal(shouldLoadSdk('imbaaalanced-dot.itch.io', ''), false);
assert.equal(shouldLoadSdk('example.com', '?crazygames=1'), true);

// Fallback without SDK: plain localStorage behaviour, nothing lost.
{
  const real = memoryStore({ save: 'alt' });
  const { storage } = createStorage(real);
  assert.equal(storage.getItem('save'), 'alt');
  storage.setItem('save', 'neu');
  assert.equal(real.getItem('save'), 'neu');
  storage.removeItem('save');
  assert.equal(storage.getItem('save'), null);
  assert.equal(real.getItem('save'), null);
}

// Migration: local values move into an empty Data Module; existing
// Data Module values win for every local key, including keys not read before
// initialization. Remote-only keys are restored when the Data Module exposes
// the localStorage key/length API. Queued writes win over both.
{
  const real = memoryStore({ fortschritt: 'level3', sprache: 'de', nurLokal: 'x', ungelesen: 'lokal-alt' });
  const data = memoryStore({ sprache: 'en', cloudOnly: 'y', ungelesen: 'remote-neu' });
  const { storage, attachSdkData } = createStorage(real);
  assert.equal(storage.getItem('sprache'), 'de'); // read before SDK ready
  storage.setItem('fortschritt', 'level4'); // written before SDK ready
  attachSdkData(data);
  assert.equal(data.getItem('fortschritt'), 'level4', 'queued write flushed');
  assert.equal(data.getItem('nurLokal'), 'x', 'local value migrated');
  assert.equal(storage.getItem('sprache'), 'en', 'Data Module value wins');
  assert.equal(real.getItem('sprache'), 'en');
  assert.equal(storage.getItem('ungelesen'), 'remote-neu', 'remote wins without an earlier local read');
  assert.equal(real.getItem('ungelesen'), 'remote-neu', 'remote value is mirrored back locally');
  assert.equal(storage.getItem('cloudOnly'), 'y', 'remote-only key is restored');
  assert.equal(real.getItem('cloudOnly'), 'y', 'remote-only key is mirrored locally');
  storage.setItem('neu', '1');
  assert.equal(data.getItem('neu'), '1', 'later writes go to Data Module');
  storage.removeItem('neu');
  assert.equal(data.getItem('neu'), null);
}

function loadBrowser(hostname, search = '') {
  const real = memoryStore({ save: 'alt' });
  const scripts = [];
  const document = {
    readyState: 'loading',
    createElement: tag => { const script = { tagName: tag }; scripts.push(script); return script; },
    head: { appendChild: script => { script.appended = true; } }
  };
  const window = { document, location: { hostname, search }, localStorage: real, addEventListener() {} };
  const context = vm.createContext({ window, URLSearchParams, console });
  vm.runInContext(browserSource, context);
  return { window, real, scripts };
}

(async () => {
  for (const host of ['imbaaalanced-dot.github.io', 'imbaaalanced-dot.itch.io', 'localhost']) {
    const { window, real, scripts } = loadBrowser(host);
    assert.strictEqual(window.localStorage, real, host + ' keeps the original localStorage object');
    assert.equal(scripts.length, 0, host + ' injects no SDK script');
    assert.equal(window.TD2CrazyGames.isActive(), false);
    assert.equal(await window.TD2CrazyGames.ready, false);
    window.TD2CrazyGames.gameplayStart();
    window.TD2CrazyGames.gameplayStop();
  }

  const active = loadBrowser('www.crazygames.com');
  assert.notStrictEqual(active.window.localStorage, active.real, 'active host installs the storage mirror');
  assert.equal(active.scripts.length, 1, 'active host injects exactly one SDK script');
  assert.equal(active.scripts[0].src, SDK_URL);
  assert.equal(active.scripts[0].appended, true);
  assert.equal(typeof active.window.TD2CrazyGames.gameplayStart, 'function');
  console.log('crazygames-sdk.test.cjs: ok');
})().catch(error => { console.error(error); process.exit(1); });
