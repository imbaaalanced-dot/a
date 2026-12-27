/* TD2 HUD — contextual controls for a build pad or an existing tower. */
globalThis.DenkmalTouchContext=(()=>{
  function create(root,actions){
    const title=root.querySelector('.touch-context-title');
    const options=root.querySelector('.touch-context-options');
    const closeButton=root.querySelector('.touch-context-close');
    let open=false, selectedTower=null;
    function close(){
      open=false;
      selectedTower=null;
      root.hidden=true;
      root.classList.add('hidden');
      root.setAttribute('aria-hidden','true');
      options.replaceChildren();
    }
    function createOption(entry,primary){
      const button=document.createElement('button');
      button.type='button';
      button.textContent=entry.label;
      button.disabled=entry.enabled===false;
      if(entry.kind)button.dataset.tower=entry.kind;
      if(primary)button.classList.add('context-primary');
      // Only a new press on this option may buy or modify a tower.
      // A compatibility click from the tap that opened the panel has no
      // corresponding pointerdown on this newly created button.
      let pressed=false;
      button.onpointerdown=()=>{pressed=true;};
      button.onpointercancel=()=>{pressed=false;};
      button.onclick=event=>{
        if(event?.isTrusted&&event.detail>0&&!pressed)return;
        pressed=false;
        if(!actions.isPlaying()){close();return;}
        if(entry.run()!==false)close();
      };
      return button;
    }
    function show(heading,entries,layout){
      if(!actions.isPlaying()){close();return false;}
      title.textContent=heading;
      options.replaceChildren();
      if(layout&&layout.primary){
        for(const [index,entryIndex] of layout.primary.entries()){
          options.appendChild(createOption(entries[entryIndex],index===0));
        }
        const details=document.createElement('details');
        details.className='context-more';
        const summary=document.createElement('summary');
        summary.textContent=layout.moreLabel;
        const more=document.createElement('div');
        more.className='context-more-options';
        entries.forEach((entry,index)=>{
          if(!layout.primary.includes(index))more.appendChild(createOption(entry,false));
        });
        details.append(summary,more);
        options.appendChild(details);
      }else{
        for(const entry of entries)options.appendChild(createOption(entry,false));
      }
      open=true;
      root.hidden=false;
      root.classList.remove('hidden');
      root.setAttribute('aria-hidden','false');
      return true;
    }
    function openBuild(slot,types,heading='TURM BAUEN'){
      selectedTower=null;
      show(heading,types.map(t=>({
        kind:t.kind,label:`${t.label} · ${t.cost}`,enabled:t.enabled,
        run:()=>{
          if(!actions.canBuild(slot,t.kind)){close();return false;}
          return actions.build(slot,t.kind);
        }
      })));
    }
    function openTower(tower,entries,layout){
      if(show(layout?.heading||'TURM VERWALTEN',entries.map(a=>({
        label:a.label,enabled:a.enabled,run:()=>a.run(tower)
      })),layout))selectedTower=tower;
    }
    closeButton.onclick=close;
    close();
    return {openBuild,openTower,close,isOpen:()=>open,target:()=>selectedTower};
  }
  return {create};
})();
