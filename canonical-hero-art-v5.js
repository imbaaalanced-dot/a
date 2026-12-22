/* Single V5b identity lock shared by preloader, menu, HUD and Canvas renderers.
 * Older art remains in the repository as source/fallback; it is not an option here.
 */
(()=>{'use strict';
  const art={
    marcel:{
      walk:'assets/hero/v101/marcel-walk-v5b.webp?v=v101-wand-04cf1e2',
      actions:'assets/hero/marcel-side-actions-v5b.webp?v=v5b-wand-20261119',
      /* 2026-11-22: armory/story projection switches to the wand portrait (v7), cut
         from the locked 2026-11-15 full-body reference; the menu keeps its own illustration. */
      portrait:'assets/menu/v5-avatars/marcel-guardian-v7-edge-clean.webp?v=portrait-v7-edge-clean-20261202',
      walkGrid:[3,4],actionGrid:[6,6],walkCell:256,actionCell:128
    },
    kim:{
      walk:'assets/hero/kim-walk-v5b.webp?v=v5b-alpha-20261112',
      actions:'assets/hero/kim-side-actions-v5b.webp?v=v5b-alpha-20261112',
      arrow:'assets/style2-pilot-v1/effects/kim_arrow_atlas.webp?v=pilot1',
      impact:'assets/style2-pilot-v1/effects/kim_impact_atlas.webp?v=pilot1',
      portrait:'assets/menu/v5-avatars/kim-marksman-v6.webp?v=portrait-v6-clean-20261117',
      walkGrid:[3,4],actionGrid:[6,6],walkCell:256,actionCell:128
    }
  };
  for(const entry of Object.values(art)){
    Object.freeze(entry.walkGrid);Object.freeze(entry.actionGrid);Object.freeze(entry);
  }
  globalThis.TD2CanonicalHeroArt=Object.freeze(art);
})();
