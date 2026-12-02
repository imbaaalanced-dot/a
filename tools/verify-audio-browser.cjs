'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { chromium, devices } = require('playwright');

const repo = path.resolve(__dirname, '..');
const root = path.join(repo, 'dist');
const baseline = process.env.TD2_AUDIO_BASELINE;
const report = process.env.TD2_AUDIO_REPORT || '/tmp/td2-audio-browser.json';
const types = { '.js':'text/javascript', '.html':'text/html', '.css':'text/css', '.webp':'image/webp',
  '.png':'image/png', '.json':'application/json', '.mp3':'audio/mpeg', '.mp4':'video/mp4' };
const overrides = new Map((baseline ? ['audio-manager.js','combat-fx.js'] : []).map(file =>
  [file, execFileSync('git', ['show', `${baseline}:dist/${file}`], { cwd: repo })]));
const server = http.createServer(async (req, res) => {
  const request = new URL(req.url, 'http://localhost');
  const relative = request.pathname === '/' ? 'index.html' : request.pathname.slice(1);
  const file = path.resolve(root, relative);
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  try {
    const bytes = overrides.get(relative) || await fs.readFile(file);
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' }).end(bytes);
  } catch { res.writeHead(404).end(); }
});

async function run() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const deadline = setTimeout(() => { console.error('Audio-QA Zeitlimit erreicht'); process.exit(1); }, 180000).unref();
  const browser = await chromium.launch({ executablePath: process.env.TD2_CHROMIUM_EXECUTABLE || undefined,
    args: ['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader'] });
  const errors = [], audioRequests = new Map();
  const stage = name => console.error(`Audio-QA · ${name}`);
  try {
    const context = await browser.newContext({ ...devices['Pixel 5'], viewport:{width:412,height:915}, deviceScaleFactor:1 });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => {
      const url = new URL(request.url());
      if (!url.pathname.includes('/assets/audio/')) return;
      assert.equal(url.origin, new URL(page.url()).origin);
      audioRequests.set(url.pathname, (audioRequests.get(url.pathname)||0) + 1);
    });
    await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType:'text/css', body:'/* offline QA */' }));
    await page.route('**/assets/audio/combat/gallery-missing.mp3', route => route.fulfill({ status:404 }));
    await page.route('**/assets/audio/combat/gallery-corrupt.mp3', route => route.fulfill({ contentType:'audio/mpeg', body:'corrupt' }));
    const url = `http://127.0.0.1:${server.address().port}/`;
    stage('Kaltstart');
    await page.goto(url, { waitUntil:'domcontentloaded' });
    await page.locator('#td2Loading').waitFor({state:'detached',timeout:45000});
    assert.equal(audioRequests.size, 0, 'zero cold audio downloads before interaction');
    assert.equal(await page.evaluate(() => DenkmalAudio.context()), undefined);
    await page.locator('[data-td2-target=options]:visible, #menuOptionsBtn:visible').first().tap();
    await page.waitForFunction(() => DenkmalAudio.context()?.state === 'running' && DenkmalAudio.diagnostics().tracks === 1);
    await page.locator('#optionsMenu .audio-mix summary').tap();
    stage('Touch-Freigabe und Einstellungen');
    const musicControl = page.locator('#optionsMenu [data-audio-bus=music]');
    await musicControl.evaluate(input => {
      input.value = '31';
      input.dispatchEvent(new Event('input', { bubbles:true }));
    });
    assert.equal(await page.evaluate(() => DenkmalAudio.settings().music), .31);
    await page.reload({waitUntil:'domcontentloaded'});
    await page.locator('#td2Loading').waitFor({state:'detached',timeout:45000});
    assert.equal(await page.evaluate(() => DenkmalAudio.settings().music), .31);
    await page.keyboard.press('Tab');
    await page.waitForFunction(() => DenkmalAudio.context()?.state === 'running',null,{polling:200,timeout:15000});

    stage('Dateifehler und 25 Sprites');
    const preflight = await page.evaluate(async () => {
      const audio = DenkmalAudio;
      const files = ['combat/gallery-missing.mp3','combat/gallery-corrupt.mp3'];
      await audio.preload(files);
      let fallback = 0;
      audio.play('qa-missing', [files[0]], {}, () => { fallback++; });
      audio.play('qa-corrupt', [files[1]], {}, () => { fallback++; });
      const kinds = ['bow','cannon','mage','rift','barracks'];
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 144;
      const ctx = canvas.getContext('2d');
      let rendered = 0;
      for (const kind of kinds) for (let tier = 1; tier <= 5; tier++) {
        ctx.clearRect(0, 0, 144, 144);
        const limit = performance.now() + 5000;
        while (!TD2TowerArt.drawTower(ctx, kind, 72, 111, tier)) {
          if (performance.now() > limit) throw Error(`Turmgrafik ${kind} ${tier}`);
          await new Promise(resolve => setTimeout(resolve, 16));
        }
        if (ctx.getImageData(0, 0, 144, 144).data.some(Boolean)) rendered++;
      }
      return { fallback, rendered };
    });
    assert.deepEqual(preflight, { fallback:2, rendered:25 });

    stage('40 Gegner, Boss und Stufe-V-Türme');
    await page.evaluate(() => {
      DenkmalTestHooks.toggleDeveloperMode();
      DenkmalTestHooks.startGame(2, 'campaign');
    });
    await page.waitForFunction(() => DenkmalTestHooks.getState() === 'playing',null,{timeout:15000});
    await page.evaluate(() => {
      const game = DenkmalTestHooks.getGame();
      game.developerRun = false;
      game.hero.hp = game.hero.maxHp = 100000;
      game.monument.hp = game.monument.maxHp = 100000;
      game.intermission = 0;
      game.waveTotal = 100000;
      const kinds = ['wraith','runner','guardian','archer','brute','sapper','stoneguard','mistcaller'];
      for (let i=0;i<39;i++) DenkmalTestHooks.spawnEnemy(kinds[i % kinds.length]);
      DenkmalTestHooks.spawnEnemy('boss');
      for (const enemy of game.enemies) enemy.hp = enemy.maxHp = 100000;
      const towerKinds = ['bow','cannon','mage','rift','barracks'];
      for (const [i,kind] of towerKinds.entries()) game.towers.push({
        kind, level:5, x:game.enemies[0].x+65+i*15, y:game.enemies[0].y+45,
        r:18, damage:35, range:400, fireRate:.23, fireCd:0, spent:185, recruitCd:0
      });
    });
    await page.waitForFunction(() => DenkmalAudio.diagnostics().tracks >= 1);
    if (!baseline) await page.waitForFunction(() => {
      const files = DenkmalAudio.diagnostics().trackFiles;
      return files.includes('music/boss.mp3') && files.includes('ambient/forest.mp3');
    },null,{polling:200,timeout:15000});
    await page.waitForTimeout(1400);

    const scenarios = [];
    for (const tempo of [1,2]) {
      if (tempo === 2) await page.evaluate(() => DenkmalTestHooks.toggleSpeed());
      assert.equal(await page.evaluate(() => DenkmalTestHooks.simulationStepsPerFrame()), tempo);
      for (const muted of [false,true]) {
        stage(`${tempo}×, Ton ${muted?'aus':'an'}`);
        const sample = await page.evaluate(async ({ tempo, muted }) => {
          DenkmalAudio.mute(muted, false);
          await new Promise(resolve => setTimeout(resolve, 350));
          const diffs = [];
          await new Promise(resolve => {
            let first, previous;
            const frame = now => {
              if (first === undefined) first = now;
              if (previous !== undefined) diffs.push(now - previous);
              previous = now;
              if (now - first < 2000) requestAnimationFrame(frame);
              else resolve();
            };
            requestAnimationFrame(frame);
          });
          diffs.sort((a,b) => a-b);
          return { tempo, muted, frames:diffs.length, medianMs:diffs[Math.floor(diffs.length*.5)],
            p95Ms:diffs[Math.floor(diffs.length*.95)], enemies:DenkmalTestHooks.getGame().enemies.length,
            audio:DenkmalAudio.diagnostics() };
        }, { tempo, muted });
        scenarios.push(sample);
      }
    }
    stage('App-Wechsel und Fortsetzung');
    await page.evaluate(() => {
      assertBrowserVisible(false);
      function assertBrowserVisible(value) {
        Object.defineProperty(document,'hidden',{ configurable:true, get:() => !value });
        document.dispatchEvent(new Event('visibilitychange'));
      }
    });
    await page.waitForFunction(() => DenkmalAudio.context().state === 'suspended');
    assert.equal(await page.evaluate(() => DenkmalTestHooks.getState()), 'paused');
    await page.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.locator('#resumeBtn').tap();
    await page.waitForFunction(() => DenkmalAudio.context().state === 'running' && DenkmalTestHooks.getState() === 'playing');
    assert.deepEqual(errors, []);
    const stats = await page.evaluate(() => DenkmalAudio.diagnostics());
    if (!baseline) {
      assert.ok(stats.peak <= 12 && stats.peak > 0);
      assert.ok(stats.loadPeak <= 4 && stats.loadPeak > 0);
      assert.ok(stats.decodedBytes <= 24 * 1024 * 1024);
    }
    assert.equal(audioRequests.get('/assets/audio/combat/gallery-missing.mp3'), 1);
    assert.equal(audioRequests.get('/assets/audio/combat/gallery-corrupt.mp3'), 1);
    const result = { chromium:browser.version(), baseline:baseline || null, viewport:'412 × 915, Touch, DPR 1',
      physicalDevice:false, preflight, scenarios, stats, requestedFiles:audioRequests.size };
    await fs.writeFile(report, JSON.stringify(result,null,2)+'\n');
    console.log(JSON.stringify(result));
  } finally { clearTimeout(deadline); await browser.close(); }
}

run().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => server.close());
