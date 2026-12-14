'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

function stampBuildMetadata(html, { sha, channel }) {
  assert.ok(['alpha-test', 'v095-preview'].includes(channel), 'unknown TD2 build channel');
  assert.ok(/^[0-9a-f]{40}$/i.test(sha) || (channel === 'v095-preview' && sha === 'local'),
    'a deployed TD2 build needs its full source commit SHA');
  function replaceMeta(name, value) {
    const pattern = new RegExp('(<meta name="' + name + '" content=")[^"]*(")', 'g');
    assert.equal([...html.matchAll(pattern)].length, 1, 'expected exactly one ' + name + ' meta tag');
    html = html.replace(pattern, (_, open, close) => open + value + close);
  }
  replaceMeta('application-build', sha);
  replaceMeta('application-channel', channel);
  if (channel === 'v095-preview') replaceMeta('application-version', 'v0.95');
  return html;
}

if (require.main === module) {
  const filename = process.argv[2];
  const html = fs.readFileSync(filename, 'utf8');
  fs.writeFileSync(filename, stampBuildMetadata(html, { sha: process.env.GITHUB_SHA, channel: 'alpha-test' }));
}

module.exports = { stampBuildMetadata };
