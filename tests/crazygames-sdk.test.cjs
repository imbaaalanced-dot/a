/* CrazyGames SDK wrapper: fallback + Data Module migration.
   Run: node tests/crazygames-sdk.test.cjs */
'use strict';
const assert = require('node:assert/strict');
const { shouldLoadSdk, createStorage } = require('../dist/crazygames-sdk.js');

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

// SDK only loads on CrazyGames / localhost / explicit opt-in.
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
// Data Module values win for already-read keys; writes made before the
// SDK was ready are flushed and win over both.
{
  const real = memoryStore({ fortschritt: 'level3', sprache: 'de', nurLokal: 'x' });
  const data = memoryStore({ sprache: 'en', cloudOnly: 'y' });
  const { storage, attachSdkData } = createStorage(real);
  assert.equal(storage.getItem('sprache'), 'de'); // read before SDK ready
  storage.setItem('fortschritt', 'level4'); // written before SDK ready
  attachSdkData(data);
  assert.equal(data.getItem('fortschritt'), 'level4', 'queued write flushed');
  assert.equal(data.getItem('nurLokal'), 'x', 'local value migrated');
  assert.equal(storage.getItem('sprache'), 'en', 'Data Module value wins');
  assert.equal(real.getItem('sprache'), 'en');
  storage.setItem('neu', '1');
  assert.equal(data.getItem('neu'), '1', 'later writes go to Data Module');
  storage.removeItem('neu');
  assert.equal(data.getItem('neu'), null);
}

console.log('crazygames-sdk.test.cjs: ok');
