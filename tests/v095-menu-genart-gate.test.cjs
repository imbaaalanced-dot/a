'use strict';
/* v0.95 menu artwork gate (docs/v095-menu-genart-20261209.md).
 * Until the owner delivers the six generated WebP masters into
 * dist/assets/menu/v095-gen/ the shipped v095 fallback stays active and this
 * gate only locks the fallback contract. Once the files exist, each one is
 * validated: real WebP container, expected pixel dimensions per orientation
 * and the < 2.2 MB download budget. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dist = path.join(__dirname, '..', 'dist');
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const artJs = fs.readFileSync(path.join(dist, 'menu-v095-art.js'), 'utf8');
const artCss = fs.readFileSync(path.join(dist, 'menu-v095-art.css'), 'utf8');

const EXPECTED = [
  ['worldmap-bg-landscape.webp', 1920, 1080],
  ['worldmap-bg-portrait.webp', 1080, 1920],
  ['menu-bg-landscape.webp', 1920, 1080],
  ['menu-bg-portrait.webp', 1080, 1920],
  ['inventory-bg-landscape.webp', 1920, 1080],
  ['inventory-bg-portrait.webp', 1080, 1920],
];
const BUDGET = 2.2 * 1024 * 1024;

// Fallback contract: module probes the v095-gen dir at runtime, CSS keeps the
// shipped fallbacks, and index.html loads module + css with the current cache key.
assert.ok(artJs.includes("['assets', 'menu', 'v095-gen']"), 'art module probes assets/menu/v095-gen');
assert.match(artCss, /var\(--td2-menu-bg,none\)/, 'menu background keeps its fallback');
assert.ok(html.includes('menu-v095-art.css?v=menu-v095-art-20261209'), 'art css cache key current');
assert.ok(html.includes('menu-v095-art.js?v=menu-v095-art-20261209'), 'art js cache key current');

function webpSize(buf) {
  assert.equal(buf.slice(0, 4).toString(), 'RIFF', 'webp container');
  assert.equal(buf.slice(8, 12).toString(), 'WEBP', 'webp signature');
  let off = 12;
  while (off + 8 <= buf.length) {
    const fourcc = buf.slice(off, off + 4).toString();
    const size = buf.readUInt32LE(off + 4);
    const payload = buf.slice(off + 8, off + 8 + size);
    if (fourcc === 'VP8X') {
      const w = 1 + payload[4] + payload[5] * 256 + payload[6] * 65536;
      const h = 1 + payload[7] + payload[8] * 256 + payload[9] * 65536;
      return [w, h];
    }
    if (fourcc === 'VP8 ') {
      assert.equal(payload[3], 0x9d, 'VP8 keyframe start code');
      return [payload.readUInt16LE(6) & 0x3fff, payload.readUInt16LE(8) & 0x3fff];
    }
    if (fourcc === 'VP8L') {
      assert.equal(payload[0], 0x2f, 'VP8L signature');
      const bits = payload.readUInt32LE(1);
      return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
    }
    off += 8 + size + (size % 2);
  }
  throw new Error('no VP8/VP8L/VP8X chunk found');
}

const dir = path.join(dist, 'assets', 'menu', 'v095-gen');
if (!fs.existsSync(dir)) {
  console.log('v0.95 menu genart gate: v095-gen not delivered yet — fallback contract locked, asset checks pending delivery');
} else {
  for (const [file, w, h] of EXPECTED) {
    const p = path.join(dir, file);
    assert.ok(fs.existsSync(p), file + ' delivered');
    const buf = fs.readFileSync(p);
    assert.ok(buf.length > 10000, file + ' is a real payload');
    assert.ok(buf.length <= BUDGET, file + ' within 2.2 MB budget (' + buf.length + ' bytes)');
    assert.deepEqual(webpSize(buf), [w, h], file + ' dimensions ' + w + 'x' + h);
  }
  console.log('v0.95 menu genart gate: all six v095-gen masters validated (container, dimensions, budget)');
}
