const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { test } = require('node:test');
const src = fs.readFileSync(require('node:path').join(__dirname, '../dist/audio-media-compat.js'), 'utf8');

function fixture(search, activation) {
  const elements = [];
  class Audio {
    paused = true;
    constructor() { elements.push(this); }
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
    removeAttribute(key) { delete this[key]; }
    load() {}
  }
  const values = { master:1, music:1, ambient:1, sfx:1, voices:1, muted:false };
  const base = {
    settings:() => ({ ...values }),
    hasSavedMix:() => true,
    fileUrl:file => 'assets/audio/' + file + (file === 'music/menu.mp3' ? '?v=test-loop' : ''),
    mute(value) { values.muted = !!value; },
    setVolume(key,value) { values[key] = value; }
  };
  const env = vm.createContext({ Audio, location:{ search }, document:{ hidden:false }, navigator:{ userActivation:activation }, URLSearchParams,
    performance:{ now:() => 100 }, DenkmalAudio:base });
  vm.runInContext(src,env);
  return { audio:env.DenkmalAudio, base, elements };
}

test('standard build retains its original Web Audio manager', () => {
  const { audio, base, elements } = fixture('?audio=507');
  assert.equal(audio, base);
  assert.equal(elements.length, 0);
});

test('compatibility mode uses local media only after interaction and honors mute, mixer and pause', async () => {
  const { audio, elements } = fixture('?audio-compat=1');
  audio.setTrack('music','music/menu.mp3');
  audio.play('ui',['ui/ui-click.mp3'],{ bus:'ui' });
  assert.equal(elements.length, 0);
  audio.unlock();
  await new Promise(setImmediate);
  const [music] = elements;
  assert.equal(music.src, 'assets/audio/music/menu.mp3?v=test-loop');
  assert.equal(music.paused, false);
  assert.equal(audio.context(), undefined);
  audio.setVolume('music', .25);
  assert.equal(music.volume, .72 * .25 * .65);
  audio.play('tower',['towers/cannon-shot.mp3'],{ rate:1.16 });
  assert.equal(elements[1].playbackRate, 1.16);
  audio.mute(true);
  assert.equal(music.paused, true);
  assert.equal(elements[1].src, undefined);
  audio.mute(false);
  assert.equal(music.paused, false);
  await new Promise(setImmediate);
  audio.setHidden(true);
  assert.equal(music.paused, true);
  audio.setHidden(false);
  assert.equal(music.paused, false);
  audio.pause(true);
  assert.equal(music.paused, true);
  audio.play('pause-ui',['ui/ui-click.mp3'],{ bus:'ui' });
  assert.equal(elements.at(-1).src, 'assets/audio/ui/ui-click.mp3');
});

test('touch before browser activation waits for the subsequent click', () => {
  const activation = { isActive:false };
  const { audio, elements } = fixture('?audio-compat=1', activation);
  audio.setTrack('music','music/menu.mp3');
  audio.unlock();
  assert.equal(elements.length, 0);
  activation.isActive = true;
  audio.unlock();
  assert.equal(elements[0].src, 'assets/audio/music/menu.mp3?v=test-loop');
});

test('silencing a playing voice restores the music and ambience levels immediately', () => {
  const { audio, elements } = fixture('?audio-compat=1');
  audio.unlock();
  audio.setTrack('music', 'music/menu.mp3');
  audio.setTrack('ambient', 'ambient/forest.mp3');
  const [music, ambient] = elements;
  assert.equal(audio.speak('heroes/voice/chapter3.mp3'), true);
  const voice = elements[2];
  assert.equal(music.volume, .72 * .65 * .35);
  assert.equal(ambient.volume, .72 * .65 * .35);

  audio.setVolume('voices', 0);

  assert.equal(voice.paused, true);
  assert.equal(music.volume, .72 * .65);
  assert.equal(ambient.volume, .72 * .65);
});

test('compatibility mode caps concurrent effects and releases old tracks', () => {
  const { audio, elements } = fixture('?audio-compat=1');
  audio.unlock();
  audio.setTrack('music','music/menu.mp3');
  const menu = elements[0];
  audio.setTrack('music','music/watch.mp3');
  audio.setTrack('ambient','ambient/wind.mp3');
  assert.equal(menu.src, undefined);
  for (let i=0;i<20;i++) audio.play('shot'+i,['towers/cannon-shot.mp3']);
  assert.equal(audio.diagnostics().peak, 6);
  assert.equal(audio.diagnostics().dropped, 14);
  audio.play('warning',['bosses/besieger-warning.mp3'],{ priority:3 });
  assert.equal(audio.diagnostics().active, 6);
  assert.equal(audio.diagnostics().tracks, 2);
});
