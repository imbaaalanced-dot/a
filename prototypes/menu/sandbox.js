// The original i18n script runs outside this scope. All game writes stay in memory.
// Carry the overlay across the native language toggle's single page reload.
const handoff = 'td2-menu-preview-language';
let changes = new Map();
try {
  const prior = sessionStorage.getItem(handoff);
  sessionStorage.removeItem(handoff);
  if (prior) changes = new Map(JSON.parse(prior));
} catch {}
const localStorage = {
  getItem(key) {
    if (changes.has(key)) return changes.get(key);
    try { return window.localStorage.getItem(key); } catch { return null; }
  },
  setItem(key, value) { changes.set(key, String(value)); },
  removeItem(key) { changes.set(key, null); }
};
function changeLanguage() {
  try { sessionStorage.setItem(handoff, JSON.stringify([...changes])); } catch {}
  document.getElementById('td2LangToggle').click();
}
