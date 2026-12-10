'use strict';
/* v0.96 consolidated asset/CDN regression (ROADMAP v0.96: Grafikoptimierung und
 * Cloudinary). Cross-checks complementing the focused suites (assets,
 * assets-headers, static-404-gate, cdn-asset-map, cache-busting, atlas manifests):
 * no byte-duplicate assets ship, every CDN-mapped key has a local fallback file,
 * the CDN pilot stays opt-in, all local script/style refs carry cache keys, and
 * the lazy-load modules keep their offline fallback contracts. originals/ stays
 * untouched by construction (this test only reads dist/). */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const read = f => fs.readFileSync(path.join(dist, f), 'utf8');

// --- 1) No byte-duplicate files ship in dist/assets --------------------------
const assetsDir = path.join(dist, 'assets');
const seen = new Map();
let assetCount = 0;
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) { walk(p); continue; }
    assetCount++;
    const hash = crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
    assert.ok(!seen.has(hash), 'duplicate asset content: ' + seen.get(hash) + ' == ' + path.relative(dist, p));
    seen.set(hash, path.relative(dist, p));
  }
})(assetsDir);
assert.ok(assetCount > 400, 'asset inventory is substantial (' + assetCount + ' files)');

// --- 2) CDN map: opt-in only, every mapped key has a local fallback ----------
const cdnSrc = read('cdn-asset-map.js');
function loadCdn(search) {
  const box = { console, URLSearchParams, globalThis: {} };
  box.globalThis = box;
  box.location = { search };
  vm.createContext(box);
  vm.runInContext(cdnSrc, box);
  return box.TD2CdnMap;
}
const off = loadCdn('');
assert.equal(off.enabled, false, 'CDN is opt-in: disabled without ?td2Cdn=1');
const on = loadCdn('?td2Cdn=1');
assert.equal(on.enabled, true, 'CDN pilot enables with ?td2Cdn=1');
const keys = [...cdnSrc.matchAll(/'(assets\/[^']+)'\s*:\s*\{/g)].map(m => m[1]);
assert.ok(keys.length > 10, 'CDN map covers a meaningful asset set (' + keys.length + ' keys)');
for (const key of keys) {
  assert.ok(fs.existsSync(path.join(dist, key)), 'local fallback exists for CDN key ' + key);
  const resolved = on.resolve(key);
  assert.ok(resolved && /^https:\/\/res\.cloudinary\.com\//.test(resolved.url), 'CDN url for ' + key);
  assert.match(resolved.url, /v\d+/, 'immutable version in CDN url for ' + key);
  assert.equal(resolved.fallback, key, 'local fallback kept for ' + key);
}
const disabled = off.resolve(keys[0]);
assert.equal(disabled.fallback, null, 'disabled CDN keeps pure local resolution');
assert.equal(disabled.url, keys[0], 'disabled CDN returns the local path unchanged');

// --- 3) All local script/style refs in index.html carry cache keys -----------
const html = read('index.html');
const refs = [...html.matchAll(/(?:src|href)="([a-z0-9._-]+\.(?:js|css))\?v=([^"]+)"/g)];
const bare = [...html.matchAll(/(?:src|href)="([a-z0-9._-]+\.(?:js|css))"/g)].map(m => m[1]);
for (const f of bare) assert.ok(fs.existsSync(path.join(dist, f)), f + ' exists');
assert.ok(refs.length >= 20, 'cache-keyed local refs present (' + refs.length + ')');
for (const [, file, key] of refs) {
  assert.ok(fs.existsSync(path.join(dist, file)), file + ' exists');
  assert.match(key, /^[a-z0-9.-]+$/i, 'cache key format for ' + file);
}

// --- 4) Lazy-load modules keep their offline fallback contracts ---------------
for (const [file, marker] of [
  ['enemy-animations.js', 'return false'],
  ['enemy-art-v5.js', 'return false'],
  ['flight-enemies.js', 'return false'],
  ['boss-fx-v5.js', 'return false'],
]) {
  const src = read(file);
  assert.ok(src.includes(marker), file + ' falls back when art is cold/failed');
}

// --- 5) Asset manifests reference real files ---------------------------------
let manifestAssets = 0;
for (const manifest of ['assets/elemental/manifest.json', 'assets/elemental/flight-manifest.json']) {
  const data = JSON.parse(read(manifest));
  const dir = path.dirname(path.join(dist, manifest));
  const files = [...JSON.stringify(data).matchAll(/"asset"\s*:\s*"([^"]+)"/g)].map(m => m[1]);
  manifestAssets += files.length;
  for (const file of files)
    assert.ok(fs.existsSync(path.join(dir, file)), manifest + ' -> ' + file + ' exists');
}
assert.ok(manifestAssets > 0, 'elemental/flight manifests reference real asset files');
console.log('v0.96 asset/CDN regression: ' + assetCount + ' assets without duplicates, CDN opt-in with ' + keys.length + ' local fallbacks, cache keys, lazy-load fallbacks and manifests passed');
