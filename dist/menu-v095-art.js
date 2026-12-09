/* v0.95 generated menu artwork (worldmap / main menu / inventory backgrounds).
   Loads the generated masters from assets/menu/v095-gen/ when present and exposes
   them as CSS variables; otherwise the shipped v095 assets remain active as fallback.
   Orientation-aware: portrait picks the 9:16 masters, landscape the 16:9 masters. */
(() => {
  'use strict';
  const root = document.documentElement;
  const dir = ['assets', 'menu', 'v095-gen'].join('/');
  function pick(base) {
    const portrait = typeof matchMedia === 'function' && matchMedia('(orientation: portrait)').matches;
    return dir + '/' + base + '-' + (portrait ? 'portrait' : 'landscape') + '.webp';
  }
  function apply(name, base) {
    const url = pick(base);
    const probe = new Image();
    probe.onload = () => root.style.setProperty('--td2-' + name, 'url("' + url + '")');
    probe.src = url;
  }
  function applyAll() {
    apply('worldmap-bg', 'worldmap-bg');
    apply('menu-bg', 'menu-bg');
    apply('inventory-bg', 'inventory-bg');
  }
  applyAll();
  if (typeof matchMedia === 'function') {
    const mq = matchMedia('(orientation: portrait)');
    if (mq.addEventListener) mq.addEventListener('change', applyAll);
  }
})();
