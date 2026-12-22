'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
const readMeta = (html, name) => html.match(new RegExp('<meta name="' + name + '" content="([^"]*)"'))?.[1];
const ids = ['menuVersionTop', 'menuVersion', 'td2LoadVersion'];
const sha = '9e0187e124f6aa194f27108df13886bdaf6dfa9a';

function verifyBadge(html, expected) {
  const script = html.match(/<script id="td2-version-label">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script, 'version controller exists');
  const elements = Object.fromEntries(ids.map(id => [id, {
    textContent: '', attributes: {},
    setAttribute(key, value) { this.attributes[key] = value; },
  }]));
  const listeners = [];
  const document = {
    querySelector(selector) {
      const match = selector.match(/^meta\[name="([^"]+)"\]$/);
      const content = match && readMeta(html, match[1]);
      return content ? {content} : null;
    },
    getElementById: id => elements[id] || null,
    readyState: 'loading',
    addEventListener(name, listener) { if (name === 'DOMContentLoaded') listeners.push(listener); },
  };
  vm.runInNewContext(script, { document });
  // The earlier preloader fallback may write the legacy value on DOM readiness.
  elements.td2LoadVersion.textContent = 'v6-alpha';
  for (const listener of listeners) listener();
  for (const id of ids) {
    assert.equal(elements[id].textContent, expected, id);
    assert.equal(elements[id].attributes['aria-label'], 'Spielversion ' + expected, id);
  }
  assert.equal(readMeta(html, 'application-version'), expected.split(' ')[0], 'keep the machine-readable lineage');
}

assert.equal(readMeta(source, 'application-build'), 'local');
verifyBadge(source, 'v1.01 · ALPHA · LOKAL');

const output = fs.mkdtempSync(path.join(os.tmpdir(), 'td2-version-test-'));
try {
  const staged = path.join(output, 'index.html');
  fs.writeFileSync(staged, source);
  execFileSync(process.execPath, [path.join(root, 'tools/stamp-build-metadata.cjs'), staged],
    { env: { ...process.env, GITHUB_SHA: sha } });
  const published = fs.readFileSync(staged, 'utf8');
  assert.equal(readMeta(published, 'application-build'), sha);
  verifyBadge(published, 'v1.01 · ALPHA · BUILD 9e0187e');

  const previewDir = path.join(output, 'preview');
  execFileSync(process.execPath, [path.join(root, 'tools/prepare-v095-preview.cjs'), previewDir],
    { env: { ...process.env, GITHUB_SHA: 'b'.repeat(40), TD2_PREVIEW_SHA: sha } });
  const preview = fs.readFileSync(path.join(previewDir, 'index.html'), 'utf8');
  assert.equal(readMeta(preview, 'application-build'), sha);
  assert.equal(fs.readFileSync(path.join(previewDir, 'build-sha.txt'), 'utf8').trim(), sha);
  verifyBadge(preview, 'v0.95 · VORSCHAU · 9e0187e');
  assert.equal(fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8'), source,
    'publishing must stamp the staged files, not the source');
} finally {
  fs.rmSync(output, { recursive: true, force: true });
}

console.log('Version labels agree in both menu positions and the loader; main and preview use the actual source SHA.');
