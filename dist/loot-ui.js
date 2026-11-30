/* Touch-first inventory presentation. Every write is guarded by the model too. */
(() => {
  'use strict';
  const L=globalThis.DenkmalLoot;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  function icon(slot,large=false,power,item){
    const n=el('span','loot-icon'+(large?' loot-icon-large':''));n.dataset.slot=slot;
    const catalog=globalThis.DenkmalEquipmentCatalog?.templates||{},indices=globalThis.V2ExpansionData?.items||{};
    const id=item?.templateId||(item&&!['bark','roots','splinter','wardlight','grove'].includes(power)?Object.keys(catalog).find(id=>catalog[id].name===item.name):null);
    if(id&&Object.hasOwn(indices,id)){
      const i=indices[id];n.dataset.template=id;n.style.backgroundImage='url(assets/expansion-v2/items.webp?v=expansion2)';n.style.backgroundSize='700% 300%';n.style.backgroundPosition=`${i%7/6*100}% ${Math.floor(i/7)/2*100}%`;
    }else if(['bark','roots','splinter','wardlight','grove'].includes(power)){
      n.dataset.power=power;n.style.backgroundImage=`url(assets/expansion-v2/kirchende-${power}.webp?v=expansion2)`;n.style.backgroundSize='contain';n.style.backgroundPosition='center';
    }
    n.style.backgroundRepeat='no-repeat';n.setAttribute('aria-hidden','true');return n;
  }
  const fmt=(key,value)=>L.statInfo[key].percent?`${Math.round(value*1000)/10} %`:`${Math.round(value*10)/10}`;
  function create(model,{editable,onClose,onImport,getHero=()=>'marcel',onSelectHero}){
    let selected=null,filter='all',sort='rarity',slotFilter='all',query='',searchTimer=null,pending=null,notice='',queuedNotice='',generation=0,ringTarget='ring1',activeTab='bag',lastHero=null,visibleLimit=60;
    const $=id=>document.getElementById(id),root=$('inventoryScreen');
    const can=()=>editable()&&!model.readOnly;
    function button(text,fn,disabled=false,cls='loot-action'){const b=el('button',cls,text);b.type='button';b.disabled=disabled;b.onclick=fn;return b;}
    function act(fn){if(fn()){notice=model.status||'Gespeichert.';}else notice='Aktion nicht möglich. Prüfe den Speicherstatus und die Ausrüstung.';render();}
    function choose(id){selected=id;pending=null;render();if(isMobile())$('lootDetailClose').focus({preventScroll:true});}
    const isMobile=()=>matchMedia('(max-width: 760px)').matches;
    function syncPanels(){
      const mobile=isMobile(),detailOpen=!!selected;
      root.dataset.tab=activeTab;root.dataset.detailOpen=String(detailOpen);
      $('lootDetail').setAttribute('role',mobile&&detailOpen?'dialog':'region');
      $('lootDetail').setAttribute('aria-modal',String(mobile&&detailOpen));
      $('lootEquipmentPanel').hidden=mobile&&activeTab!=='equipment';
      $('lootBagPanel').hidden=activeTab==='forge'||(mobile&&activeTab!=='bag');
      $('lootForgePanel').hidden=activeTab!=='forge';
      for(const tab of ['equipment','bag','forge']){
        const id=tab==='equipment'?'lootEquipmentTab':tab==='bag'?'lootBagTab':'lootForgeTab';
        $(id).setAttribute('aria-selected',String(activeTab===tab));
        $(id).tabIndex=activeTab===tab?0:-1;
      }
      $('lootDetailBackdrop').hidden=!mobile||!detailOpen;
      for(const id of ['lootEquipmentPanel','lootBagPanel','lootForgePanel','lootEquipmentTab','lootBagTab','lootForgeTab','lootExportBtn','lootImportBtn','lootRecoveryBtn','lootPreMigrationBtn'])$(id).inert=mobile&&detailOpen;
    }
    function closeDetail(){
      if(!selected)return false;
      const previous=selected;selected=null;pending=null;render();
      const card=[...root.querySelectorAll('button')].find(n=>n.dataset.itemId===previous&&n.getClientRects().length);
      (card||$(activeTab==='equipment'?'lootEquipmentTab':activeTab==='forge'?'lootForgeTab':'lootBagTab')).focus({preventScroll:true});
      return true;
    }
    function dismiss(){
      if(pending){pending=null;notice='Änderung abgebrochen.';render();return true;}
      return closeDetail();
    }
    function showTab(tab){activeTab=tab;closeDetail();syncPanels();}
    const tabs=['equipment','bag','forge'],tabIds={equipment:'lootEquipmentTab',bag:'lootBagTab',forge:'lootForgeTab'};
    for(const tab of tabs)$(tabIds[tab]).onclick=()=>showTab(tab);
    for(const tab of tabs)$(tabIds[tab]).onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const index=tabs.indexOf(activeTab),next=e.key==='Home'?tabs[0]:e.key==='End'?tabs[tabs.length-1]:tabs[(index+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];showTab(next);$(tabIds[next]).focus();}};
    for(const hero of ['marcel','kim'])$('lootSelect'+(hero==='kim'?'Kim':'Marcel')).onclick=()=>{
      if(!can()||typeof onSelectHero!=='function')return;
      pending=null;selected=null;onSelectHero(hero);render();
    };
    $('lootDetailBackdrop').onclick=closeDetail;
    $('lootDetail').onkeydown=e=>{
      if(!selected||!isMobile())return;
      if(e.key==='Escape'){
        e.preventDefault();e.stopPropagation?.();dismiss();return;
      }
      if(e.key==='Tab'){
        const focusable=[...$('lootDetail').querySelectorAll('button,summary,[tabindex]')].filter(n=>!n.disabled&&n.getClientRects().length);
        if(!focusable.length)return;
        const first=focusable[0],last=focusable[focusable.length-1];
        if(e.shiftKey&&(document.activeElement===first||!focusable.includes(document.activeElement))){e.preventDefault();last.focus();}
        else if(!e.shiftKey&&(document.activeElement===last||!focusable.includes(document.activeElement))){e.preventDefault();first.focus();}
      }
    };
    globalThis.addEventListener?.('resize',syncPanels);
    function activePowers(items){
      const powers={...L.totals(items).powers};
      for(const [winner,loser]of [['echo','ember'],['ash','oath'],['bell','lantern']])if(powers[winner])delete powers[loser];
      return powers;
    }
    function lostPowers(item,slot,view){
      const oldId=view.equipped[slot],before=activePowers(view.items),after=activePowers([...view.items.filter(i=>i.id!==oldId&&i.id!==item.id),item]);
      return Object.keys(before).filter(power=>!after[power]);
    }
    // A new power may suppress an effect in another slot, even if this slot is empty.
    function isStrictUpgrade(item,targetSlot){
      const slot=targetSlot||item.slot;
      const view=model.view(getHero()),worn=view.items.find(x=>x.id===view.equipped[slot]);
      if(view.items.some(i=>i.id===item.id)||lostPowers(item,slot,view).length)return false;
      if(!worn)return Object.values(item.stats).some(v=>Number(v)>0)||!!item.power;
      if(item.id===worn.id)return false;
      if(worn.power&&worn.power!==item.power)return false;
      const keys=Object.keys(L.statInfo);
      return keys.every(k=>(Number(item.stats[k])||0)>=(Number(worn.stats[k])||0)) &&
        (keys.some(k=>(Number(item.stats[k])||0)>(Number(worn.stats[k])||0))|| (!!item.power&&!worn.power));
    }
    function card(item,equipped=false,slot){
      const b=button('',()=>{if(item.slot.startsWith('ring'))ringTarget=slot||item.slot;choose(item.id);},false,'loot-item'+(selected===item.id?' selected':'')+(equipped?' worn':''));
      b.dataset.itemId=item.id;b.dataset.rarity=item.rarity;b.style.setProperty('--rarity',L.rarities[item.rarity].color);b.setAttribute('aria-pressed',String(selected===item.id));
      b.setAttribute('aria-label',`${item.name}, ${L.rarities[item.rarity].label}, ${L.slots[slot||item.slot]}, Stufe ${item.level}${item.favorite?', Favorit':''}${equipped?', angelegt':''}`);
      b.append(icon(slot||item.slot,false,item.power,item),el('strong','',item.name),el('small','',equipped?L.slots[slot]:`ST. ${item.level} · ${L.rarities[item.rarity].label}`));
      const target=slot||(selected===item.id&&item.slot.startsWith('ring')?ringTarget:item.slot);
      if(!equipped&&isStrictUpgrade(item,target)){const up=el('span','loot-upgrade','↑');up.setAttribute('aria-label','Garantierte Verbesserung gegenüber angelegter Ausrüstung');up.title='Bessere Werte ohne Nachteile gegenüber der angelegten Ausrüstung';b.append(up);}
      const users=Object.entries(model.profile.loadouts).filter(([,slots])=>Object.values(slots).includes(item.id)).map(([hero])=>hero==='kim'?'Kim':'Marcel');if(users.length)b.append(el('small','loot-used-by','Angelegt bei '+users.join(' und ')));
      if(item.favorite)b.append(el('span','loot-star','★'));return b;
    }
    function render(){
      const previousFocus=document.activeElement,hadFocus=root.contains(previousFocus),focusId=previousFocus?.id,focusItem=previousFocus?.dataset?.itemId,focusLabel=previousFocus?.textContent;
      if(queuedNotice){notice=queuedNotice;queuedNotice='';}
      if(lastHero!==getHero()){lastHero=getHero();generation++;selected=null;pending=null;}
      if(pending&&pending.revision&&pending.revision!==model.exportJSON())pending=null;
      const kim=getHero()==='kim';
      $('lootHeroTitle').textContent=(kim?'KIM':'MARCEL')+' · DEINE AUSRÜSTUNG';
      $('lootHeroRole').textContent=kim?'DIE TREFFSICHERE':'DER BESCHÜTZER';
      $('lootHeroPortrait').src=globalThis.TD2CanonicalHeroArt?.[getHero()]?.portrait||
        (kim?'assets/menu/v5-avatars/kim-marksman-v6.webp?v=portrait-v6-clean-20261117':'assets/menu/v5-avatars/marcel-guardian-v7.webp?v=portrait-v7-wand-20261122');
      $('lootHeroPortrait').alt=kim?'Kim die Treffsichere':'Marcel der Beschützer';
      /* 2026-11-22 portrait-fit: the frame aspect ratio follows the hero so the
         full figure (bow, legs, wand) fills the frame instead of being cropped. */
      const heroFrame=$('lootHeroPortrait').closest?.('.loot-portrait');
      if(heroFrame)heroFrame.dataset.hero=getHero();
      for(const hero of ['marcel','kim']){
        const picker=$('lootSelect'+(hero==='kim'?'Kim':'Marcel'));
        picker.setAttribute('aria-pressed',String(getHero()===hero));
        picker.disabled=!can()||typeof onSelectHero!=='function';
      }
      const p={...model.profile,...model.view(getHero())},all=p.all,item=all.find(i=>i.id===selected);
      if(selected&&!item)selected=null;
      $('inventoryMode').textContent=editable()?'RÜSTKAMMER · BEREITE DEINE NÄCHSTE WACHT VOR':'BEUTE ANSEHEN · AUSRÜSTUNG IM HAUPTMENÜ WECHSELN';
      $('inventoryClose').textContent=editable()?'ZURÜCK':'ZUR WACHT';
      $('lootSaveState').textContent=model.status||'Automatisch auf diesem Gerät gespeichert';$('lootSaveState').classList.toggle('warning',!!model.status);
      $('lootNotice').textContent=notice;$('forgeEssence').textContent=`${p.essence} SCHMIEDESSENZ`;
      $('lootForgeBalance').textContent=`${p.essence} · VERFÜGBARE SCHMIEDESSENZ`;
      const equipment=$('loadoutSlots');equipment.replaceChildren();
      for(const slot of Object.keys(L.slots)){const i=p.items.find(i=>i.id===p.equipped[slot]);if(i)equipment.append(card(i,true,slot));else{const empty=el('div','loot-empty-slot');empty.append(icon(slot),el('span','',L.slots[slot]));equipment.append(empty);}}
      const stats=L.totals(p.items),summary=$('loadoutStats');summary.replaceChildren();
      for(const [k,v] of Object.entries(stats)){if(k==='powers'||!v)continue;summary.append(el('span','',`+${fmt(k,v)} ${L.statInfo[k].label}`));}
      for(const power of Object.keys(stats.powers))summary.append(el('span','loot-power-summary',L.powers[power].desc));
      $('backpackCount').textContent=`SAMMLUNG: ${all.length} · RUCKSACK: ${p.bag.length} / 30`;
      for(const [winner,loser,label]of [['echo','ember','Nachhall hat Vorrang vor Abendrot.'],['ash','oath','Aschenläufer hat Vorrang vor Steinwacht.'],['bell','lantern','Letzte Glocke hat Vorrang vor Erinnerungslicht.']])if(stats.powers[winner]&&stats.powers[loser])summary.append(el('span','loot-note',label));
      // Loot-Stufe 4 Set-Boni: aktive Familienverbünde des getragenen Helden.
      const setPanel=$('lootSetPanel');
      if(setPanel){
        setPanel.replaceChildren();
        const sets=L.setBonuses?L.setBonuses(p.items):[];
        const worn=sets.filter(s=>s.count>0);
        if(worn.length){
          for(const s of worn){
            const chip=el('span','loot-set-chip'+(Object.keys(s.bonuses).length?' loot-set-ready':''),s.name);
            chip.title=`${s.name}: ${s.count}/${s.max} Teile${Object.keys(s.bonuses).length?' · '+Object.entries(s.bonuses).map(([k,v])=>`+${fmt(k,v)} ${L.statInfo[k].label}`).join(' · '):''}`;
            chip.append(el('small','',`${s.count}/${s.max} Teile`));
            if(Object.keys(s.bonuses).length)chip.append(el('small','',Object.entries(s.bonuses).map(([k,v])=>`+${fmt(k,v)} ${L.statInfo[k].label}`).join(' · ')));
            setPanel.append(chip);
          }
        }else setPanel.append(el('p','loot-note','Familienverbünde: Trage zwei oder drei zusammengehörige Stücke, zum Beispiel die „Wacht", um Set-Boni zu wecken.'));
      }
      // Loot-Stufe 3 Wegweiser: suggested strict upgrades with an explicit confirm.
      const bestPanel=$('lootBestPanel'),bestBtn=$('lootBestBtn'),best=model.suggest(getHero());
      bestPanel.hidden=!editable();
      bestBtn.disabled=!can()||best.steps.length===0;
      bestBtn.textContent=`BESTE AUSRÜSTUNG ANLEGEN · ${best.steps.length} ${best.steps.length===1?'ÄNDERUNG':'ÄNDERUNGEN'}`;
      // Loot-Stufe 3 Garderobe: named equipment sets, applied only after confirmation.
      const presetPanel=$('lootPresetPanel'),presetList=$('lootPresetList'),presetSave=$('lootPresetSave');
      presetPanel.hidden=!editable();
      presetList.replaceChildren();
      const presets=model.presets(getHero());
      presetSave.disabled=!can()||presets.length>=model.maxPresets;
      presetSave.textContent=presets.length>=model.maxPresets?`GARDEROBE VOLL · ${model.maxPresets}/${model.maxPresets}`:'AKTUELLES SET SPEICHERN';
      const ownedIds=new Set(all.map(i=>i.id));
      for(const preset of presets){
        const missing=Object.values(preset.slots).filter(id=>id&&!ownedIds.has(id)).length;
        const row=el('div','loot-preset-row');
        row.append(el('strong','',preset.name),el('small','',`8 Plätze · ${missing?missing+' Funde fehlen in der Sammlung':'vollständig'}`));
        row.append(button('ANLEGEN',()=>{
          if(!can())return;
          pending={message:`Ausrüstungsset „${preset.name}" für ${kim?'Kim':'Marcel'} anlegen? ${missing?missing+' verlorene Funde bleiben frei.':'Dein aktuelles Set wird ersetzt.'}`,run:()=>model.applyPreset(getHero(),preset.id)};
          render();$('lootConfirm').scrollIntoView({block:'nearest'});
        },!can()));
        row.append(button('LÖSCHEN',()=>{
          if(!can())return;
          pending={message:`Ausrüstungsset „${preset.name}" unwiderruflich löschen?`,run:()=>model.deletePreset(getHero(),preset.id)};
          render();$('lootConfirm').scrollIntoView({block:'nearest'});
        },!can()));
        presetList.append(row);
      }
      if(!presets.length)presetList.append(el('p','loot-note','Noch keine Sets. Lege deine Ausrüstung an und speichere sie mit Namen, zum Beispiel „Bosswacht" oder „Endlos".'));
      const bulk=model.salvagePreview(),bulkBtn=$('lootSalvageAllBtn');
      bulkBtn.disabled=!can()||bulk.count===0;
      bulkBtn.textContent=`ZERLEGEN PRÜFEN · ${bulk.count} GEGENSTÄNDE · +${bulk.essence} ESSENZ`;
      const grid=$('inventoryGrid');grid.replaceChildren();
      const visible=all.filter(i=>(!query||[i.name,L.slots[i.slot],L.rarities[i.rarity].label].some(text=>text.toLocaleLowerCase('de-DE').includes(query)))&&(slotFilter==='all'||slotFilter==='rings'&&i.slot.startsWith('ring')||i.slot===slotFilter)&&(filter==='all'||i.rarity===filter||filter==='favorites'&&i.favorite||filter==='upgrades'&&(i.slot.startsWith('ring')?['ring1','ring2'].some(slot=>isStrictUpgrade(i,slot)):isStrictUpgrade(i,i.slot)))).sort((a,b)=>sort==='level'?b.level-a.level:sort==='type'?a.slot.localeCompare(b.slot):L.rarities[b.rarity].rank-L.rarities[a.rarity].rank||b.level-a.level);
      $('lootResultCount').textContent=`${visible.length} von ${all.length} Gegenständen`;
      for(const i of visible.slice(0,visibleLimit))grid.append(card(i));
      if(visible.length>visibleLimit)grid.append(button('WEITERE GEGENSTÄNDE',()=>{visibleLimit+=60;render();}));
      for(let n=visible.length;n<30;n++){const cell=el('div','loot-cell-empty');cell.setAttribute('aria-hidden','true');grid.append(cell);}
      $('lootEmptyHint').textContent=visible.length?'':all.length?'Keine passenden Gegenstände gefunden.':'Besiege Gegner, um neue Ausrüstung zu finden. Bosse hinterlassen epische oder legendäre Beute.';
      const overflow=$('lootOverflow');overflow.replaceChildren();overflow.hidden=!p.overflow.length;
      if(p.overflow.length){overflow.append(el('h3','',`ÜBERLAUF · ${p.overflow.length} GEGENSTÄNDE`),el('p','','Deine Funde bleiben erhalten. Freie Rucksackplätze werden automatisch aufgefüllt.'));overflow.append(el('p','','Auch Gegenstände im Überlauf erscheinen in der Liste und können gefiltert werden.'));}

      const detail=$('lootDetail');detail.replaceChildren();
      if(item)renderDetail(detail,item,p);else detail.append(el('p','eyebrow','GEGENSTANDSDETAILS'),el('div','loot-detail-empty','◈'),el('h3','','Wähle einen Fund'),el('p','','Vergleiche seine Werte mit deiner Ausrüstung. Neue Beute wirkt erst, wenn du sie im Hauptmenü anlegst.'));
      syncPanels();
      $('lootImportBtn').disabled=!editable();if($('lootChapterImportBtn'))$('lootChapterImportBtn').disabled=!editable();$('lootRecoveryBtn').hidden=!model.recoveryAvailable;$('lootPreMigrationBtn').hidden=!model.exportPreMigration();
      const confirmation=$('lootConfirm');confirmation.replaceChildren();confirmation.hidden=!pending;
      if(pending){if(!pending.revision){pending.revision=model.exportJSON();pending.hero=getHero();}confirmation.append(el('p','',pending.message),button('BESTÄTIGEN',()=>{if(!pending||pending.hero!==getHero()||pending.revision!==model.exportJSON()){pending=null;notice='Auswahl geändert. Bitte erneut prüfen.';render();return;}const f=pending.run;pending=null;act(f);},!editable()),button('ABBRECHEN',()=>{pending=null;render();}));}
      if(hadFocus&&!root.contains(previousFocus)){
        const controls=[...root.querySelectorAll('button,select,input')].filter(n=>!n.disabled&&!n.hidden&&!n.closest?.('[inert]')&&n.getClientRects().length);
        const next=controls.find(n=>focusId&&n.id===focusId)||controls.find(n=>focusItem&&n.dataset.itemId===focusItem)||controls.find(n=>focusLabel&&n.textContent===focusLabel)||controls.find(n=>n.dataset.itemId===selected)||$('inventoryClose');
        next.focus({preventScroll:true});
      }
      // Destructive confirmations start on the safe action, not on "Bestätigen".
      if(pending&&confirmation.children[2]&&!confirmation.contains(document.activeElement))confirmation.children[2].focus({preventScroll:true});
    }
    function renderDetail(detail,i,p){
      const worn=Object.values(p.equipped).includes(i.id),slot=worn?Object.keys(p.equipped).find(k=>p.equipped[k]===i.id):i.slot.startsWith('ring')?ringTarget:i.slot;
      const usedBy=Object.entries(p.loadouts).filter(([,slots])=>Object.values(slots).includes(i.id)).map(([hero])=>hero==='kim'?'Kim':'Marcel');
      const old=p.items.find(x=>x.id===p.equipped[slot]);detail.style.setProperty('--rarity',L.rarities[i.rarity].color);
      const header=el('header','loot-detail-header');header.append(el('p','eyebrow','GEGENSTAND VERGLEICHEN'));
      const close=button('SCHLIESSEN',closeDetail,false,'loot-action loot-detail-close');close.id='lootDetailClose';header.append(close);detail.append(header);
      detail.append(el('p','loot-rarity',`${L.rarities[i.rarity].label} · ${L.slots[slot]} · STUFE ${i.level}`));
      const comparison=el('div','loot-comparison');
      for(const [label,item] of [['Angelegt',old],['Auswahl',i]]){
        const panel=el('section','loot-compare-card');panel.append(el('p','loot-compare-label',label));
        if(item){panel.style.setProperty('--rarity',L.rarities[item.rarity].color);panel.append(icon(item.slot,true,item.power,item),el('h3','loot-item-title',item.name),el('small','',L.rarities[item.rarity].label+' · Stufe '+item.level));}
        else panel.append(icon(slot,true),el('h3','', 'Freier Platz'));
        comparison.append(panel);
      }
      detail.append(comparison);
      detail.append(el('p','loot-origin',i.source?`${i.source.kind==='enemy'?'Gegnerfund':'Bossbeute'} · Karte ${i.source.mapId} · Welle ${i.source.wave}`:'Vorhandene Ausrüstung'),el('p','loot-rank',`Schmiedestufe ${i.upgradeRank} / 3`));
      if(usedBy.length)detail.append(el('p','loot-used-by','Angelegt bei '+usedBy.join(' und ')));
      if(worn)detail.append(el('p','loot-tag','ANGELEGT'));
      if(i.slot.startsWith('ring')&&!worn){const group=el('div','loot-ring-choice');for(const target of ['ring1','ring2']){const b=button(L.slots[target],()=>{ringTarget=target;render();},false);b.setAttribute('aria-pressed',String(slot===target));group.append(b);}detail.append(group);}
      const table=el('table','loot-comparison-table');table.append(el('caption','', 'Werte im Vergleich'));
      const head=el('thead',''),labels=el('tr','');for(const text of ['Wert','Angelegt','Auswahl','Änderung']){const th=el('th','',text);th.setAttribute('scope','col');labels.append(th);}head.append(labels);table.append(head);
      const body=el('tbody','');
      for(const k of Object.keys(L.statInfo)){
        const value=i.stats[k]||0,previous=old?.stats[k]||0;if(!value&&!previous)continue;
        const diff=Math.round((value-previous)*1000)/1000,row=el('tr',''),label=el('th','',L.statInfo[k].label);label.setAttribute('scope','row');
        row.append(label,el('td','',fmt(k,previous)),el('td','',fmt(k,value)),el('td',diff>0?'positive':diff<0?'negative':'neutral',`${diff>0?'↑ +':diff<0?'↓ ':''}${fmt(k,diff)}`));body.append(row);
      }
      table.append(body);detail.append(table);
      if(i.power)detail.append(el('p','loot-special',`${L.powers[i.power].name}: ${L.powers[i.power].desc}`));
      if(!worn&&old?.power&&old.power!==i.power)detail.append(el('p','negative',`Entfällt: ${L.powers[old.power].desc}`));
      if(!worn)for(const power of lostPowers(i,slot,p))if(power!==old?.power)detail.append(el('p','negative',`Entfällt durch Vorrang: ${L.powers[power].name} · ${L.powers[power].desc}`));
      const actions=el('div','loot-detail-actions'),core=el('div','loot-core-actions');
      core.append(button(worn?'ABLEGEN':'ANLEGEN',()=>act(()=>worn?model.unequip(Object.keys(p.equipped).find(k=>p.equipped[k]===i.id),getHero()):model.equip(i.id,slot,getHero())),!can(),'loot-action loot-primary'));
      core.append(button(i.favorite?'★ FAVORIT ENTFERNEN':'☆ FAVORISIEREN',()=>act(()=>model.favorite(i.id)),!can()));
      const locked=!can()||usedBy.length>0||i.favorite;
      core.append(button(`RECYCELN · +${model.salvageValue(i)}`,()=>{pending={message:`${i.name} unwiderruflich für ${model.salvageValue(i)} Schmiedessenz recyceln?`,run:()=>model.salvage(i.id)};render();$('lootConfirm').scrollIntoView({block:'nearest'});},locked));
      ['lootEquipAction','lootFavoriteAction','lootRecycleAction'].forEach((id,index)=>core.children[index].id=id);
      actions.append(core);detail.append(actions);
      const preview=model.upgradePreview(i.id),forge=el('details','loot-forge');
      const improve=button(`VERBESSERN · ${preview.cost} ESSENZ`,()=>{pending={message:`${i.name} auf Schmiedestufe ${preview.nextRank} für ${preview.cost} Essenz verbessern?`,run:()=>model.upgrade(i.id)};render();$('lootConfirm').scrollIntoView({block:'nearest'});},locked||!preview.allowed);improve.id='lootUpgradeAction';
      forge.append(el('summary','','Gezielt verbessern'),el('p','',preview.reason||`Nächste Schmiedestufe: ${preview.nextRank} / 3`));
      for(const key of Object.keys(i.stats))forge.append(el('p','loot-forge-value',`${L.statInfo[key].label}: ${fmt(key,i.stats[key])} → ${fmt(key,preview.stats[key])}`));
      forge.append(improve);detail.append(forge,el('p','loot-note',!editable()?'Während der Wacht bleibt deine Ausrüstung fest. Wechsle im Hauptmenü.':usedBy.length?'Zum Verbessern oder Recyceln bei beiden Helden ablegen.':i.favorite?'Favoriten sind vor Recycling und Verbessern geschützt.':'Schmiedessenz bleibt dauerhaft und ist getrennt von der Kampfessenz.'));
    }
    function download(text,name){if(!text)return;const blob=new Blob([text],{type:'application/json'}),url=URL.createObjectURL(blob),a=el('a','');if(blob.size>15000000){notice='Export überschreitet die Importgrenze von 15 MB. Vor erneutem Import Sammlung verkleinern.';render();}a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
    function filterChanged(){selected=null;pending=null;visibleLimit=60;render();}
    $('lootSlotFilter').onchange=e=>{slotFilter=e.target.value;filterChanged();};
    $('lootFilter').onchange=e=>{filter=e.target.value;filterChanged();};
    $('lootSort').onchange=e=>{sort=e.target.value;filterChanged();};
    $('lootSearch').oninput=e=>{
      const next=String(e.target.value||'').trim().toLocaleLowerCase('de-DE');
      if(searchTimer!==null)globalThis.clearTimeout?.(searchTimer);
      searchTimer=setTimeout(()=>{searchTimer=null;query=next;filterChanged();},150);
    };
    $('lootClearFilters').onclick=()=>{
      if(searchTimer!==null){globalThis.clearTimeout?.(searchTimer);searchTimer=null;}
      query='';filter='all';slotFilter='all';sort='rarity';
      $('lootSearch').value='';$('lootFilter').value='all';$('lootSlotFilter').value='all';$('lootSort').value='rarity';
      filterChanged();
    };
    $('lootSalvageAllBtn').onclick=()=>{
      if(!can())return;
      const preview=model.salvagePreview();if(!preview.count)return;
      pending={message:`${preview.count} nicht favorisierte Gegenstände aus Rucksack und Überlauf unwiderruflich für insgesamt ${preview.essence} Schmiedessenz recyceln? Angelegte Gegenstände und Favoriten bleiben erhalten.`,run:()=>model.salvageAll()};
      render();$('lootConfirm').scrollIntoView({block:'nearest'});
    };
    $('lootBestBtn').onclick=()=>{
      if(!can())return;
      const s=model.suggest(getHero());
      if(!s.steps.length){notice='Keine garantierte Verbesserung im Rucksack gefunden.';render();return;}
      const lines=s.steps.map(step=>`${L.slots[step.slot]}: ${model.find(step.from)?.name??'Leer'} → ${model.find(step.to)?.name}`).join(' · ');
      pending={message:`${s.steps.length} ${s.steps.length===1?'empfohlene Änderung anlegen':'empfohlene Änderungen anlegen'}? ${lines} Jede Änderung ist eine garantierte Verbesserung: kein Wert wird schlechter, keine Kraft geht verloren.`,run:()=>model.equipBest(getHero())};
      render();$('lootConfirm').scrollIntoView({block:'nearest'});
    };
    $('lootPresetSave').onclick=()=>{
      if(!can())return;
      const input=$('lootPresetName');
      if(model.savePreset(getHero(),input.value))input.value='';
      else notice='Set nicht gespeichert: Namen mit 1-24 Zeichen angeben oder Garderobe ist voll.';
      render();
    };
    $('lootConfirm').onkeydown=e=>{
      if(!pending)return;
      if(e.key==='Escape'){
        e.preventDefault();e.stopPropagation?.();pending=null;notice='Änderung abgebrochen.';render();return;
      }
      if(e.key==='Tab'){
        const actions=$('lootConfirm').children.filter?$('lootConfirm').children.filter(n=>n.tagName==='button'):[...$('lootConfirm').querySelectorAll('button')];
        const first=actions[0],last=actions[actions.length-1];
        if(!first)return;
        if(e.shiftKey&&(document.activeElement===first||!actions.includes(document.activeElement))){e.preventDefault();last.focus();}
        else if(!e.shiftKey&&(document.activeElement===last||!actions.includes(document.activeElement))){e.preventDefault();first.focus();}
      }
    };
    $('lootExportBtn').onclick=()=>download(model.exportJSON(),'Denkmal-TD-Spielstand.json');
    $('lootPreMigrationBtn').onclick=()=>download(model.exportPreMigration(),'Denkmal-TD-vor-Ausrustungswechsel.json');
    $('lootRecoveryBtn').onclick=()=>download(model.exportRecovery(),'Denkmal-TD-Rohsicherung.json');
    $('lootImportBtn').onclick=()=>{if(editable())$('lootImportFile').click();};
    $('lootChapterExportBtn').onclick=()=>{download(globalThis.DenkmalLevels?.exportChapters?.(),'Denkmal-TD-Kapitel.json');if(!queuedNotice)queuedNotice='Kapitelfortschritt exportiert. Die Datei enthält nur die acht Kapitelfreischaltungen.';};
    $('lootChapterImportBtn').onclick=()=>{if(editable())$('lootChapterImportFile').click();};
    $('lootChapterImportFile').onchange=async e=>{
      const file=e.target.files?.[0],token=generation;e.target.value='';
      if(!file||!editable())return;
      try{
        if(file.size>100000)throw Error('Datei ist zu groß.');
        const text=await file.text();
        if(token!==generation||!editable())return;
        const chapters=globalThis.DenkmalLevels?.readChapterExport?.(text);
        if(!chapters){notice='Import abgelehnt: beschädigte Datei oder falsches Kapitelformat.';render();return;}
        const count=Object.values(chapters).filter(Boolean).length;
        pending={message:`Kapitelfortschritt aus Datei übernehmen? Die Datei schaltet ${count} von 8 Kapiteln frei. Bereits freigeschaltete Kapitel bleiben erhalten; nichts wird gesperrt.`,run:()=>{
          const result=globalThis.DenkmalLevels.importChapters(text);
          if(result.ok){
            queuedNotice=result.status==='merged'?`Kapitelfortschritt übernommen: ${count} freigeschaltete Kapitel aus der Datei. Das Menü zeigt die Freischaltungen, sobald du die Rüstkammer schließt.`:'Keine neuen Freischaltungen: Dein Kapitelfortschritt ist bereits mindestens so weit.';
            return true;
          }
          queuedNotice=result.status==='conflict'?'Import nicht gespeichert: Der Kapitelfortschritt wurde in einem anderen Tab geändert oder der Speicher blockiert. Bitte neu laden.':'Import abgelehnt: beschädigte Datei oder falsches Kapitelformat.';
          return false;
        }};
        notice='';render();$('lootConfirm').scrollIntoView({block:'nearest'});
      }catch{notice='Import abgelehnt: beschädigte Datei oder falsches Kapitelformat.';render();}
    };
    $('lootImportFile').onchange=async e=>{const file=e.target.files?.[0],token=generation;e.target.value='';if(!file||!editable())return;try{if(file.size>15000000)throw Error('Datei ist zu groß.');const text=await file.text();if(token!==generation||!editable())return;const p=model.validateImport(text);pending={message:`Sicherung mit ${p.owned.length} Gegenständen übernehmen? Sie ersetzt deine aktuelle Sammlung. Exportiere diese bei Bedarf zuerst.`,run:()=>{const ok=model.importJSON(text);if(ok)onImport();return ok;}};notice='';}catch{notice='Import abgelehnt: beschädigte Datei oder falsches Spielstandformat.';}render();$('lootConfirm').scrollIntoView({block:'nearest'});};
    $('inventoryClose').onclick=()=>{if(selected)closeDetail();onClose();};
    return {render,closeDetail,dismiss,close(){generation++;selected=null;pending=null;notice='';syncPanels();}};
  }
  globalThis.DenkmalLootUI={create};
})();
