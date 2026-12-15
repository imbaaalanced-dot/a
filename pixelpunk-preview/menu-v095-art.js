/* Only request art when its panel becomes visible. Keep the shipped CSS
   fallback until the current orientation has loaded successfully. */
(() => {
  'use strict';
  const dir = ['assets', 'menu', 'v095-gen'].join('/');
  const orientation = window.matchMedia?.('(orientation: portrait)');
  const panels = new Map([
    [document.getElementById('campaignMenu'), 'worldmap'],
    [document.getElementById('inventoryScreen'), 'inventory']
  ]);
  if (!globalThis.TD2MenuSceneManaged) panels.set(document.getElementById('startScreen'), 'menu');
  const active = new Set();
  const requested = new Map();
  function load(panel) {
    const name = panels.get(panel);
    const url = dir + '/' + name + '-bg-' + (orientation?.matches ? 'portrait' : 'landscape') + '.webp';
    if (requested.get(name) === url) return;
    requested.set(name, url);
    const probe = new Image();
    probe.decoding = 'async';
    probe.onload = () => {
      if (requested.get(name) !== url) return;
      if (!url.endsWith(orientation?.matches ? '-portrait.webp' : '-landscape.webp')) {
        requested.delete(name);
        return;
      }
      panel.style.setProperty('--td2-' + name + '-bg', 'url("' + url + '")');
      panel.classList.add('td2-backdrop-ready');
    };
    probe.onerror = () => {
      if (requested.get(name) === url) requested.delete(name);
    };
    probe.src = url;
  }
  const observer = window.IntersectionObserver && new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) active.delete(target);
      else {
        active.add(target);
        load(target);
      }
    }
  });
  for (const panel of panels.keys()) {
    if (!panel) continue;
    if (observer) observer.observe(panel);
    else { active.add(panel); load(panel); }
  }
  orientation?.addEventListener?.('change', () => active.forEach(load));
})();
