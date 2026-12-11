'use strict';
// Run against a served dist/ or the published tester. No speaker or device assessment.
const assert = require('node:assert/strict');
const { chromium, devices } = require('playwright');

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.TD2_CHROMIUM_EXECUTABLE });
  try {
    const page = await browser.newPage({ ...devices['Pixel 5'], viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 });
    await page.addInitScript(() => {
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (target, ...args) {
        if (target === this.context.destination) {
          window.meter = this.context.createAnalyser();
          connect.call(this, window.meter);
        }
        return connect.call(this, target, ...args);
      };
      const resume = AudioContext.prototype.resume;
      let blocked = true;
      AudioContext.prototype.resume = function () {
        if (blocked) return new Promise(() => {});
        return resume.call(this);
      };
      window.allowResume = () => { blocked = false; };
    });
    await page.goto(process.argv[2] || 'http://127.0.0.1:8781/', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.DenkmalAudio && !document.querySelector('#td2Loading'));
    await page.evaluate(async () => {
      const audio = DenkmalAudio;
      audio.unlock();
      await audio.context().suspend();
      // Chromium may have created an already running context on localhost.
      audio.unlock();
      audio.setHidden(true);
      await new Promise(resolve => setTimeout(resolve, 50));
      audio.setHidden(false);
      allowResume();
    });
    await page.touchscreen.tap(20, 120);
    await page.waitForFunction(() => DenkmalAudio.context().state === 'running', null, { timeout: 5000 });
    const result = await page.evaluate(async () => {
      const audio = DenkmalAudio;
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      async function peak() {
        const samples = new Float32Array(meter.fftSize);
        let value = 0;
        for (let i = 0; i < 20; i++) {
          meter.getFloatTimeDomainData(samples);
          for (const sample of samples) value = Math.max(value, Math.abs(sample));
          await wait(15);
        }
        return value;
      }
      const file = 'ui/ui-click.mp3';
      await audio.preload(['music/menu.mp3', file]);
      audio.setTrack('music', 'music/menu.mp3');
      await wait(1000);
      const music = await peak();
      audio.setVolume('music', 0, false);
      await wait(800);
      const silence = await peak();
      audio.play('qa-click', [file], { bus: 'sfx' });
      return { music, silence, effect: await peak(), failures: audio.diagnostics().failures };
    });
    console.log(result);
    assert.equal(result.failures, 0);
    assert.ok(result.music > .0001 && result.silence < .00001 && result.effect > .0001);
  } finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
