'use strict';
// Experimental, isolated build; never publish this directory over dist.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const { spawnSync } = require('node:child_process');

function attr(tag, name) {
  const match = tag.match(new RegExp('\\s' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')', 'i'));
  return match && (match[1] ?? match[2]);
}
function startupFiles(root) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const files = new Map();
  for (const [tag, type] of html.replace(/<!--[^]*?-->/g, '').matchAll(/<(script|link)\b[^>]*>/gi)) {
    const js = type.toLowerCase() === 'script';
    if (!js && attr(tag, 'rel')?.toLowerCase() !== 'stylesheet') continue;
    const ref = attr(tag, js ? 'src' : 'href');
    if (!ref) continue;
    const match = /^([a-z0-9_-]+\.(js|css))(?:\?[^#]*)?$/i.exec(ref);
    if (!match || match[2] !== (js ? 'js' : 'css')) throw Error('Unsupported startup resource: ' + ref);
    const name = match[1];
    const file = path.join(root, name);
    if (!fs.existsSync(file) || !fs.lstatSync(file).isFile()) throw Error('Missing or unsafe startup resource: ' + ref);
    files.set(name, match[2]);
  }
  if (!files.size) throw Error('No startup resources found');
  return files;
}
function accumulate(total, bytes) {
  total.raw += bytes.length;
  total.gzip += zlib.gzipSync(bytes, { level: 6 }).length;
  total.brotli += zlib.brotliCompressSync(bytes, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }).length;
}
function esbuildTransform(source, kind) {
  const result = spawnSync('esbuild', ['--loader=' + kind, '--minify-whitespace', '--legal-comments=inline', '--charset=utf8', '--target=esnext'], { input: source, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0 || result.stderr.trim()) throw Error('esbuild failed or warned: ' + result.stderr);
  return result.stdout;
}
async function createPreview(source, transform = esbuildTransform) {
  const root = fs.realpathSync(source);
  const files = startupFiles(root);
  const temp = fs.realpathSync(os.tmpdir());
  if (temp === root || temp.startsWith(root + path.sep)) throw Error('Temporary directory must be outside source');
  const output = fs.mkdtempSync(path.join(temp, 'td2-minified-'));
  const before = { raw: 0, gzip: 0, brotli: 0 }, after = { ...before };
  try {
    fs.cpSync(root, output, { recursive: true, dereference: false, verbatimSymlinks: true });
    for (const [name, kind] of files) {
      const original = fs.readFileSync(path.join(root, name));
      const transformed = await transform(original.toString('utf8'), kind);
      if (typeof transformed !== 'string' || (original.length && !transformed.trim())) throw Error('Invalid transform: ' + name);
      const candidate = Buffer.from(transformed, 'utf8');
      const final = candidate.length < original.length ? candidate : original;
      fs.writeFileSync(path.join(output, name), final);
      accumulate(before, original);
      accumulate(after, final);
    }
    return { output, files: files.size, before, after };
  } catch (error) {
    fs.rmSync(output, { recursive: true, force: true });
    throw error;
  }
}
if (require.main === module) {
  createPreview(path.join(__dirname, '../dist')).then(result => console.log(JSON.stringify(result, null, 2)), error => {
    console.error(error.message); process.exitCode = 1;
  });
}
module.exports = { createPreview };
