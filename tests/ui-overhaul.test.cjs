'use strict';
/* General UI overhaul: fonts, framed bars and shipped material textures stay wired. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dist = path.join(__dirname, '..', 'dist');
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(dist, 'ui-overhaul.css'), 'utf8');
const journey = fs.readFileSync(path.join(dist, 'journey.css'), 'utf8');

assert.match(html, /ui-overhaul\.css\?v=ui-overhaul-2/, 'overhaul stylesheet is cache-busted');
assert.match(html, /journey\.css\?v=ui-overhaul-1/, 'journey menu stylesheet is cache-busted');
assert.ok(html.indexOf('ui-overhaul.css') > html.indexOf('v105-ui.css'), 'overhaul loads after the v1.05 UI layer');
assert.ok(html.indexOf('ui-overhaul.css') > html.indexOf('westhofen-pilot.css'), 'overhaul is the last active stylesheet');

for (const needle of [
  'font-family:Inter,system-ui,sans-serif',
  'font-family:Cinzel,Georgia,serif',
  'assets/menu/portrait-v095/slate.webp',
  'assets/menu/portrait-v095/green-leather.webp',
  'assets/style2-pilot-v1/ui/hud_bar.webp',
  '.compact-hud-bars>span{height:8px',
  '.left-hud .soul-meter{display:block!important',
  '.meter{height:12px',
  'top:calc(var(--td2-safe-top) + 176px)!important',
  '#td2LoadBar',
  '#languageChoice .languages button',
  '.pause-screen',
]) assert.ok(css.includes(needle), 'overhaul contract: ' + needle);

assert.match(journey, /portrait-v095\/slate\.webp/, 'journey menu uses the slate texture');
assert.match(journey, /portrait-v095\/green-leather\.webp/, 'journey primary action uses leather');
assert.match(journey, /\.meter \{height:8px/, 'chapter bars are thicker');
assert.match(journey, /font-family:Cinzel,Georgia,serif/, 'journey titles stay on Cinzel');

for (const file of [
  'assets/menu/portrait-v095/slate.webp',
  'assets/menu/portrait-v095/green-leather.webp',
  'assets/style2-pilot-v1/ui/hud_bar.webp',
  'assets/style2-pilot-v1/ui/panel.webp',
  'assets/menu/fonts/cinzel.woff2',
  'assets/menu/fonts/inter.woff2',
]) assert.ok(fs.existsSync(path.join(dist, file)), file + ' exists');

console.log('UI overhaul: fonts, bars, textures and cache keys verified.');
