'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { createPreview } = require('../tools/build-minified-preview.cjs');

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'td2-preview-fixture-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const files = {
    'index.html': '<link rel="stylesheet" href="menu.css?v=1"><script src="game.js?v=2"></script>',
    'menu.css': 'body { color: red; }\n',
    'game.js': 'globalThis.score = 1 + 2;\n',
    'assets/pixel.bin': Buffer.from([0, 255, 17]),
    'ansturm/game.js': '/* untouched */\n',
  };
  for (const [name, data] of Object.entries(files)) {
    const file = path.join(dir, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, data);
  }
  return { dir, files };
}

test('creates a separate preview, preserves HTML paths and assets, leaves source unchanged', async t => {
  const { dir, files } = fixture(t);
  const result = await createPreview(dir, (source, kind) => kind === 'js' ? 'globalThis.score=1+2;' : 'body{color:red}');
  t.after(() => fs.rmSync(result.output, { recursive: true, force: true }));
  assert.notEqual(result.output, dir);
  assert.equal(result.files, 2);
  assert.equal(fs.readFileSync(path.join(result.output, 'index.html'), 'utf8'), files['index.html']);
  assert.equal(fs.readFileSync(path.join(result.output, 'game.js'), 'utf8'), 'globalThis.score=1+2;');
  assert.equal(fs.readFileSync(path.join(result.output, 'menu.css'), 'utf8'), 'body{color:red}');
  for (const name of ['assets/pixel.bin', 'ansturm/game.js']) {
    assert.deepEqual(fs.readFileSync(path.join(result.output, name)), Buffer.from(files[name]));
  }
  for (const [name, value] of Object.entries(files)) assert.deepEqual(fs.readFileSync(path.join(dir, name)), Buffer.from(value));
  assert.ok(result.after.raw < result.before.raw);
});

test('missing or unsafe startup paths fail before transformation', async t => {
  const { dir } = fixture(t);
  for (const ref of ['missing.js', '../outside.js', 'https://other.invalid/game.js']) {
    fs.writeFileSync(path.join(dir, 'index.html'), '<script src="' + ref + '"></script>' );
    await assert.rejects(createPreview(dir, () => { throw Error('unexpected transformation'); }), /startup resource/i);
  }
});

test('a transform error leaves the input intact', async t => {
  const { dir, files } = fixture(t);
  await assert.rejects(createPreview(dir, () => { throw Error('transform failed'); }), /transform failed/);
  assert.equal(fs.readFileSync(path.join(dir, 'game.js'), 'utf8'), files['game.js']);
});
