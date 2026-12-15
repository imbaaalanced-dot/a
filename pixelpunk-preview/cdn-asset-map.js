/* TD2 CDN pilot map. Opt-in only: enabled with ?td2Cdn=1 during the pilot.
 * Keys are the exact logical asset paths the modules request (before any ?v= suffix).
 * Values are immutable Cloudinary delivery versions; the uploads are byte-identical
 * copies of the GitHub files. The optional compact Heven variants are individual
 * images, not pixel-anchored atlases. On failure asset-manager.js retries locally.
 */
(()=>{'use strict';
  const params=typeof URLSearchParams==='function'?new URLSearchParams(globalThis.location?.search||''):null;
  const enabled=!!params&&params.get('td2Cdn')==='1';
  const compactHeven=enabled&&params.get('td2HevenCompact')==='1';
  const CLOUD='https://res.cloudinary.com/xs5rd7mt/image/upload';
  const MAP=Object.freeze({
    'assets/loading/kim-marcel-loading-v8.webp':{version:'v1795795543'},
    'assets/loading/kim-marcel-loading-v5.webp':{version:'v1795466831'},
    'assets/loading/gate.webp':{version:'v1795466833'},
    'assets/menu/memorial-yard-v4.webp':{version:'v1795466835'},
    'assets/menu/memorial-yard-mobile-v4.webp':{version:'v1795466837'},
    'assets/menu/crest-v4.webp':{version:'v1795466838'},
    'assets/witten-heven/baum1-herbst.webp':{version:'v1795907457',compact:'c_limit,w_768/f_webp'},
    'assets/witten-heven/baum3-tanne.webp':{version:'v1795907453',compact:'c_limit,w_640/f_webp'},
    'assets/witten-heven/baum4-tanne-klein.webp':{version:'v1795907470',compact:'c_limit,w_512/f_webp'},
    'assets/witten-heven/baum5-birke.webp':{version:'v1795907462',compact:'c_limit,w_768/f_webp'},
    'assets/witten-heven/boss-pfeilerwaechter-v1.webp':{version:'v1795907432',compact:'c_limit,w_640/f_webp'},
    'assets/witten-heven/busch-efeu.webp':{version:'v1795907465',compact:'c_limit,w_384/f_webp'},
    'assets/witten-heven/busch-gras.webp':{version:'v1795907497',compact:'c_limit,w_384/f_webp'},
    'assets/witten-heven/gedenkwand-neutral.webp':{version:'v1795907436',compact:'c_limit,w_384/f_webp'},
    'assets/witten-heven/mauer-felsen.webp':{version:'v1795907482',compact:'c_limit,w_512/f_webp'},
    'assets/witten-heven/mauer-gebogen-mitte.webp':{version:'v1795907191',compact:'c_limit,w_512/f_webp'},
    'assets/witten-heven/monument-heven-style2.webp':{version:'v1795907428',compact:'c_limit,w_768/f_webp'},
    'assets/witten-heven/rest-bank-stein.webp':{version:'v1795907195',compact:'c_limit,w_320/f_webp'},
    'assets/witten-heven/rest-busch-gruen.webp':{version:'v1795907199',compact:'c_limit,w_384/f_webp'},
    'assets/witten-heven/rest-felsen-gross.webp':{version:'v1795907485',compact:'c_limit,w_512/f_webp'},
    'assets/witten-heven/rest-felsen-klein.webp':{version:'v1795907493',compact:'c_limit,w_384/f_webp'},
    'assets/witten-heven/rest-kranz.webp':{version:'v1795907204',compact:'c_limit,w_320/f_webp'},
    'assets/witten-heven/rest-laterne.webp':{version:'v1795907439',compact:'c_limit,w_256/f_webp'},
    'assets/witten-heven/rest-pflanzkasten.webp':{version:'v1795907443',compact:'c_limit,w_320/f_webp'},
    'assets/witten-heven/rest-schale-flamme.webp':{version:'v1795907489',compact:'c_limit,w_320/f_webp'}
  });
  function resolve(url){
    const key=String(url).split('?')[0];
    const entry=MAP[key];
    if(!enabled||!entry)return {url,fallback:null};
    const publicId='td2/runtime/'+key.slice('assets/'.length).replace(/\.webp$/,'');
    const transformation=compactHeven&&entry.compact?entry.compact+'/':'';
    return {url:CLOUD+'/'+transformation+entry.version+'/'+publicId+'.webp',fallback:url};
  }
  globalThis.TD2CdnMap=Object.freeze({resolve,enabled});
})();
