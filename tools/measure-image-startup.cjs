'use strict';
// Cold-cache portrait menu baseline. Not a physical Android or RAM measurement.
// TD2_IMAGE_ROOT can point to another checkout's dist for like-for-like comparison.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');
const root = path.resolve(process.env.TD2_IMAGE_ROOT || path.join(__dirname, '../dist'));
const mime = { '.js':'text/javascript', '.css':'text/css', '.html':'text/html', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.svg':'image/svg+xml' };
// Track actual requests. Playwright's navigation-level networkidle can remain
// pending even after all requestfinished/requestfailed events have arrived.
function monitorRequests(page) {
  const pending = new Set();
  let lastChange = performance.now();
  page.on('request', request => { pending.add(request); lastChange = performance.now(); });
  function finish(request) { pending.delete(request); lastChange = performance.now(); }
  page.on('requestfinished', finish);
  page.on('requestfailed', finish);
  return async () => {
    const start = performance.now();
    lastChange = start;
    while (pending.size || performance.now() - lastChange < 500) {
      if (performance.now() - start >= 30000) {
        throw Error('Startup traffic did not settle: ' + JSON.stringify([...pending].map(r => new URL(r.url()).pathname)));
      }
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  };
}
const server = http.createServer((req, res) => {
  const file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  fs.readFile(file, (err, data) => {
    res.writeHead(err ? 404 : 200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control':'no-store' });
    res.end(err ? 'missing' : data);
  });
});
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ executablePath:process.env.TD2_CHROMIUM_EXECUTABLE || undefined, args:['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
    const runs = [];
    for (let run = 0; run < 3; run++) {
      const context = await browser.newContext({ viewport:{width:412,height:915}, isMobile:true, hasTouch:true, deviceScaleFactor:1 });
      try {
        // External services excluded, local fallback fonts exercised consistently.
        await context.route('https://**/*', route => route.abort());
        await context.addInitScript(() => performance.setResourceTimingBufferSize(3000));
        const page = await context.newPage();
        const waitForRequests = monitorRequests(page);
        const errors = [], failures = [], optionalMissing = [];
        page.on('requestfailed', request => {
          if (request.url().startsWith('http://127.0.0.1:')) failures.push({url:request.url(), error:request.failure()?.errorText});
        });
        page.on('pageerror', e => errors.push(e.message));
        page.on('response', r => {
          if (r.status() < 400) return;
          const failure = {url:r.url(), status:r.status()};
          failures.push(failure);
        });
        await page.goto(`http://127.0.0.1:${server.address().port}/index.html`, {waitUntil:'domcontentloaded'});
        await page.locator('#languageChoice button[lang=en]').tap();
        await page.waitForFunction(() => window.DenkmalTestHooks && !document.getElementById('td2Loading'), null, {timeout:45000});
        const menuReadyMs = await page.evaluate(() => performance.now());
        await waitForRequests();
        const backdrop = await page.evaluate(() => getComputedStyle(document.getElementById('startScreen')).backgroundImage);
        const imageAttempts = await page.evaluate(() => performance.getEntriesByType('resource')
          .filter(r => /\.(webp|png|jpe?g|gif|svg)(\?|$)/i.test(new URL(r.name).pathname))
          .map(r => ({path:new URL(r.name).pathname, encodedBytes:r.encodedBodySize, transferBytes:r.transferSize, durationMs:r.duration})));
        const images = imageAttempts;
        for (const image of images) {
          if (/\/(asset-atlas-style2|guardian-atlas-style2|church-ende-reference-20261114)\.webp$/.test(image.path))
            errors.push('Unexpected menu download: ' + image.path);
        }
        if (!backdrop.includes('menu-bg-portrait.webp')) errors.push('Portrait background missing: ' + backdrop);
        if (errors.length || failures.length || !images.length) throw Error(JSON.stringify({errors, failures, imageCount:images.length}));
        runs.push({optionalMissing, imageAttempts, menuReadyMs, imageRequests:images.length, encodedBytes:images.reduce((n,r)=>n+r.encodedBytes,0), transferBytes:images.reduce((n,r)=>n+r.transferBytes,0), images});
      } finally { await context.close(); }
    }
    console.error(JSON.stringify({summary:runs.map(({menuReadyMs,imageRequests,encodedBytes,transferBytes,optionalMissing}) => ({menuReadyMs,imageRequests,encodedBytes,transferBytes,optionalMissing}))}));
    console.log(JSON.stringify({chromium:browser.version(), root, scenario:'fresh portrait menu, 412x915, DPR 1, CDN off, external HTTPS blocked, no-store', physicalAndroidTested:false, timingScope:'menu-ready wall time; resource durations include fetch, not image decode; no memory claim', runs}, null, 2));
  } finally { if(browser) await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
