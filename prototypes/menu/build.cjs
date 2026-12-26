/* Build a standalone design review. Nothing is written into the game's dist tree. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const out = process.argv[2];
assert(out, 'Usage: node prototypes/menu/build.cjs path/to/index.html');
const read = file => fs.readFileSync(path.resolve(__dirname, file), 'utf8');
const dist = file => read('../../dist/' + file);
const game = dist('game.js');
function section(start, end) {
  const pos = game.indexOf(start), last = game.indexOf(end, pos + start.length);
  assert(pos >= 0 && last > pos, 'Review prototype adapter against game.js: ' + start);
  return game.slice(pos, last);
}
// Use the real closed-over helpers verbatim until the approved UI can use the controller directly.
const adapter = [
  'const campaign = DenkmalLevels, storage = localStorage, lootModel = DenkmalLoot.create({storage});',
  'const alpha8Preview = false, style2Preview = false, level4Preview = false, level5Preview = false;',
  section('const preferenceKey=', 'audioOn=preferences.sound'),
  section('function campaignState()', 'function menuStatus()'),
  section('function readEndlessRecord(', 'function readPortalRecord('),
  section('function readRestoration(', 'function writePortalRecord('),
  'function simulateVictory(game){',
  section("if(game.mode!=='endless'&&game.mode!=='campaign-pilot'&&game.mode!=='portal')writeRestoration", '\n    }'),
  '}'
].join('\n');

const b64 = (file, type) => 'data:' + type + ';base64,' +
  fs.readFileSync(path.resolve(__dirname, file)).toString('base64');
const images = {};
function asset(key, url) {
  images[key] = b64('../../dist/' + url.split('?')[0], 'image/webp');
}
require('../../dist/canonical-hero-art-v5.js');
for (const [hero, art] of Object.entries(TD2CanonicalHeroArt)) asset(hero, art.portrait);
const gallery = require('../../dist/level-gallery.js');
for (const entry of gallery.levelMeta) asset(entry.id, gallery.imageUrl(entry.image));
for (const [key, file] of Object.entries({
  lion:'menu/portrait-v095/lion', valley:'menu/portrait-v095/ruhr-valley',
  woods:'menu/level-gallery/menu-background', forge:'menu/v095-gen/inventory-bg-portrait',
  field:'menu/v095-gen/menu-bg-landscape', terrain:'menu/v095-gen/worldmap-bg-landscape',
  syburg:'hohensyburg/kaiser-wilhelm-links',
  goethe:'elemental/goethestrasse-memorial-style2',
  kirchende:'kirchende/monument-photo-v2',
  west:'westhofen/westhofen-memorial-style2-v4', heven:'witten-heven/denkmal-anlage-v3',
  tower:'harkortberg/harkortturm-v3', kit:'items/equipment-v2'
})) asset(key, 'assets/' + file + '.webp');
const fonts = ['cinzel', 'inter'].map(name =>
  '/* ' + read('fonts/'+name+'-OFL.txt') + ' */\n@font-face{font-family:' + name +
  ';font-weight:100 900;font-display:swap;src:url(' + b64('fonts/'+name+'.woff2','font/woff2') + ')}'
).join('\n');
const flags = Object.fromEntries([...dist('index.html').matchAll(/<button type="button" lang="(de|en)">\s*(<svg[^]*?<\/svg>)/g)]
  .map(([,lang,svg]) => [lang,svg.replace('<svg ','<svg preserveAspectRatio="none" ')]));
assert(flags.de && flags.en);
const scripts = ['persisted-state','levels','campaign-20-wave-plan','level-gallery','equipment-catalog','loot'];
const bundle = [
  'const images = ' + JSON.stringify(images) + ', flags = ' + JSON.stringify(flags) + ';',
  read('sandbox.js'), ...scripts.map(name => dist(name + '.js')), adapter,
  read('icons.js'), read('atlas.js'), read('menu.js')
].join('\n');
const script = js => '<script>\n' + js.replace(/<\/script/gi,'<\\/script') + '\n</script>';
const html = [
  '<!doctype html><html lang="de"><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
  '<meta name="theme-color" content="#0b1212"><title>DENKMAL TD2 · Menü 2.0</title>',
  '<style>',fonts, read('menu.css'), '</style><body>',
  '<dialog id="languageChoice" aria-labelledby="languageHeading" style="--valley:url('+images.valley+')">',
  '<img width="92" height="92" src="'+images.lion+'" alt=""><h1>DENKMAL <b>TD2</b></h1>',
  '<div class="ornament" aria-hidden="true">◆</div>',
  '<h2 tabindex="-1" autofocus id="languageHeading">Sprache wählen<br><span lang="en">Choose your language</span></h2>',
  '<div class="languages"><button lang="de">'+flags.de+'Deutsch</button><button lang="en">'+flags.en+'English</button></div>',
  '</dialog><div id="optionsMenu" hidden></div><div id="menu"></div>',
  script(dist('i18n.js')), script("(()=>{\n'use strict';\n"+bundle+'\n})();'), '</body></html>'
].join('\n');
fs.mkdirSync(path.dirname(out), {recursive:true});
fs.writeFileSync(out, html);
console.log(out, Buffer.byteLength(html), 'bytes');
