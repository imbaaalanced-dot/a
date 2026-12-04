/* Android portrait landing. It uses the existing menu controller and storage. */
(() => {
  'use strict';
  const screen = document.getElementById('startScreen');
  const campaign = document.getElementById('menuCampaignBtn');
  const options = document.getElementById('menuOptionsBtn');
  const shortcut = document.getElementById('portraitMenuOptions');
  if (!screen || !campaign || !options || !shortcut) return;
  const mode = new URLSearchParams(location.search).get('menu-art');
  const android = navigator.userAgentData?.platform === 'Android' || /\bAndroid\b/i.test(navigator.userAgent);
  if (mode === 'legacy' || (mode !== '095' && (!android || !matchMedia('(max-width: 650px) and (orientation: portrait)').matches))) return;

  screen.classList.add('td2-portrait-menu');
  shortcut.hidden = false;
  shortcut.addEventListener('click', () => options.onclick?.());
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
