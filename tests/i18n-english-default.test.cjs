const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
const source = fs.readFileSync(path.join(root, 'dist/i18n.js'), 'utf8');

// English is the document default and i18n loads before the game modules.
assert.match(html, /<html lang="en">/);
assert.match(html, /i18n\.js\?v=/);
assert.ok(html.indexOf('i18n.js') < html.indexOf('canonical-hero-art-v5.js'),
  'i18n.js loads before game modules');

function load(stored) {
  const store = new Map(stored ? [['td2-language', stored]] : []);
  const sandbox = {
    console,
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    location: { reload() {} },
    document: {
      readyState: 'loading',
      documentElement: {},
      title: 'Denkmal TD2 · Bewahre die Erinnerung',
      addEventListener() {},
      querySelector() { return null; },
      getElementById() { return null; },
      createElement() { return { style: {}, setAttribute() {}, addEventListener() {} }; },
      body: null,
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox);
  return sandbox;
}

// Default (nothing stored): English, main UI strings translated.
const en = load(null);
assert.equal(en.TD2_LANGUAGE, 'en');
assert.equal(en.document.documentElement.lang, 'en');
assert.equal(en.TD2_TRANSLATE('KAMPAGNE'), 'CAMPAIGN');
assert.equal(en.TD2_TRANSLATE('WELLE STARTEN'), 'START WAVE');
assert.equal(en.TD2_TRANSLATE('SO SPIELST DU'), 'HOW TO PLAY');
assert.equal(en.TD2_TRANSLATE('Optionen'), 'Options');
assert.equal(en.TD2_TRANSLATE('0 / 4 TÜRME'), '0 / 4 TOWERS');
assert.equal(en.TD2_TRANSLATE('NÄCHSTE WELLE · 5 Geist'), 'NEXT WAVE · 5 Wraith');
assert.equal(en.TD2_TRANSLATE('Denkmal TD2'), 'Denkmal TD2');
// Loader status texts (preloader.js) must not stay German in English mode;
// the cold-start browser check waits for "Map" in #td2LoadStatus.
assert.equal(en.TD2_TRANSLATE('Karte wird vorbereitet …'), 'Preparing map …');
assert.equal(en.TD2_TRANSLATE('Startgrafiken werden geladen …'), 'Loading artwork …');
assert.equal(en.TD2_TRANSLATE('Startgrafiken geladen'), 'Artwork loaded');
assert.equal(en.document.title, 'Denkmal TD2 · Preserve the Memory');

// Stored German choice: German stays, no translation layer active.
const de = load('de');
assert.equal(de.TD2_LANGUAGE, 'de');
assert.equal(de.document.documentElement.lang, 'de');
assert.equal(de.TD2_TRANSLATE, undefined);

// Stored English choice stays English.
assert.equal(load('en').TD2_LANGUAGE, 'en');


assert.equal(en.TD2_TRANSLATE('BOSSWELLE 4/4 · DIE LETZTE WACHT AM TURM'), 'BOSS WAVE 4/4 · THE LAST WATCH AT THE TOWER');
assert.equal(en.TD2_TRANSLATE('Nach Hohensyburg'), 'After Hohensyburg');
assert.equal(en.TD2_TRANSLATE('NÄCHSTE WELLE · 5× GEIST · 2× LÄUFER'), 'NEXT WAVE · 5× WRAITH · 2× RUNNER');
assert.equal(en.TD2_TRANSLATE('NICHT GENUG ESSENZ'), 'NOT ENOUGH ESSENCE');
assert.equal(en.TD2_TRANSLATE('Runenhandschuhe'), 'Rune Gloves');
assert.equal(en.TD2_TRANSLATE('Wellen & Spieltempo'), 'Waves & game speed');
assert.equal(en.TD2_TRANSLATE('Nachhall'), 'Echo');
assert.match(html, /<dialog id="languageChoice"/);
for (const lang of ['en', 'de']) {
  assert.ok(html.includes('<button type="button" lang="' + lang + '">'));
}
console.log('i18n-english-default: ok');
