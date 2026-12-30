// Pals the person already has, by pal id. Saved in the browser and shared by every tool.
window.Owned = (() => {
  const STORAGE_KEY = "pal-utils.owned";
  let ids = new Set();
  try { ids = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY)) || []); } catch { /* storage unavailable or damaged */ }
  // Forget ids that are no longer in the data
  const known = new Set(window.PAL_DATA.pals.map((p) => p[0]));
  for (const id of ids) if (!known.has(id)) ids.delete(id);
  return {
    get size() { return ids.size; },
    has: (id) => ids.has(id),
    set(id, owned) {
      if (owned) ids.add(id); else ids.delete(id);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids])); } catch { /* storage unavailable */ }
    },
  };
})();
