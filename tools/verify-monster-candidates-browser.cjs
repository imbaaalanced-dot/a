'use strict';
// Offline browser verification for the draft monster preview. This verifies
// loading and controls, not image quality or approval for use in the game.
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium, devices} = require('playwright');

(async () => {
  const pageUrl = pathToFileURL(path.resolve(__dirname, '../artwork/monster-kandidaten/vorschau.html')).href;
  const browser = await chromium.launch({executablePath: process.env.TD2_CHROMIUM_EXECUTABLE || undefined});
  try {
    const page = await browser.newPage({
      ...devices['Pixel 5'], viewport: {width: 320, height: 568}, deviceScaleFactor: 1,
      offline: true
    });
    const errors = [], failed = [], external = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('requestfailed', request => failed.push(`${request.url()} ${request.failure()?.errorText || ''}`));
    page.on('request', request => { if (!request.url().startsWith('file:')) external.push(request.url()); });
    await page.addInitScript(() => {
      const original = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function(image, ...args) {
        window.__monsterPreviewLastDraw = image.src;
        return original.call(this, image, ...args);
      };
    });
    await page.goto(pageUrl, {waitUntil:'load'});
    assert.match(await page.locator('.warning').innerText(), /Entwürfe, nicht abgenommen/);
    await page.locator('#play').click();
    assert.equal(await page.locator('#play').innerText(), 'Abspielen');
    const figures = await page.locator('#figure option').evaluateAll(options => options.map(o => o.value));
    assert.equal(figures.length, 8);
    let sequences = 0, frames = 0;
    for (const figure of figures) {
      await page.locator('#figure').selectOption(figure);
      const actions = await page.locator('#action option').evaluateAll(options => options.map(o => o.value));
      for (const action of actions) {
        await page.locator('#action').selectOption(action);
        const details = await page.evaluate(async () => {
          await activeImage.decode();
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
          return {width: activeImage.naturalWidth, height: activeImage.naturalHeight,
            image: activeImage.src, count: defs[fig.value][action.value], ready,
            painted: window.__monsterPreviewLastDraw};
        });
        assert.equal(details.ready, true, `${figure}/${action} decoded`);
        assert.equal(details.height, 160, `${figure}/${action} height`);
        assert.equal(details.width, details.count * 160, `${figure}/${action} cells`);
        assert.ok(details.image.endsWith(`/export/${figure}-${action}.png`));
        assert.equal(details.painted, details.image, `${figure}/${action} painted the selected strip`);
        for (let frame = 1; frame <= details.count; frame++) {
          await page.waitForFunction(expected => document.querySelector('#position').textContent === expected,
            `Bild ${frame} / ${details.count}`);
          if (frame < details.count) await page.locator('#next').click();
        }
        await page.locator('#next').click();
        await page.waitForFunction(expected => document.querySelector('#position').textContent === expected,
          `Bild 1 / ${details.count}`);
        await page.locator('#prev').click();
        await page.waitForFunction(expected => document.querySelector('#position').textContent === expected,
          `Bild ${details.count} / ${details.count}`);
        frames += details.count;
        sequences++;
      }
    }
    assert.equal(sequences, 25);
    assert.equal(frames, 116);
    for (const value of ['hell','raster','dunkel']) {
      await page.locator('#bg').selectOption(value);
      assert.equal(await page.locator('#stage').getAttribute('class'), `stage ${value}`);
    }
    await page.locator('#play').click();
    assert.equal(await page.locator('#play').innerText(), 'Pause');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320, 'no horizontal overflow at 320px');
    if (process.env.TD2_MONSTER_QA_SCREENSHOT)
      await page.screenshot({path: process.env.TD2_MONSTER_QA_SCREENSHOT, fullPage: true});
    assert.deepEqual(errors, [], 'no console or page errors');
    assert.deepEqual(failed, [], 'no failed asset loads');
    assert.deepEqual(external, [], 'all resources are local');
    console.log(JSON.stringify({figures: figures.length, sequences, frames, viewport: '320x568', errors, failed, external}));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
