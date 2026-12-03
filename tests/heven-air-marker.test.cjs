'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const box = {};
new Function('globalThis', fs.readFileSync('dist/witten-heven-art.js', 'utf8'))(box);
const points = [];
const ctx = {
  save() {}, restore() {}, setLineDash() {}, beginPath() {}, stroke() {}, fillText() {},
  moveTo(x, y) { points.push({x, y}); },
  lineTo(x, y) { points.push({x, y}); }
};
const center = {x: 1536, y: 1536};
const level = {airGate: {x: center.x, y: center.y - 1020}};
box.DenkmalWittenHevenArt.drawAirLane(ctx, level, true);
assert.deepEqual(points[0], level.airGate);
assert.ok(points[1].y <= center.y - 650, 'air marker must stop above the memorial silhouette');
assert.ok(points[1].y > points[0].y, 'air approach remains visible');
console.log('Heven air marker clears the memorial silhouette');
