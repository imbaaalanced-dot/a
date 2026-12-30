/* Android portrait landing. It uses the existing menu controller and storage. */
(() => {
  'use strict';
  if (globalThis.TD2Journey) return;
  if (globalThis.TD2PixelPunkDemo) return;
  const screen = document.getElementById('startScreen');
  const campaign = document.getElementById('menuCampaignBtn');
  const options = document.getElementById('menuOptionsBtn');
  const shortcut = document.getElementById('portraitMenuOptions');
  if (!screen || !campaign || !options || !shortcut) return;
  const mode = new URLSearchParams(location.search).get('menu-art');
  const android = navigator.userAgentData?.platform === 'Android' || /\bAndroid\b/i.test(navigator.userAgent);
  if (mode === 'legacy' || (mode !== '095' && (!android || !matchMedia('(orientation: portrait)').matches))) return;

  screen.classList.add('td2-portrait-menu');
  shortcut.hidden = false;
  shortcut.addEventListener('click', () => options.onclick?.());
  const chronicle = document.getElementById('portraitChronicle');
  const chronicleEntries = document.getElementById('portraitChronicleEntries');
  const chronicleToggle = screen.querySelector('[data-menu-journal]');
  let chronicleKey = '';
  function renderChronicle() {
    const active = screen.dataset.menuPanel === 'chronicle';
    if (active) chronicleToggle.setAttribute('aria-current','page');
    else chronicleToggle.removeAttribute('aria-current');
    if (!active || chronicle.hidden) return;
    const gallery = globalThis.TD2LevelGallery;
    if (!gallery) return;
    const entries = globalThis.DenkmalLevels.route.map(id => {
      const level = gallery.levelMeta.find(entry => entry.id === id);
      const button = document.getElementById(level.id === 1 ? 'startBtn' : `level${level.id}Btn`);
      return {...level,state:button?.dataset.campaignProgress || 'locked'};
    });
    const key = entries.map(entry => entry.state).join('|');
    if (key === chronicleKey) return;
    chronicleKey = key;
    const completed = entries.filter(entry => entry.state === 'complete');
    const feature = entries.find(entry => entry.state === 'open') || completed.at(-1);
    const progress = document.getElementById('portraitChronicleMeter');
    progress.max = entries.length;
    progress.value = completed.length;
    document.getElementById('portraitChronicleProgress').textContent =
      `${completed.length} von ${entries.length} Kapiteln abgeschlossen`;
    const el = (tag, cls, value) => {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (value) node.textContent = value;
      return node;
    };
    chronicleEntries.replaceChildren(...entries.map((entry,index) => {
      const row = el('li','chronicle-entry');
      row.dataset.state = entry.state;
      row.classList.toggle('chronicle-featured',entry === feature);
      const media = el('img','chronicle-illustration');
      media.width = 144;media.height = 144;media.alt = '';media.decoding = 'async';media.loading = 'lazy';
      media.src = [9,11,13,14].includes(entry.id) ? gallery.imageUrl(entry.image) : `assets/menu/portrait-v095/chapter-${entry.id}.webp?v=menu-levels-accurate-20261226`;
      const copy = el('div','chronicle-entry-copy');
      const status = {complete:'Abgeschlossen',open:'Spielbar',locked:'Noch gesperrt'}[entry.state];
      copy.append(el('small',null,`Kapitel ${index+1} · ${entry.city}`),el('h3',null,entry.name),el('p',null,status));
      row.append(media,copy);
      return row;
    }));
  }
  new MutationObserver(renderChronicle).observe(screen,{
    attributes:true,attributeFilter:['data-menu-panel','data-campaign-progress'],subtree:true
  });
  const openCampaign = () => {
    if (!screen.classList.contains('hidden') && screen.dataset.menuPanel === 'home') {
      campaign.onclick?.();
    }
  };
  new MutationObserver(openCampaign).observe(screen, {
    attributes:true, attributeFilter:['data-menu-panel', 'class']
  });
  openCampaign();
})();
