// Palworld 1.1 breeding rules. Used by every tool in this folder.
window.Breeding = (() => {
  const { PAL_DATA } = window;
  const pals = PAL_DATA.pals.map((p, i) => ({
    i, id: p[0], nameEn: p[1], namePt: PAL_DATA.namesPt[p[0]] || p[1],
    get name() { return window.Language.current === "pt" ? this.namePt : this.nameEn; },
    number: p[2], power: p[3], priority: p[4],
    candidate: !!p[5], minLevel: p[6], maxLevel: p[7], elements: p[8],
  }));
  const pairKey = (a, b) => (a < b ? a * 1000 + b : b * 1000 + a);

  // Special recipes. Most work with any gender; a few depend on it.
  const recipes = new Map();
  for (const [a, b, child, g] of PAL_DATA.recipes) {
    const k = pairKey(a, b);
    if (!recipes.has(k)) recipes.set(k, []);
    recipes.get(k).push({ a, b, child, genders: g || null });
  }

  // Child by breeding power: the candidate closest to the average, then the highest
  // priority, then game table order (the list is already in that order).
  const candidates = pals.filter((p) => p.candidate);
  const byTarget = new Map();
  function childByPower(target) {
    if (byTarget.has(target)) return byTarget.get(target);
    let best = candidates[0];
    for (const c of candidates) {
      const d = Math.abs(c.power - target) - Math.abs(best.power - target);
      if (d < 0 || (d === 0 && c.priority > best.priority)) best = c;
    }
    byTarget.set(target, best.i);
    return best.i;
  }

  // Results of a pair: [{ a, b, child, genders }]. genders is "FM" or "MF" (parent a, parent b) or null.
  function childrenOf(a, b) {
    const r = recipes.get(pairKey(a, b));
    if (r) return r;
    const target = Math.floor((pals[a].power + pals[b].power + 1) / 2);
    return [{ a, b, child: childByPower(target), genders: null }];
  }

  const byChild = pals.map(() => []);
  for (let a = 0; a < pals.length; a++)
    for (let b = a; b < pals.length; b++)
      for (const r of childrenOf(a, b)) byChild[r.child].push(r);

  return { pals, childrenOf, combinationsFor: (child) => byChild[child] };
})();
