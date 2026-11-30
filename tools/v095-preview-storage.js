/* Preview-only bootstrap, injected by prepare-v095-preview.cjs before app scripts.
 * Separate data on the shared Pages origin; never reads or seeds live save keys. */
(() => {
 'use strict';
 const namespace='td2-preview-v095:';
 try {
  const storage=window.localStorage;
  const keys=()=>Array.from({length:storage.length},(_,i)=>storage.key(i)).filter(k=>k?.startsWith(namespace));
  const isolated={
   getItem:key=>storage.getItem(namespace+String(key)),
   setItem:(key,value)=>storage.setItem(namespace+String(key),String(value)),
   removeItem:key=>storage.removeItem(namespace+String(key)),
   clear:()=>keys().forEach(k=>storage.removeItem(k)),
   key:index=>keys()[index]?.slice(namespace.length)??null,
   get length(){return keys().length;}
  };
  Object.defineProperty(window,'localStorage',{value:isolated,configurable:true});
 } catch {
  // Fail closed: never let the preview fall through to live localStorage.
  Object.defineProperty(window,'localStorage',{get(){throw new Error('Vorschau-Speicher nicht verfügbar');},configurable:true});
 }
})();
