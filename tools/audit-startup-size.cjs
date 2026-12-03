'use strict';
// Read-only startup inventory. Compression figures are estimates, not HTTP measurements.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const ORIGIN = 'https://td2.invalid';

function attr(tag, name) {
  const match = tag.match(new RegExp('\\s' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')', 'i'));
  return match && (match[1] ?? match[2]);
}
function sizes(bytes) {
  return { raw: bytes.length, gzip: zlib.gzipSync(bytes, { level: 6 }).length,
    brotli: zlib.brotliCompressSync(bytes, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }).length };
}
function audit(root) {
  const html = fs.readFileSync(path.join(root, 'index.html'));
  const tags = html.toString('utf8').replace(/<!--[^]*?-->/g, '').matchAll(/<(script|link)\b[^>]*>/gi);
  const files = [], external = [], missing = [], duplicates = [], seen = new Set();
  let references = 0;
  for (const [tag, kind] of tags) {
    const script = kind.toLowerCase() === 'script';
    if (!script && attr(tag, 'rel')?.toLowerCase() !== 'stylesheet') continue;
    const ref = attr(tag, script ? 'src' : 'href');
    if (!ref) continue;
    references++;
    let url, relative;
    try { url = new URL(ref, ORIGIN + '/index.html'); relative = decodeURIComponent(url.pathname.slice(1)); }
    catch { missing.push(ref); continue; }
    if (url.origin !== ORIGIN) { external.push(ref); continue; }
    const key = url.pathname + url.search;
    if (seen.has(key)) { duplicates.push(ref); continue; }
    seen.add(key);
    const full = path.resolve(root, relative);
    const inside = path.relative(path.resolve(root), full);
    if (!inside || inside === '..' || inside.startsWith('..' + path.sep) || path.isAbsolute(inside) ||
        !fs.existsSync(full) || !fs.statSync(full).isFile()) { missing.push(ref); continue; }
    files.push({ ref, type: script ? 'js' : 'css', ...sizes(fs.readFileSync(full)) });
  }
  files.sort((a, b) => b.raw - a.raw);
  const totals = files.reduce((acc, file) => {
    for (const key of ['raw', 'gzip', 'brotli']) acc[key] += file[key];
    return acc;
  }, { raw: 0, gzip: 0, brotli: 0 });
  return { references, js: files.filter(file => file.type === 'js').length,
    css: files.filter(file => file.type === 'css').length, html: sizes(html), totals,
    external, missing, duplicates, files };
}

function selfTest() {
  const assert = require('node:assert/strict');
  const os = require('node:os');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'td2-size-'));
  try {
    fs.writeFileSync(path.join(root, 'index.html'), `<!-- <script src="ignored.js"></script> -->
<script src="game.js?v=1"></script><script src="game.js?v=1"></script>
<link href='menu.css?v=2' rel='stylesheet'><script src="missing.js"></script>
<script src="https://example.com/remote.js"></script><script>void 0</script>`);
    const js = Buffer.from('const value = 42;\n'.repeat(100));
    const css = Buffer.from('body { color: red; }\n');
    fs.writeFileSync(path.join(root, 'game.js'), js);
    fs.writeFileSync(path.join(root, 'menu.css'), css);
    const result = audit(root);
    assert.equal(result.references, 5);
    assert.equal(result.js, 1);
    assert.equal(result.css, 1);
    assert.equal(result.totals.raw, js.length + css.length);
    assert.equal(result.totals.gzip, sizes(js).gzip + sizes(css).gzip);
    assert.equal(result.totals.brotli, sizes(js).brotli + sizes(css).brotli);
    assert.deepEqual(result.duplicates, ['game.js?v=1']);
    assert.deepEqual(result.missing, ['missing.js']);
    assert.deepEqual(result.external, ['https://example.com/remote.js']);
    assert.equal(result.files[0].ref, 'game.js?v=1');
    console.log('Startup size audit self-test passed.');
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
}
if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--self-test')) selfTest();
  else {
    const root = args.find(arg => !arg.startsWith('--')) || path.join(__dirname, '../dist');
    const result = audit(root);
    if (args.includes('--json')) console.log(JSON.stringify(result, null, 2));
    else {
      console.log(`${result.references} static references: ${result.js} JS, ${result.css} CSS unique local URLs`);
      console.log('HTML bytes:', result.html, '\nJS/CSS bytes:', result.totals);
      console.log('Estimated compression per file; excludes images, audio and dynamic requests.');
      console.table(result.files.slice(0, 15));
      for (const key of ['external', 'missing', 'duplicates']) if (result[key].length) console.log(key, result[key]);
    }
    if (result.missing.length) process.exitCode = 1;
  }
}
module.exports = { audit };
