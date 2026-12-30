// Short breeding path. Used by every tool in this folder.
window.BreedingPath = (() => {
  const { pals, childrenOf, combinationsFor } = window.Breeding;
  const STEP = 10000; // one capture or one breeding; the capture levels below it only break ties

  // A pal obtained once can be reused, so the cost of a pal is the total weight of the distinct pals in its
  // recipe. Dijkstra over pairs: once a pal is settled, pair it with every pal settled before it.
  // This is a very good approximation, not a guaranteed minimum (sharing makes the exact problem much harder).
  // With shared = false, repeated pals are paid for every time; it finds a better path in a few cases.
  function solve(startCost, blocked, shared) {
    const cost = pals.map((p) => (blocked.has(p.i) ? Infinity : startCost(p.i)));
    const weight = [...cost], via = pals.map(() => null), needs = pals.map((p) => new Set([p.i]));
    const settled = [], done = new Set(blocked);
    const pairCost = (a, b) => {
      if (!shared) return cost[a] + cost[b];
      let total = cost[a];
      for (const i of needs[b]) if (!needs[a].has(i)) total += weight[i];
      return total;
    };
    for (;;) {
      let u = -1;
      for (let i = 0; i < pals.length; i++) if (!done.has(i) && cost[i] < (u < 0 ? Infinity : cost[u])) u = i;
      if (u < 0) return { cost, via, pairCost };
      done.add(u); settled.push(u);
      if (via[u]) { weight[u] = STEP; needs[u] = new Set([u, ...needs[via[u].a], ...needs[via[u].b]]); }
      for (const v of settled) {
        const total = pairCost(u, v) + STEP;
        for (const r of childrenOf(u, v)) if (!done.has(r.child) && total < cost[r.child]) { cost[r.child] = total; via[r.child] = r; }
      }
    }
  }

  // Tree { p, a, b, g } for the target, or null. The target and the pals in `exclude` are never used as parents.
  // Each pal is bred only once in the tree; where it appears again it is left without parents.
  function search(target, startCost, exclude) {
    let best = null;
    for (const shared of [true, false]) {
      const { cost, via, pairCost } = solve(startCost, new Set([...exclude, target]), shared);
      let recipe = null, recipeCost = Infinity;
      for (const r of combinationsFor(target)) {
        if (cost[r.a] === Infinity || cost[r.b] === Infinity) continue;
        const total = pairCost(r.a, r.b);
        if (total < recipeCost) { recipeCost = total; recipe = r; }
      }
      if (!recipe) return null;
      // Breadth first, so the copy that keeps its parents is the one closest to the top
      const tree = { p: target, a: null, b: null, g: null }, queue = [[tree, recipe]], seen = new Set([target]);
      let total = 0;
      while (queue.length) {
        const [n, r] = queue.shift();
        total += STEP; n.g = r.genders;
        for (const side of ["a", "b"]) {
          const i = r[side]; n[side] = { p: i, a: null, b: null, g: null };
          if (seen.has(i)) continue;
          seen.add(i);
          if (via[i]) queue.push([n[side], via[i]]); else total += startCost(i);
        }
      }
      if (!best || total < best.total) best = { tree, total };
    }
    return best.tree;
  }

  // Fewest steps (captures + breedings) from the owned pals plus wild pals up to maxLevel; 0 means owned only.
  // Returns { tree } or { neededLevel }: the lowest capture level that works, or null if none does.
  function find(target, { owned, maxLevel, exclude = [] }) {
    const upTo = (max) => search(target, (i) => {
      const level = pals[i].minLevel;
      return owned(i) ? 0 : level != null && level <= max ? STEP + level : Infinity;
    }, exclude);
    const tree = upTo(maxLevel);
    if (tree) return { tree };
    const levels = [...new Set(pals.map((p) => p.minLevel))].filter((l) => l != null && l > maxLevel).sort((a, b) => a - b);
    if (!levels.length || !upTo(levels.at(-1))) return { neededLevel: null };
    let low = 0, high = levels.length - 1;
    while (low < high) { const mid = (low + high) >> 1; if (upTo(levels[mid])) high = mid; else low = mid + 1; }
    return { neededLevel: levels[low] };
  }

  return { find };
})();
