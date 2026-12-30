// Language for every tool: English by default, Portuguese if the person picks it.
window.Language = (() => {
  const STORAGE_KEY = "pal-utils.language";
  let current = "en";
  try { if (localStorage.getItem(STORAGE_KEY) === "pt") current = "pt"; } catch { /* storage unavailable */ }
  return {
    get current() { return current; },
    set(next) {
      current = next === "pt" ? "pt" : "en";
      try { localStorage.setItem(STORAGE_KEY, current); } catch { /* storage unavailable */ }
    },
    // Fills the page elements that have data-text (content) and data-label (aria-label)
    apply(texts) {
      const t = texts[current];
      document.documentElement.lang = current === "pt" ? "pt-BR" : "en";
      document.title = t.title;
      for (const e of document.querySelectorAll("[data-text]")) e.textContent = t[e.dataset.text];
      for (const e of document.querySelectorAll("[data-label]")) e.setAttribute("aria-label", t[e.dataset.label]);
    },
  };
})();
