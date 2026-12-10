'use strict';
// Read-only inventory of shipped raster images. Decoded RGBA is a conservative
// per-image estimate; it is not the simultaneously resident browser memory.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const EXT = new Set(['.png', '.webp', '.jpg', '.jpeg', '.gif', '.bmp']);

function dimensions(file) {
  const result = spawnSync('identify', ['-ping', '-format', '%w %h', file], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`ImageMagick identify failed for ${file}: ${result.stderr.trim()}`);
  const match = result.stdout.trim().match(/^(\d+) (\d+)$/);
  if (!match) throw new Error(`Could not read raster dimensions for ${file}`);
  return { width: Number(match[1]), height: Number(match[2]) };
}

function audit(root = path.join(ROOT, 'dist')) {
  const base = path.resolve(root);
  const assetRoot = path.join(base, 'assets');
  const images = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a,b) => a.name.localeCompare(b.name))) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (EXT.has(path.extname(entry.name).toLowerCase())) {
        const { width, height } = dimensions(file);
        images.push({ path: path.relative(base, file).split(path.sep).join('/'),
          format: path.extname(entry.name).slice(1).toLowerCase(), width, height,
          encodedBytes: fs.statSync(file).size, decodedRgbaBytes: width * height * 4 });
      }
    }
  }
  if (!fs.existsSync(assetRoot)) throw new Error(`Missing asset directory: ${assetRoot}`);
  walk(assetRoot);
  const byFormat = {};
  for (const image of images) {
    const row = byFormat[image.format] ||= { files: 0, encodedBytes: 0, decodedRgbaBytes: 0 };
    row.files++;
    row.encodedBytes += image.encodedBytes;
    row.decodedRgbaBytes += image.decodedRgbaBytes;
  }
  const largest = [...images].sort((a,b) => b.encodedBytes-a.encodedBytes || a.path.localeCompare(b.path)).slice(0,20);
  return { assetRoot: path.relative(ROOT, assetRoot), imageCount: images.length,
    totals: images.reduce((sum, image) => ({ encodedBytes: sum.encodedBytes+image.encodedBytes,
      decodedRgbaBytes: sum.decodedRgbaBytes+image.decodedRgbaBytes }), { encodedBytes: 0, decodedRgbaBytes: 0 }),
    byFormat, largest };
}

function selfTest() {
  const assert = require('node:assert/strict');
  const os = require('node:os');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'td2-image-audit-'));
  try {
    const assets = path.join(tmp, 'assets', 'nested'); fs.mkdirSync(assets, { recursive: true });
    const fixture = path.join(assets, 'fixture.png');
    const made = spawnSync('convert', ['-size', '2x3', 'xc:none', fixture], { encoding: 'utf8' });
    if (made.status !== 0) throw new Error(`ImageMagick convert required for self-test: ${made.stderr}`);
    const out = audit(tmp);
    assert.equal(out.imageCount, 1);
    assert.equal(out.totals.decodedRgbaBytes, 24);
    assert.equal(out.byFormat.png.files, 1);
    assert.equal(out.largest[0].path, 'assets/nested/fixture.png');
    console.log('Runtime image payload audit self-test passed.');
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--self-test')) selfTest();
  else {
    const result = audit(args.find(arg => !arg.startsWith('--')) || path.join(ROOT, 'dist'));
    console.log(args.includes('--json') ? JSON.stringify(result, null, 2) :
      `${result.imageCount} raster images: ${result.totals.encodedBytes} encoded bytes, ${result.totals.decodedRgbaBytes} estimated decoded RGBA bytes\n` +
      Object.entries(result.byFormat).map(([format, row]) => `${format}: ${row.files} files, ${row.encodedBytes} encoded bytes, ${row.decodedRgbaBytes} decoded RGBA bytes`).join('\n') +
      '\nLargest files:\n' + result.largest.map(row => `${row.encodedBytes}\t${row.path} (${row.width}x${row.height})`).join('\n'));
  }
}
module.exports = { audit };
