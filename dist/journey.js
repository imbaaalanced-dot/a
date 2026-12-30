/* Menu-only view. Gameplay, storage, permissions and inventory writes stay in their controllers. */
(() => {
  'use strict';
  const query = new URLSearchParams(location.search);
  if (globalThis.TD2PixelPunkDemo || query.get('menu')==='classic' || query.has('menu-art')) return;
  const byId = id => document.getElementById(id);
  const flags=window.TD2_LANGUAGE_FLAGS || {};

  globalThis.TD2Journey = function mount(api) {
    const {screen,campaignState,readEndlessRecord,readRestoration}=api;
    const campaign=DenkmalLevels;
    const host=document.createElement('div');
    host.id='journeyHost';
    const shadow=host.attachShadow({mode:'open'});
    const root=document.createElement('div');
    root.id='menu';
    const css=byId('journeyStyle').cloneNode();
    css.media='all';
    css.removeAttribute('id');
    css.onload=()=>{
      screen.classList.add('journey-on');
      screen.removeAttribute('aria-labelledby');
      screen.setAttribute('aria-label','DENKMAL TD2');
    };
    css.onerror=()=>host.remove();
    shadow.append(css,root);
    screen.append(host);
    const images={
      marcel:TD2CanonicalHeroArt.marcel.portrait, kim:TD2CanonicalHeroArt.kim.portrait,
      lion:'assets/menu/portrait-v095/lion.webp?v=journey-1',
      valley:'assets/menu/portrait-v095/ruhr-valley.webp?v=journey-1',
      woods:'assets/menu/level-gallery/menu-background.webp',
      field:'assets/menu/v095-gen/menu-bg-landscape.webp',
      terrain:'assets/menu/v095-gen/worldmap-bg-landscape.webp',
      forge:'assets/menu/v095-gen/inventory-bg-portrait.webp',
      kit:'assets/items/equipment-v2.webp?v=journey-1',
      west:'assets/menu/level-gallery/preview-westhofen.webp?v=journey-1',
      syburg:'assets/hohensyburg/kaiser-wilhelm-links.webp?v=syburg-reiter-20261214',
      kirchende:'assets/kirchende/monument-photo-v2.webp?v=journey-1',
      goethe:DenkmalAssets.levelAssets[6][0],heven:DenkmalAssets.levelAssets[8][0],
      tower:DenkmalAssets.levelAssets[9][0]
    };
    for(const level of TD2LevelGallery.levelMeta) images[level.id]=TD2LevelGallery.imageUrl(level.image);
    let preferences=api.getSettings();

    const t = (de,en) => window.TD2_LANGUAGE === 'de' ? de : en;
    const escapeText = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;')
      .replaceAll('>','&gt;').replaceAll('"','&quot;');
    const localize = value => escapeText(window.TD2_TRANSLATE?.(value) || value);
    const heroName = () => preferences.character === 'kim' ? 'Kim' : 'Marcel';
    const role = id => id === 'kim' ? t('Bogenschützin','Archer') : t('Runenmagier','Rune mage');
    const tabs = () => ({
      journey:t('Reise','Journey'), atlas:'Atlas', heroes:t('Helden','Heroes'),
      armory:t('Rüstkammer','Armory'), options:t('Optionen','Options')
    });
    const stateText = state => ({
      complete:t('Abgeschlossen','Completed'), locked:t('Gesperrt','Locked'), open:t('Verfügbar','Available')
    })[state];
    const journeyTitle = () => t('Kapitelreise','Chapters');
    const endlessTitle = () => t('Endlosmodus','Endless mode');
    const watchTitle = () => t('Wacht beginnen','Begin the Watch');
    const roman = ['I','II','III','IV','V','VI','VII','VIII','IX','X'];
    const chapterTitle = c => t('Kapitel ','Chapter ')+roman[c.index];
    const waveText = c => c.waves+t(' Wellen',' waves');
    const backLabel = () => t('Zurück','Back');
        const picture = (key,cls='') => `<img class="${cls}" data-img="${key}" alt="" decoding="sync">`;
    const primary = (action,text,symbol='shield') =>
      `<button class="gold" data-action="${action}">${icon(symbol)}${text}</button>`;
    const barButton = (action,symbol,text,extra='') =>
      `<button class="row" data-action="${action}">${icon(symbol)}<span>${text}</span>${extra}${icon('right')}</button>`;
    const viewKey = 'td2Menu20';
    let route = history.state?.[viewKey] || {page:'journey'};

    let inventoryTab='gear';
    let developer = api.developer();

    // One stroke weight for icons across the five destinations and their detail pages.
    const drawings = {
      journey:'M5 22V3m0 1c5-5 9 5 15 0v10c-6 5-10-5-15 0M3 22h4',
      atlas:'m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',
      heroes:'m3 13 1-4a8 8 0 0 1 16 0l1 4-2 7-4 2v-8l3-3-6 2-6-2 3 3v8l-4-2zM12 2v7',
      armory:'m3 4 5-2q4 5 8 0l5 2-1 6-2-1-1 10-5 3-5-3L6 9l-2 1zM6 9l6 3 6-3m-6 3v6',
      options:'m10 2 4 0 .7 2.6 2 .9 2.5-1.2 2 3.5-2 1.8v4.8l2 1.8-2 3.5-2.5-1.2-2 .9L14 22h-4l-.7-2.6-2-.9-2.5 1.2-2-3.5 2-1.8V9.6l-2-1.8 2-3.5L7.3 5.5l2-.9ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
      back:'M20 12H4m7-7-7 7 7 7', right:'m9 5 7 7-7 7', down:'m5 9 7 7 7-7',
      waves:'M2 7q2.5 2.5 5 0t5 0 5 0 5 0M2 12q2.5 2.5 5 0t5 0 5 0 5 0M2 17q2.5 2.5 5 0t5 0 5 0 5 0',
      pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
      switch:'M3 7h17l-4-4M21 17H4l4 4',
      shield:'m12 2 8 3v6q0 7-8 11-8-4-8-11V5zM12 6v11m-4-8h8',
      rush:'m3 2 4 1 13 14-3 3L3 6zm11 18 6-6m-2 4 4 4m-9-13 5-6 4-1-1 4-6 6M8 13l-4 4 3 3 4-4m-7-2 6 6m-4-2-4 4',
      endless:'M12 12C3-3-4 19 6 17c5-.5 7-10 12-10 8 0 4 18-6 5Z',
      lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
      check:'m4 12 5 5L20 6',
      book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
      bag:'M4 20V9a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v11H4ZM9 4V2h6v2m-8 9h10v7H7zm0-4h10',
      forge:'m3 2 9 2 9 8-7 7-5-6-7 9m2-18 6 6 5-4M6 7l-4 4 3 3 4-4',
      sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14',
      screen:'M2 4h20v13H2zM12 17v4m-5 0h10',
      camera:'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
      fps:'M2 19h20M5 15V9m7 6V3m7 12V6',
      globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20m-10 10q-9-10 0-20 9 10 0 20',
      save:'M4 3h13l4 4v14H4zM8 3v6h8V3M8 21v-8h9v8',
      dev:'m7 6-5 6 5 6m10-12 5 6-5 6m-3-15-4 18',
      play:'M6 4v16l14-8z'
    };
    const icon = name => '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+drawings[name]+'"/></svg>';

    // Approximate city centres, not the positions of individual memorials.
    // North up, local equirectangular projection at 51.45°N. Labels have separate offsets.
    const centres = {
      Dortmund: [51.5142,7.4653,0,-49],
      Witten: [51.4439,7.3354,0,-49],
      Schwerte: [51.4411,7.5675,-7,-49],
      Herdecke: [51.3998,7.4346,64,-13],
      Wetter: [51.3871,7.3927,-55,13],
      Hattingen: [51.40,7.24,29,25],
      Hemer: [51.3881,7.7715,10,18]
    };
    const planned = ['Hagen','Bochum','Essen','Mülheim','Oberhausen'];
    const places = {
      7:['Das Denkmal an der Reichshofstraße wurde 1928 den 39 Gefallenen Westhofens im Ersten Weltkrieg gewidmet. Über den Stufen ruht ein geflügelter Bronzehelm.',
        'The memorial on Reichshofstraße was dedicated in 1928 to the 39 soldiers from Westhofen who died in the First World War. A winged bronze helmet rests above the steps.'],
      3:['Gegenüber der Dorfkirche steht das 1927 geweihte Ehrenmal für die Toten des Ersten Weltkriegs. Ein Helm krönt den steinernen Pfeiler.',
        'Opposite the village church, a helmet crowns the stone pillar of this memorial. It was dedicated in 1927 to those who died in the First World War.'],
      4:['Das heutige Kirchenschiff entstand von 1756 bis 1759. Auf dem alten Kirchhof erinnert der schlafende Löwe seit 1879 an die Gefallenen dreier Kriege.',
        'The present nave was built between 1756 and 1759. Since 1879, the sleeping lion in the old churchyard has commemorated those who fell in three wars.'],
      5:['Das Kaiser-Wilhelm-Denkmal wurde 1902 eingeweiht. Der Umbau von 1935 bis 1936 gab der Anlage mit dem Reiterstandbild ihre heutige Form.',
        'The Kaiser Wilhelm monument was inaugurated in 1902. The equestrian statue and its surroundings took their present form during the rebuilding of 1935–36.'],
      6:['Im Park an der Goethestraße sitzt ein Soldat zwischen zwei hohen Pfeilern. Hinter ihm schließt eine steinerne Giebelwand den Platz ab.',
        'In the park on Goethestraße, a soldier sits between two tall pillars. A gabled stone wall encloses the space behind him.'],
      8:['Über der Treppe am Hang stehen vier Steinpfeiler mit einem Kreuz. In die Anlage sind Namenstafeln eingelassen. An einem Pfeiler ist die Jahreszahl 1918 zu lesen.',
        'Four stone pillars and a cross rise above the hillside steps. The memorial holds plaques bearing names. One pillar carries the year 1918.'],
      9:['Auf dem Harkortberg in Wetter steht der Aussichtsturm über dem Harkortsee. Über dem hellen Schaft öffnet sich die Turmkrone mit ihren vier kleinen Dächern.',
        'This lookout tower on the Harkortberg in Wetter overlooks Lake Harkort. Four small roofs crown the open gallery above its pale shaft.'],
      11:['Die Burg Blankenstein erhebt sich über dem Ruhrtal bei Hattingen. Der steinerne Turm, die angrenzenden Gebäude und der Burghof prägen das Level.',
        'Blankenstein Castle rises above the Ruhr valley near Hattingen. The stone tower, adjoining buildings and courtyard shape this level.'],
      13:['Auf dem Kirchhof der Stephanus-Kirche erinnert seit 1930 eine dunkle Stele mit Namenstafeln an die Toten beider Weltkriege. Ein barhäuptiger Soldat hält den Stahlhelm vor dem Körper.',
        'In the churchyard of the Stephanus church, a dark stele with name plates has commemorated the dead of both world wars since 1930. A bareheaded soldier holds his steel helmet in front of him.'],
      14:['Zwischen Iserlohner Straße und Lohstraße öffnet sich die geschwungene Bogenwand von 1922 nach Osten. Die erhabene Inschrift mahnt: Die Opfer mahnen, haltet Frieden.',
        'Between Iserlohner Straße and Lohstraße, the curved arc wall of 1922 opens toward the east. Its raised inscription warns: the victims admonish, keep the peace.']
    };
    function point([lat,lon]) {
      return [(lon-7.28)*1080,(51.56-lat)*1735];
    }
    // Simplified course from Schwerte via the Hengsteysee and Harkortsee towards Witten.
    const ruhr = [[51.438,7.62],[51.439,7.59],[51.431,7.575],[51.434,7.555],
      [51.425,7.546],[51.421,7.53],[51.409,7.517],[51.410,7.486],[51.415,7.472],
      [51.405,7.455],[51.398,7.442],[51.394,7.428],[51.389,7.42],[51.382,7.409],
      [51.381,7.393],[51.386,7.379],[51.4,7.376],[51.409,7.36],[51.422,7.353],
      [51.427,7.329],[51.441,7.315],[51.432,7.293],[51.44,7.27]].map(point);
    function atlas(chapters, target) {
      const pins = Object.entries(centres).map(([name,[lat,lon,dx,dy]])=>{
        const local=chapters.filter(c=>c.city===name);
        if (!local.length) return '';
        const [x,y]=name==='Hattingen'?[35,269]:name==='Hemer'?[302,296]:point([lat,lon]); // schematic atlas edge markers for Blankenstein and Hemer
        const current=target.city===name, done=local.every(c=>c.complete);
        const status=current?'current':done?'complete':local.some(c=>c.open)?'open':'locked';
        const label=current?t('Nächstes Ziel','Next destination'):stateText(status);
        return `<button class="pin ${status}" data-city="${name}" aria-label="${name} · ${label}"
          style="left:${x/3.6}%;top:${y/3.52}%;--dx:${dx}px;--dy:${dy}px">
          <i>${icon(status==='locked'?'lock':done?'check':'journey')}</i><b>${name}</b></button>`;
      }).join('');
      return `<div class="atlas">
        <div class="map" role="group" aria-label="${t('Städte an der Ruhr','Cities along the Ruhr')}">
          <svg viewBox="0 0 360 352" aria-hidden="true">
            <defs><path id="river" d="M${ruhr.map(p=>p.join(' ')).join(' L')}"/></defs>
            <use href="#river" stroke="#142529" stroke-width="8"/>
            <use href="#river" stroke="#6da4ad" stroke-width="4"/>
            <text x="295" y="297">Ruhr</text>
            <g transform="translate(46 51)" stroke="#d7bb79">
              <path d="M0 -23 5 -4 17 0 4 4 0 21 -4 4 -17 0 -5 -4Z" fill="#121918"/>
              <path d="M0 -23V0L-5 -4ZM17 0H0L4 -4ZM0 21V0L4 4ZM-17 0H0L-4 4Z" fill="#d7bb79"/>
              <text y="-30" text-anchor="middle" stroke="none">N</text>
            </g>
          </svg>${pins}
        </div>
        <div class="atlas-foot">
          <p>${t('Wähle eine Stadt, um ihre Denkmäler zu erkunden.','Choose a city to explore its monuments.')}</p>
          <button class="row" data-city="${target.city}">${icon('journey')}<span>${target.city} · ${target.name}</span>${icon('right')}</button>
          <h3>${t('Geplant','Planned')}</h3><p>${planned.join(' · ')}</p>
        </div></div>`;
    }

    function chapters() {
      const {open,complete} = campaignState();
      return campaign.route.map((id,index)=>{
        const data = DenkmalCampaign20.chapter(id) || campaign.levels[id];
        const meta = TD2LevelGallery.levelMeta.find(entry=>entry.id===id);
        return {...meta,index,name:id===8?'Witten-Heven':meta.name, open:open[id], complete:complete[id],
          status:complete[id]?'complete':open[id]?'open':'locked', restored:Math.max(0,readRestoration(id)),
          waves:data.lastWave-data.firstWave+1};
      });
    }
    function scene(c,cls='') {
      return `<div class="scene ${cls} place-${c.id}" data-fallback="${c.id}" aria-hidden="true">
        ${picture(images[c.id]?c.id:"valley",'landscape')}
      </div>`;
    }
    function facts(c) {
      return `<div class="facts">${icon('pin')}${c.city}<i></i>${icon('waves')}${waveText(c)}</div>`;
    }
    function progress(list,link) {
      const count=list.filter(c=>c.complete).length;
      const inner=`<span>${link?journeyTitle():t("Verteidigt","Defended")} <b>${count} / ${list.length}</b></span>
        <div class="meter" aria-hidden="true">${list.map(c=>'<i class="'+c.status+'"></i>').join('')}</div>`;
      return link ? `<button class="progress" data-go="chapters">${inner}${icon('right')}</button>` :
        `<div class="progress">${inner}</div>`;
    }
    function heroSwitch() {
      const other=preferences.character==='kim'?'Marcel':'Kim';
      return `<button class="hero-switch" data-action="switch" aria-label="${t('Held wechseln','Switch hero')} · ${heroName()} → ${other}">
        <span class="portrait ${preferences.character}">${picture(preferences.character)}</span>
        <span><strong>${heroName()}</strong><small>${role(preferences.character)}</small></span>
        <span class="switch-label">${icon('switch')}${t('Wechseln','Switch')}</span></button>`;
    }
    function home(list,c) {
      return `<section class="home">
        <div class="vista">${scene(c)}
          ${developer?'<div class="warning">'+t('Entwicklerlauf · Kein Fortschritt','Developer run · No progress')+'</div>':''}
          <div class="caption">
            <div class="eyebrow ornament">${chapterTitle(c)}</div>
            <h1 class="${c.name.length>12?'long':''}">${c.name}</h1>${facts(c)}
          </div>
        </div>
        <div class="controls">
          ${progress(list,true)}
          ${heroSwitch()}
          ${primary('start-'+c.id,c.complete?t('Erneut verteidigen','Defend again'):watchTitle())}
          <div class="modes">
            <button data-go="endless">${icon('endless')}${endlessTitle()}</button>
            <button data-go="rush">${icon('rush')}${t('Denkmal-Ansturm','Monument Rush')}</button>
          </div>
        </div>
      </section>
      ${api.storageWarning()||!campaign.storageAvailable?'<p class="warning" role="status">'+t('Speicher prüfen · Optionen → Spielstand','Check storage · Options → Save data')+'</p>':''}`;
    }
    function cards(list,historyText=false) {
      return `<div class="cards">${list.map(c=>`
        <button class="chapter ${c.status}" data-chapter="${c.id}">
          <div class="card-art">${scene(c)}
            <span class="badge">${icon(c.complete?'check':c.open?'journey':'lock')}${stateText(c.status)}</span>
            <div class="card-caption"><div class="eyebrow">${chapterTitle(c)}</div>
              <h2>${c.name}</h2>${facts(c)}${icon('right')}</div>
          </div>
          <div class="restored">${c.status==='locked'&&list[c.index-1]?t('Freischaltung: zuerst ','Unlock: first defend ')+list[c.index-1].name:t('Restaurierung','Restoration')+' <b>'+c.restored+' / 3</b>'}</div>
          ${historyText?'<p>'+t(...places[c.id])+'</p>':''}
        </button>`).join('')}</div>`;
    }
    function details(list,c) {
      const previous=list[c.index-1];
      return `<section class="detail">
        <div class="vista">${scene(c)}<div class="caption"><div class="eyebrow ornament">${chapterTitle(c)}</div>
        <h1 class="${c.name.length>12?'long':''}">${c.name}</h1>${facts(c)}</div></div>
        <div class="stack">
        ${c.open ? heroSwitch()+primary('start-'+c.id,c.complete?t('Erneut verteidigen','Defend again'):watchTitle()):
          `<div class="notice">${icon('lock')}<div><strong>${stateText('locked')}</strong>
          <p>${t('Verteidige zuerst ','First defend ')}${previous.name}.</p></div></div>`}
        <article><h3>${t('Chronik','Chronicle')}</h3><p>${t(...places[c.id])}</p>
        <p>${t('Restaurierung','Restoration')} · ${c.restored} / 3</p></article></div>
      </section>`;
    }
    function heroes() {
      const kim=preferences.character==='kim';
      return `<div class="heroes">
        <div class="hero-choices">${['marcel','kim'].map(id=>`
          <button data-hero="${id}" aria-pressed="${preferences.character===id}">
            ${picture(id)}<strong>${id==='kim'?'Kim':'Marcel'}</strong>
            <small>${role(id)}</small>${preferences.character===id?icon('check'):''}
          </button>`).join('')}</div>
        <div class="stack">
        <article><h3>${icon('shield')}${t('Kampfprofil','Combat profile')}</h3>
          <p>${kim?t('Kim schießt mit dem Bogen. Ihr Schutzruf trifft Gegner in ihrer Nähe.',
            'Kim fires a bow. Her protective call hits nearby enemies.'):
            t('Marcel kämpft mit dem Runenstab. Sein Seelenruf trifft ein entferntes Ziel und Gegner in dessen Nähe.',
            'Marcel wields a rune staff. His Soul Call hits a distant target and nearby enemies.')}</p></article>
        <article><h3>${icon('book')}${t('Erinnerungen','Memories')}</h3>
          ${api.memories().map(line=>'<blockquote>'+t('„','“')+localize(line)+t('“','”')+'</blockquote>').join('')}</article>
        </div></div>`;
    }
    function armory() {
      const {items,bag,overflow,all}=api.gear();
      const tabs={gear:t('Ausrüstung','Equipment'),bag:t('Rucksack','Backpack'),forge:t('Schmiede','Forge')};
      const slots=Object.keys(DenkmalLoot.slots);
      const labels=t(Object.values(DenkmalLoot.slots),['Weapon','Head','Armor','Gloves','Boots','Amulet','Ring I','Ring II']);
      const gear=inventoryTab==='gear', forge=inventoryTab==='forge';
      const list=gear?items:forge?all:[...bag,...overflow];
      return `<div class="armory"><div class="stack">
        ${heroSwitch()}
        <div class="segments">${Object.entries(tabs).map(([k,label])=>`
          <button data-kit="${k}" aria-pressed="${inventoryTab===k}">${label}</button>`).join('')}</div>
        <h3>${forge?api.getEssence()+t(' Schmiedessenz',' forge essence'):
          gear?t("Angelegt","Equipped"):bag.length+' / '+DenkmalLoot.CAPACITY}</h3>
        ${!list.length?`<article><p>${t('Dein Rucksack ist leer. Sammle Beute während der Wacht.','Your backpack is empty. Collect loot during the watch.')}</p></article>`:''}
        ${list.slice(0,DenkmalLoot.CAPACITY).map(item=>{
          const slot=slots.indexOf(item.slot);
          const upgrade=forge?api.upgradePreview(item.id):null;
          const title=localize(item.name);
          const hint=forge?(upgrade.allowed?upgrade.cost+t(' Essenz',' essence'):localize(upgrade.reason)):labels[slot];
          return `<button class="item" data-item="${escapeText(item.id)}">
            <i style="background-position:${slot%4*100/3}% ${slot<4?0:100}%"></i>
            <span><strong>${title}</strong><small>${hint}</small></span>
            <b>${forge?'+'+item.upgradeRank:icon('right')}</b></button>`;
        }).join('')}
        ${barButton('manage','bag',list.length>DenkmalLoot.CAPACITY?t('Alle Gegenstände','All items')+' ('+list.length+')':t('Sammlung verwalten','Manage collection'))}
      </div></div>`;
    }

    const controls = {
      sound:'menuSoundBtn',volume:'menuVolumeBtn',graphics:'menuGraphicsBtn',
      zoom:'menuZoomBtn',telemetry:'menuTelemetryBtn',fullscreen:'menuFullscreenBtn'
    };
    const onOff=enabled=>enabled?t('An','On'):t('Aus','Off');
    const settings = () => [
      ['sound','sound','Audio',onOff(preferences.sound)],
      ['volume','sound',t('Lautstärke','Volume'),Math.round(preferences.volume*100)+'%'],
      ['graphics','screen',t('Grafik','Graphics'),{auto:'Standard',low:t('Sparmodus','Low'),high:t('Hoch','High')}[preferences.graphics]],
      ['zoom','camera',t('Kamera','Camera'),preferences.zoom==='wide'?t('Weit','Wide'):'Standard'],
      ['telemetry','fps','FPS',onOff(preferences.telemetry)]
    ];
    function mixerPanel(){
      const labels={master:t('Gesamt','Master'),music:t('Musik','Music'),sfx:t('Effekte','Effects'),ambient:t('Atmosphäre','Ambience'),voices:t('Stimmen','Voices')};
      return '<div class="stack">'+Object.entries(labels).map(([bus,label])=>{
        const input=byId('optionsMenu').querySelector('[data-audio-bus="'+bus+'"]');
        return `<label class="row"><span>${label}</span><input type="range" min="0" max="100" data-mix="${bus}" value="${input.value}"><output>${input.value}%</output></label>`;
      }).join('')+'</div>';
    }
    function options() {
      return `<div class="stack options">
        ${settings().map(([key,symbol,label,value])=>barButton('pref-'+key,symbol,label,
          '<b>'+value+'</b>')).join('')}
        ${barButton('mixer','sound',t('Audiomixer','Audio mixer'))}
        ${!byId('menuFullscreenBtn').hidden?barButton('fullscreen','screen',t('Vollbild','Fullscreen'),'<b>'+onOff(!!document.fullscreenElement)+'</b>'):''}
        ${barButton('language','globe',t('Sprache','Language'),'<b>'+t('Deutsch','English')+'</b>')}
        ${barButton('saves','save',t('Spielstand','Save data'))}
        ${barButton('developer','dev',t('Entwickleroptionen','Developer options'))}
        ${barButton('help','book',t('Anleitung','How to play'))}
        <a class="row" href="https://www.youtube.com/@denk-malnach" target="_blank" rel="noopener noreferrer">${icon('play')}YouTube ↗</a>
        <p>${escapeText(byId('menuVersionTop').textContent)}</p>
      </div>`;
    }
    function secondary(page,list) {
      switch(page) {
        case 'endless': {
          const {complete}=campaignState();
          const maps=[...list,devStage(1),devStage(2)].filter(c=>c.id!==11&&(complete[c.id]||developer));
          return `<div class="stack"><article><h3>${icon('endless')}${endlessTitle()}</h3>
            <p>${t('Verteidige ein Denkmal in der Kampagne, um es hier ohne Wellenlimit zu spielen.',
            'Defend a monument in the campaign to play it here with unlimited waves.')}</p></article>
            ${maps.map(c=>barButton('survival-'+c.id,'endless',c.name,'<b>'+t('Rekord ','Best ')+readEndlessRecord(c.id)+'</b>')).join('')}
            ${['campaignPilotBtn','portalNewBtn','portalResumeBtn'].filter(id=>!byId(id).hidden).map(id=>barButton('mode-'+id,'play',escapeText(byId(id).textContent))).join('')}
            ${!maps.length?barButton('chapters','journey',journeyTitle()):''}</div>`;
        }
        case 'rush': return `<div class="rush stack"><article><h2>${t('Denkmal-Ansturm','Monument Rush')}</h2>
          <p>${t('Dein Denkmal wehrt die Gegner selbst ab. Investiere Gold in Technik und Waffen. Ansturm ist ein eigenständiges Spiel.',
          'Your monument fights off enemies automatically. Spend gold on technology and weapons. Rush is a separate game.')}</p></article>
          <a class="gold" href="https://gitlab.com/imbaaalanced/ansturm" target="_blank" rel="noopener noreferrer">${icon('rush')}${t('Zum Projekt','Open project')} ↗</a>
          <a class="row" href="ansturm-save-export.html" target="_blank" rel="noopener noreferrer">${icon('save')}${t('Alten Spielstand sichern','Back up legacy save')} ↗</a></div>`;
        case 'help': return `<div class="stack"><article><h3>${t('Deine erste Wacht','Your first watch')}</h3>
          <p>${t('Tippe auf einen Bauplatz und wähle einen Turm. Dein Held läuft dorthin. Starte die Welle, sobald du bereit bist.',
            'Tap a build pad and choose a tower. Your hero walks there. Start the wave when you are ready.')}</p>
          <p>${t('Bewege deinen Helden mit dem Joystick oder WASD. Er greift automatisch an. Löse den Seelenruf per Touch oder mit F aus.',
          'Move with the joystick or WASD. Your hero attacks automatically. Tap Soul Call or press F to activate it.')}</p></article></div>`;
        case 'mixer': return mixerPanel();
        case 'developer': return `<div class="stack"><article>
          <p>${t('Testläufe geben keine Beute und schalten keine Kapitel frei.','Test runs grant no loot or chapter unlocks.')}</p></article>
          ${barButton('toggleDev','dev',t('Entwicklermodus','Developer mode'),'<b>'+(developer?t('An','On'):t('Aus','Off'))+'</b>')}
          ${developer?Object.keys(campaign.levels).map(id=>barButton('test-'+id,'dev',devStage(Number(id)).name)).join(''):''}</div>`;
      }
    }
    function devStage(id) {
      const meta=TD2LevelGallery.levelMeta.find(entry=>entry.id===id);
      const name=({1:t('Einleitung','Introduction'),2:t('Labyrinth','Maze'),11:t('Burg Blankenstein','Blankenstein Castle'),12:t('Gut Schede – Das Flüstern im Wald','Gut Schede – Whispering Woods')})[id]||meta?.name;
      return {id,name};
    }
    function content() {
      const list=chapters(), current=list.find(c=>c.open&&!c.complete)||list.find(c=>c.open);
      const c=list.find(c=>c.id===route.id);
      const page=route.page;
      switch(page) {
        case 'journey': return home(list,current);
        case 'chapters': return progress(list,false)+cards(list);
        case 'city': return cards(list.filter(c=>c.city===route.city),true);
        case 'atlas': return atlas(list,current);
        case 'chapter': return details(list,c);
        case 'heroes': return heroes();
        case 'armory': return armory();
        case 'options': return options();
        default: return secondary(page,list);
      }
    }
    function render(scroll=0) {
      if (!window.TD2_LANGUAGE || !api.active()) return;
      preferences=api.getSettings();
      developer=api.developer();
      const {page,city,tab}=route;
      const active=tab || page, names=tabs();
      const title=({mixer:t('Audiomixer','Audio mixer'),chapters:journeyTitle(),atlas:t('Ruhrgebiet-Atlas','Ruhr Atlas'),city,chapter:t('Denkmal','Monument'),
        endless:endlessTitle(),rush:t('Ansturm','Rush'),
        developer:t('Entwickleroptionen','Developer options'),
        help:t('Anleitung','How to play')})[page] || names[page];
      const homePage=page==='journey';
      root.innerHTML=`
        <header>
          ${homePage?`<div class="brand menu-wordmark">${picture('lion')}<span>DENKMAL <b>TD2</b></span></div>`:
            `<button data-action="back" aria-label="${backLabel()}">${icon('back')}</button><h1>${title}</h1>`}
          ${homePage?`<button class="language" data-action="language" aria-label="${t('Switch to English','Zu Deutsch wechseln')}">
            ${flags[window.TD2_LANGUAGE]||icon("globe")}${window.TD2_LANGUAGE.toUpperCase()}${icon('switch')}</button>`:'<div></div>'}
        </header>
        <main tabindex="-1">${content()}</main>
        <nav aria-label="${t('Hauptmenü','Main menu')}">${Object.entries(names).map(([id,label])=>
          `<button data-go="${id}" ${active===id?'aria-current="page"':''}>${icon(id)}${label}</button>`
        ).join('')}</nav>`;
      for (const img of root.querySelectorAll('img')) {
        if (img.closest('.cards')) { img.loading='lazy'; img.decoding='async'; }
        img.onerror=()=>{
          const frame=img.closest('.scene');
          if(frame && images[frame.dataset.fallback]) {
            img.className='landscape';
            img.src=images[frame.dataset.fallback];
            delete frame.dataset.fallback;
          } else img.hidden=true;
        };
        img.src=images[img.dataset.img];
      }
      root.querySelector('main').scrollTop=scroll;
    }
    const currentScroll=()=>root.querySelector('main')?.scrollTop||0;
    function saveHistory() {
      history.replaceState({...history.state,[viewKey]:route,scroll:currentScroll()},'');
    }
    function go(page,params={}) {
      if (page==='journey' && route.page!=='journey') return homeRoute();
      if (route.page===page && page in tabs()) { root.querySelector('main').scrollTop=0; return; }
      saveHistory();
      route={page,tab:page in tabs()?page:route.tab||route.page,depth:(route.depth||0)+1,...params};
      history.pushState({[viewKey]:route},'');
      render();
      root.querySelector('main').focus({preventScroll:true});
    }
    function homeRoute() {
      if (route.depth) history.go(-route.depth);
      else render();
    }
    function back() { if (route.depth) history.back(); }
    window.addEventListener('popstate',event=>{
      if (!api.active()) return;
      api.cancelLoad();
      route=event.state?.[viewKey]||{page:'journey'};
      render(event.state?.scroll);
    });
    window.addEventListener('keydown',event=>{
      if (api.active() && route.depth && ['Escape','GoBack','BrowserBack'].includes(event.key)) {
        event.stopPropagation();
        event.preventDefault();
        back();
      }
    },true);
    root.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if (!api.active() || !button || button.disabled) return;
      api.cancelLoad();
      const d=button.dataset;
      if (d.go) return go(d.go==="journey" && route.page==="journey" ? "chapters" : d.go);
      if (d.chapter) return go('chapter',{id:Number(d.chapter)});
      if (d.city) return go('city',{city:d.city});
      if (d.hero) api.chooseCharacter(d.hero);
      if (d.kit) inventoryTab=d.kit;
      if (d.item) return api.manage(inventoryTab==='gear'?'equipment':inventoryTab,d.item);
      if (d.action) {
        const [action,value]=d.action.split('-'), id=Number(value);
        const c=chapters().find(c=>c.id===id);
        switch(action) {
          case 'back': return back();
          case 'language': saveHistory(); return byId('td2LangToggle').click();
          case 'switch': api.chooseCharacter(preferences.character==='kim'?'marcel':'kim'); break;
          case 'start': if (c?.open) api.startGame(id); return;
          case 'survival': if (campaignState().complete[id]||api.developer()) api.startGame(id,'endless'); return;
          case 'test': if (api.developer()&&campaign.levels[id]) api.startGame(id); return;
          case 'mode': if (!byId(value).hidden) byId(value).click(); return;
          case 'toggleDev': byId('menuDeveloperBtn').click(); break;
          case 'pref': byId(controls[value]).click(); break;
          case 'fullscreen': byId(controls.fullscreen).click(); break;
          case 'saves': return api.manage('saves',null,{
            title:t('Spielstand','Save data'),
            hint:t('Sichere deinen Spielstand vor einem Gerätewechsel. Eine Kapitelsicherung enthält nur Freischaltungen. Beim Import bleiben bisherige Freischaltungen erhalten.',
              'Back up your save before changing devices. A chapter backup contains only unlocks. Importing it keeps all existing unlocks.')
          });
          case 'manage': return api.manage(inventoryTab==='gear'?'equipment':inventoryTab);
          default: return go(action);
        }
      }
      const scroll=currentScroll();
      render(scroll);
      const key=Object.keys(d)[0];
      const updated=[...root.querySelectorAll('button')].find(el=>el.dataset[key]===d[key]);
      updated?.focus({preventScroll:true});
    });
    for (const key of ['valley','woods','field','terrain','forge','kit','3','5','6']) {
      root.style.setProperty('--'+key,'url('+images[key]+')');
    }
    root.addEventListener('input',event=>{
      const {mix}=event.target.dataset;
      if (!mix || !api.active()) return;
      const source=byId('optionsMenu').querySelector('[data-audio-bus="'+mix+'"]');
      source.value=event.target.value;
      source.dispatchEvent(new Event('input'));
      event.target.nextElementSibling.textContent=source.value+'%';
    });
    document.addEventListener('fullscreenchange',()=>{if(route.page==='options') render(currentScroll());});
    byId('languageHeading')?.focus();
    if (!history.state?.[viewKey]) saveHistory();
    if (window.TD2_LANGUAGE) render(history.state?.scroll);
    else byId('languageChoice').addEventListener('click',()=>{
      if (window.TD2_LANGUAGE) render();
    });
    return {
      show(){
        render(currentScroll());
        (root.querySelector('.home .gold')||root.querySelector('header button'))?.focus({preventScroll:true});
      },
      reset(){
        route={page:'journey'};
        inventoryTab='gear';
        history.replaceState({...history.state,[viewKey]:route,scroll:0},'');
      }
    };
  };
})();
