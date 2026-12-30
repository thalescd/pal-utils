(() => {
  const { pals, combinationsFor, childrenOf } = window.Breeding;
  const T = () => window.TREE_TEXT[window.Language.current];
  const $ = (id) => document.getElementById(id);
  const area = $("area"), stage = $("stage"), nodes = $("nodes"), lines = $("lines"), list = $("list"), search = $("search");
  const COLORS = { Fire: "#f2683f", Water: "#4aa3ea", Leaf: "#74bd4b", Electricity: "#f4cd3c", Ice: "#a3e3ee", Earth: "#bd8a58", Dark: "#8a5a9e", Dragon: "#7a72e6", Normal: "#dcd2c4" };
  const COL_W = 128, ROW_H = 176, NODE_W = 116, NODE_H = 130;
  const STORAGE_KEY = "pal-utils.breeding-tree", SORT_KEY = "pal-utils.breeding-tree.sort", LEVEL_KEY = "pal-utils.breeding-tree.level";
  const MAX_LEVEL = Math.max(...pals.map((p) => p.minLevel ?? 0));
  const has = (i) => window.Owned.has(pals[i].id);

  // Tree node: { p: pal index, a: node, b: node, g: genders }. A node's path is a sequence of
  // "a"/"b" from the top ("" is the top itself).
  let root = null, active = "", picking = true, marking = false, history = [];
  let view = { x: 0, y: 0, z: 1 };
  let positions = new Map();

  const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const nodeAt = (path) => [...path].reduce((n, l) => n && n[l], root);
  const el = (tag, props = {}, ...children) => { const e = Object.assign(document.createElement(tag), props); e.append(...children); return e; };

  function portrait(i) {
    const e = el("span", { className: "portrait" }), [c1, c2 = c1] = pals[i].elements.map((x) => COLORS[x]);
    if (has(i)) e.classList.add("owned");
    e.style.cssText = `--c1:${c1};--c2:${c2};--x:${((i % 18) / 17) * 100}%;--y:${(Math.floor(i / 18) / 16) * 100}%`;
    return e;
  }
  const level = (p) => (p.minLevel == null ? T().noLevel : T().level(p.minLevel, p.maxLevel));
  const shortLevel = (p) => (p.minLevel == null ? T().noCapture : T().lv(p.minLevel));

  // ---------- State ----------
  function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(root && toIds(root))); } catch { /* storage unavailable */ } }
  const toIds = (n) => ({ p: pals[n.p].id, g: n.g, ...(n.a && { a: toIds(n.a), b: toIds(n.b) }) });
  function fromIds(n) {
    const p = pals.findIndex((x) => x.id === n.p);
    if (p < 0) throw new Error("unknown pal");
    return { p, g: n.g || null, a: n.a ? fromIds(n.a) : null, b: n.b ? fromIds(n.b) : null };
  }
  function commit(fn) {
    history.push({ root: JSON.stringify(root), active });
    if (history.length > 100) history.shift();
    fn(); save();
  }
  function undo() {
    const h = history.pop();
    if (!h) return;
    const before = root && root.p;
    root = JSON.parse(h.root); active = h.active; picking = !root; marking = false; search.value = "";
    save(); renderAll();
    if (root && root.p !== before) fitTree();
  }
  function pickTarget(i) {
    commit(() => { root = { p: i, a: null, b: null, g: null }; active = ""; });
    picking = false; search.value = "";
    renderAll(); fitTree();
  }
  function useCombination(c) {
    const n = nodeAt(active);
    commit(() => { n.a = { p: c.a, a: null, b: null, g: null }; n.b = { p: c.b, a: null, b: null, g: null }; n.g = c.genders; });
    renderAll(true); revealNodes([active + "a", active + "b"]);
  }
  let captureLevel = 20;
  try { captureLevel = clampLevel(localStorage.getItem(LEVEL_KEY) ?? 20); } catch { /* storage unavailable */ }
  function clampLevel(v) { return Math.min(MAX_LEVEL, Math.max(0, Math.round(Number(v)) || 0)); }
  function setCaptureLevel(v) {
    captureLevel = clampLevel(v);
    try { localStorage.setItem(LEVEL_KEY, captureLevel); } catch { /* storage unavailable */ }
  }
  function useShortestPath() {
    const n = nodeAt(active), name = pals[n.p].name;
    const above = [...active].map((_, k) => nodeAt(active.slice(0, k)).p);
    const { tree, neededLevel } = window.BreedingPath.find(n.p, { owned: has, maxLevel: captureLevel, exclude: above });
    if (tree) {
      commit(() => { n.a = tree.a; n.b = tree.b; n.g = tree.g; });
      notify(""); renderAll(); fitTree();
    } else if (neededLevel == null) notify(T().noPath(name));
    else notify(T().pathNeeds(name, captureLevel, neededLevel), T().useLevel(neededLevel), () => { setCaptureLevel(neededLevel); useShortestPath(); });
  }
  function removeParents() {
    const n = nodeAt(active);
    if (!n || !n.a) return;
    commit(() => { n.a = n.b = n.g = null; });
    renderAll();
  }
  function selectNode(path) { active = path; picking = marking = false; search.value = ""; renderAll(); revealNodes([path]); }

  // ---------- Panel ----------
  function renderPanel() {
    const head = $("header"); head.replaceChildren();
    $("sortLabel").hidden = picking || marking;
    const myPals = el("button", { textContent: T().myPals(window.Owned.size) });
    myPals.onclick = () => { marking = true; search.value = ""; renderPanel(); list.scrollTop = 0; search.focus(); };
    if (marking) {
      const done = el("button", { textContent: T().done });
      done.onclick = () => { marking = false; search.value = ""; renderPanel(); list.scrollTop = 0; };
      head.append(el("h1", { textContent: T().myPalsTitle }), el("p", { textContent: T().myPalsHelp }), el("div", { className: "actions" }, done));
      search.placeholder = T().nameOrNumber;
    } else if (picking) {
      head.append(el("h1", { textContent: T().whichPal }));
      const actions = el("div", { className: "actions" }, myPals);
      if (root) {
        const b = el("button", { textContent: T().back });
        b.onclick = () => { picking = false; search.value = ""; renderPanel(); };
        actions.prepend(b);
      }
      head.append(actions);
      search.placeholder = T().nameOrNumber;
    } else {
      const n = nodeAt(active), p = pals[n.p];
      head.append(el("div", { className: "selected" }, portrait(n.p), el("div", {}, el("h2", { textContent: p.name }), el("p", { textContent: level(p) }), haveBox(n.p))));
      const actions = el("div", { className: "actions" });
      const changeTarget = el("button", { textContent: T().changeTarget });
      changeTarget.onclick = () => { picking = true; search.value = ""; renderPanel(); search.focus(); };
      actions.append(changeTarget);
      if (n.a) { const r = el("button", { textContent: T().remove }); r.onclick = removeParents; actions.append(r); }
      actions.append(myPals);
      head.append(actions);
      if (combinationsFor(n.p).length) head.append(pathControls());
      search.placeholder = T().filter;
    }
    search.setAttribute("aria-label", search.placeholder);
    renderList();
  }

  function pathControls() {
    const find = el("button", { textContent: T().shortestPath });
    const level = el("input", { type: "number", min: 0, max: MAX_LEVEL, value: captureLevel });
    level.onchange = () => { setCaptureLevel(level.value); level.value = captureLevel; };
    level.onkeydown = (e) => { if (e.key === "Enter") { setCaptureLevel(level.value); useShortestPath(); } };
    find.onclick = useShortestPath;
    return el("div", { className: "path", title: T().pathHelp }, find, el("label", {}, T().captureUpTo, level));
  }

  function haveBox(i) {
    const box = el("input", { type: "checkbox", checked: has(i) });
    box.onchange = () => { window.Owned.set(pals[i].id, box.checked); renderPanel(); renderTree(); $("header").querySelector("input").focus(); };
    return el("label", { className: "have" }, box, T().have);
  }

  function renderList() {
    const t = norm(search.value), items = [];
    list.className = picking || marking ? "pals" : "pairs";
    const isMatch = (i) => norm(pals[i].nameEn).includes(t) || norm(pals[i].namePt).includes(t) || pals[i].number.toLowerCase() === t;
    if (picking || marking) {
      const l = pals.filter((p) => isMatch(p.i)).sort((x, y) => x.name.localeCompare(y.name));
      const count = () => { $("count").textContent = !l.length ? T().noPal : marking ? T().marked(window.Owned.size, pals.length) : T().pals(l.length); };
      count();
      for (const p of l) {
        const b = el("button", { title: `${T().number(p.number)}, ${level(p)}` }, portrait(p.i), el("span", { textContent: p.name }));
        if (marking) {
          b.setAttribute("aria-pressed", has(p.i));
          b.onclick = () => {
            window.Owned.set(p.id, !has(p.i));
            b.setAttribute("aria-pressed", has(p.i)); b.firstChild.classList.toggle("owned", has(p.i));
            count(); renderTree();
          };
        } else b.onclick = () => pickTarget(p.i);
        items.push(el("li", {}, b));
      }
    } else {
      const n = nodeAt(active), above = new Set([n.p]);
      for (let k = 0; k < active.length; k++) above.add(nodeAt(active.slice(0, k)).p);
      const all = combinationsFor(n.p);
      const cost = (i) => pals[i].minLevel ?? 999;
      const l = all.filter((c) => !t || isMatch(c.a) || isMatch(c.b)).map((c) => {
        // The filtered pal (or the harder one to capture) comes first
        const swap = t && isMatch(c.a) !== isMatch(c.b) ? isMatch(c.b) : cost(c.b) > cost(c.a);
        return { c, x: swap ? c.b : c.a, y: swap ? c.a : c.b, repeated: [c.a, c.b].find((i) => above.has(i)) };
      });
      const name = (m) => pals[m.x].name + "|" + pals[m.y].name;
      const order = $("sort").value, haveCount = (m) => has(m.x) + has(m.y);
      const toCapture = (i) => (order === "owned" && has(i) ? 0 : cost(i));
      l.sort((m, o) => (m.repeated != null) - (o.repeated != null)
        || (order === "owned" ? haveCount(o) - haveCount(m) : 0)
        || (order !== "name" ? Math.max(toCapture(m.x), toCapture(m.y)) - Math.max(toCapture(o.x), toCapture(o.y)) || toCapture(m.x) + toCapture(m.y) - toCapture(o.x) - toCapture(o.y) : 0)
        || name(m).localeCompare(name(o)));
      $("count").textContent = !all.length ? T().noPair(pals[n.p].name)
        : !l.length ? T().noCombination
        : t ? T().combinationsOf(l.length, all.length) : T().combinations(l.length);
      const ready = l.filter((m) => haveCount(m) === 2).length;
      if (ready) $("count").textContent += T().ready(ready);
      for (const { c, x, y, repeated } of l) {
        const genderLabel = (i) => c.genders ? ` (${T()[c.genders[i === c.a ? 0 : 1]]})` : "";
        const member = (i, extra) => el("span", { className: "member" }, portrait(i), el("span", { textContent: pals[i].name + genderLabel(i) }), el("small", { textContent: extra }));
        const sign = (t) => el("span", { className: "sign", textContent: t });
        const child = el("span", { className: "member child" }, portrait(n.p), el("span", { textContent: pals[n.p].name }));
        const b = el("button", {}, member(x, has(x) ? T().owned : shortLevel(pals[x])), sign("+"), member(y, has(y) ? T().owned : shortLevel(pals[y])), sign("="), child);
        if (repeated != null) b.append(el("span", { className: "note", textContent: repeated === n.p ? T().needs(pals[repeated].name) : T().above(pals[repeated].name) }));
        const isUsed = n.a && ((n.a.p === c.a && n.b.p === c.b) || (n.a.p === c.b && n.b.p === c.a)) && (n.g || null) === c.genders;
        b.setAttribute("aria-pressed", !!isUsed);
        b.onclick = () => { if (!isUsed) useCombination(c); };
        items.push(el("li", {}, b));
      }
    }
    list.replaceChildren(...items);
  }

  // ---------- Tree ----------
  function computePositions() {
    positions = new Map();
    const width = (n) => (n.a ? width(n.a) + width(n.b) : 1);
    (function place(n, path, x0, lv) {
      if (!n.a) { positions.set(path, { x: (x0 + 0.5) * COL_W, y: lv * ROW_H, n }); return; }
      place(n.a, path + "a", x0, lv + 1); place(n.b, path + "b", x0 + width(n.a), lv + 1);
      positions.set(path, { x: (positions.get(path + "a").x + positions.get(path + "b").x) / 2, y: lv * ROW_H, n });
    })(root, "", 0, 0);
  }

  function label(path, n) {
    const parent = path && nodeAt(path.slice(0, -1));
    return pals[n.p].name + (parent && parent.g ? ` (${T()[parent.g[path.at(-1) === "a" ? 0 : 1]]})` : "");
  }
  function connector(path, x, y) {
    let d = "";
    for (const l of "ab") {
      const f = positions.get(path + l), y1 = y + NODE_H + 10, m = y1 + 14, r = 6, s = Math.sign(f.x - x);
      d += `M${x} ${y1}V${m - r}Q${x} ${m} ${x + s * r} ${m}H${f.x - s * r}Q${f.x} ${m} ${f.x} ${m + r}V${f.y}`;
    }
    return { lines: d, arrow: `M${x} ${y + NODE_H + 3}l6 10h-12z` };
  }
  // Pals bred somewhere in the tree that can also be reused where they appear without parents.
  // A pal that needs itself to be bred is not reusable: the person must start with it.
  function findReused() {
    const bred = [...positions.values()].filter(({ n }) => n.a).map(({ n }) => n), bredPals = new Set(bred.map((n) => n.p));
    const ready = new Set([...positions.values()].map(({ n }) => n.p).filter((p) => !bredPals.has(p))), reused = new Set();
    for (let grew = true; grew;) {
      grew = false;
      for (const n of bred) if (!ready.has(n.p) && ready.has(n.a.p) && ready.has(n.b.p)) { ready.add(n.p); reused.add(n.p); grew = true; }
    }
    return reused;
  }
  function summarize() {
    const leaves = new Map(), reused = findReused(), bred = new Set();
    for (const { n } of positions.values()) {
      if (n.a) bred.add(n.p); else if (!reused.has(n.p)) leaves.set(n.p, (leaves.get(n.p) || 0) + 1);
    }
    const breedings = bred.size;
    if (!breedings) return null;
    const sorted = [...leaves].sort((p, q) => (pals[p[0]].minLevel ?? 999) - (pals[q[0]].minLevel ?? 999));
    const describe = ([i, q]) => `${pals[i].name} (${shortLevel(pals[i])})` + (q > 1 ? T().used(q) : "");
    return {
      breedings, title: T().breedings(breedings), pals: sorted.map(describe).join("; "),
      owned: sorted.filter(([i]) => has(i)).map(([i]) => pals[i].name), missing: sorted.filter(([i]) => !has(i)).map(describe),
    };
  }

  function renderTree(animateNew) {
    $("empty").hidden = !!root; $("undo").disabled = !history.length;
    for (const id of ["fit", "zoomIn", "zoomOut", "exportImage", "exportJson"]) $(id).disabled = !root;
    const hadFocus = nodes.contains(document.activeElement);
    nodes.replaceChildren(); lines.replaceChildren(); $("summary").replaceChildren();
    if (!root) { positions = new Map(); return; }
    // Keep the active node still on screen while the rest rearranges
    const before = positions.get(active);
    computePositions();
    const after = positions.get(active);
    if (before) { view.x += (before.x - after.x) * view.z; view.y += (before.y - after.y) * view.z; }

    let edges = "", arrows = "";
    const reused = findReused();
    for (const [path, { x, y, n }] of positions) {
      const b = el("button", { className: "node" }, portrait(n.p), el("span", { textContent: label(path, n) }));
      if (!n.a && reused.has(n.p)) { b.classList.add("reused"); b.title = T().reusedHelp; b.append(el("i", { textContent: T().reused })); }
      else if (!n.a && combinationsFor(n.p).length) b.append(el("i", { textContent: "+", ariaHidden: "true" }));
      b.style.left = x - NODE_W / 2 + "px"; b.style.top = y + "px";
      b.dataset.path = path;
      if (!path) b.classList.add("target");
      b.setAttribute("aria-pressed", path === active);
      if (animateNew && path.length === active.length + 1 && path.startsWith(active)) b.classList.add("fresh");
      b.onclick = () => { if (!dragged) selectNode(path); };
      nodes.append(b);
      if (path === active && hadFocus) b.focus({ preventScroll: true });
      if (n.a) { const l = connector(path, x, y); edges += l.lines; arrows += l.arrow; }
    }
    lines.innerHTML = `<path d="${edges}"/><path class="arrow" d="${arrows}"/>`;
    const res = summarize();
    if (res && res.owned.length) {
      $("summary").append(el("b", { textContent: T().breedingCount(res.breedings) + T().youHave }), res.owned.join("; "));
      if (res.missing.length) $("summary").append(". ", el("b", { textContent: T().toGet }), res.missing.join("; "));
    } else if (res) $("summary").append(el("b", { textContent: res.title }), res.pals);
    applyView();
  }
  function renderAll(animateNew) { notify(""); renderPanel(); list.scrollTop = 0; renderTree(animateNew); }

  // ---------- Export and import ----------
  let timer;
  function notify(text, actionLabel, action) {
    clearTimeout(timer); $("message").textContent = text; $("message").hidden = !text;
    if (action) {
      const b = el("button", { textContent: actionLabel });
      b.onclick = () => { notify(""); action(); };
      $("message").append(b);
    } else if (text) timer = setTimeout(() => notify(""), 8000);
  }
  function saveFile(blob, extension) {
    const a = el("a", { href: URL.createObjectURL(blob), download: `${T().fileName}-${norm(pals[root.p].name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.${extension}` });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }

  function exportJson() {
    const conv = (n, gender) => ({ id: pals[n.p].id, name: pals[n.p].nameEn, ...(gender && { gender: gender === "F" ? "female" : "male" }), ...(n.a && { parents: [conv(n.a, n.g && n.g[0]), conv(n.b, n.g && n.g[1])] }) });
    const data = { format: "pal-utils/breeding-tree", version: 1, game: window.PAL_DATA.version, tree: conv(root) };
    saveFile(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), "json");
  }

  // Checks every pal and every breeding before replacing the current tree
  function parseTree(text) {
    let data;
    try { data = JSON.parse(text); } catch { throw new Error(T().jsonInvalid); }
    // The first exports used Portuguese keys
    if (data && data.formato === "pal-utils/arvore") data = { format: "pal-utils/breeding-tree", version: data.versao, tree: data.arvore };
    if (!data || data.format !== "pal-utils/breeding-tree" || !data.tree) throw new Error(T().jsonForeign);
    if (data.version !== 1) throw new Error(T().jsonNewer);
    return (function read(x) {
      const p = pals.findIndex((q) => q.id === (x && x.id));
      if (p < 0) throw new Error(T().unknownPal(String((x && (x.name || x.nome || x.id)) || T().noId).slice(0, 60)));
      const parents = x.parents ?? x.pais;
      if (parents == null) return { p, a: null, b: null, g: null };
      if (!Array.isArray(parents) || parents.length !== 2) throw new Error(T().twoParents(pals[p].name));
      let [a, b] = parents.map(read);
      const rule = childrenOf(a.p, b.p).find((c) => c.child === p);
      if (!rule) throw new Error(T().doesNotHatch(pals[a.p].name, pals[b.p].name, pals[p].name, window.PAL_DATA.version));
      if (rule.a !== a.p) [a, b] = [b, a];
      return { p, a, b, g: rule.genders };
    })(data.tree);
  }
  async function importFile(file) {
    if (!file) return;
    try {
      const next = parseTree(await file.text());
      commit(() => { root = next; active = ""; });
      picking = marking = false; search.value = ""; notify("");
      renderAll(); fitTree();
    } catch (e) { notify(e.message); }
  }

  let sheet;
  function loadSheet() {
    return sheet ||= new Promise((resolve, reject) => {
      const s = el("script", { src: "shared/pals-export.js" });
      s.onload = () => { const i = new Image(); i.onload = () => resolve(i); i.onerror = reject; i.src = window.PALS_IMAGE; };
      s.onerror = reject; document.head.append(s);
    }).catch((e) => { sheet = null; throw e; });
  }
  function wrapText(ctx, text, max) {
    const lines = [""];
    for (const w of text.split(" ")) {
      const t = lines.at(-1) ? lines.at(-1) + " " + w : w;
      if (lines.at(-1) && ctx.measureText(t).width > max) lines.push(w); else lines[lines.length - 1] = t;
    }
    return lines;
  }
  async function exportImage() {
    try {
      const img = await loadSheet();
      const f16 = '600 16px "Baloo 2"', f15 = "15px Atkinson";
      await Promise.all([document.fonts.load(f16), document.fonts.load(f15)]);
      const color = (v) => getComputedStyle(document.documentElement).getPropertyValue(v);
      const cv = document.createElement("canvas"), ctx = cv.getContext("2d");
      const ps = [...positions.values()], M = 32, reused = findReused();
      const x0 = Math.min(...ps.map((p) => p.x)) - NODE_W / 2, treeW = Math.max(...ps.map((p) => p.x)) + NODE_W / 2 - x0, treeH = Math.max(...ps.map((p) => p.y)) + NODE_H;
      const W = Math.max(treeW + 2 * M, 520), res = summarize();
      ctx.font = f15;
      const text = res ? wrapText(ctx, res.title + res.pals, W - 2 * M) : [];
      const H = treeH + 2 * M + (text.length ? text.length * 21 + 24 : 0) + 26;
      // Double resolution, reduced when the tree exceeds the browser canvas limit
      const z = Math.min(2, 16000 / W, 16000 / H, Math.sqrt(1.2e8 / (W * H)));
      cv.width = Math.round(W * z); cv.height = Math.round(H * z); ctx.scale(z, z);
      ctx.fillStyle = color("--bg"); ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate((W - treeW) / 2 - x0, M);
      ctx.strokeStyle = ctx.fillStyle = "#dbe5ef"; ctx.lineWidth = 2;
      for (const [c, { x, y, n }] of positions) if (n.a) { const l = connector(c, x, y); ctx.stroke(new Path2D(l.lines)); ctx.fill(new Path2D(l.arrow)); }
      for (const [c, { x, y, n }] of positions) {
        ctx.beginPath(); ctx.roundRect(x - NODE_W / 2 + 1, y + 1, NODE_W - 2, NODE_H - 2, 8);
        ctx.fillStyle = color("--panel"); ctx.fill();
        if (!c) { ctx.strokeStyle = color("--yellow"); ctx.stroke(); }
        const cy = y + 46, [c1, c2 = c1] = pals[n.p].elements.map((e) => COLORS[e]);
        const g = ctx.createLinearGradient(x - 31, cy - 14, x + 31, cy + 14);
        g.addColorStop(0.5, c1); g.addColorStop(0.5, c2);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, cy, 34, 0, 7); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(x, cy, 31.5, 0, 7); ctx.fillStyle = "#0c1218"; ctx.fill(); ctx.clip();
        ctx.drawImage(img, (n.p % 18) * 112, Math.floor(n.p / 18) * 112, 112, 112, x - 31.5, cy - 31.5, 63, 63); ctx.restore();
        ctx.font = f16; ctx.textAlign = "center"; ctx.fillStyle = color(c ? "--text" : "--yellow");
        wrapText(ctx, label(c, n), NODE_W - 14).forEach((t, k) => ctx.fillText(t, x, y + 100 + k * 17));
        if (!n.a && reused.has(n.p)) {
          ctx.font = "13px Atkinson"; const w = ctx.measureText(T().reused).width + 14;
          ctx.fillStyle = color("--card-active"); ctx.beginPath(); ctx.roundRect(x - w / 2, y + NODE_H - 12, w, 22, 6); ctx.fill();
          ctx.fillStyle = color("--text"); ctx.fillText(T().reused, x, y + NODE_H + 4);
        }
      }
      ctx.restore();
      ctx.font = f15; ctx.textAlign = "left"; ctx.fillStyle = color("--text");
      text.forEach((t, k) => ctx.fillText(t, M, M + treeH + 40 + k * 21));
      ctx.font = "13px Atkinson"; ctx.fillStyle = color("--muted"); ctx.fillText(T().imageFooter, M, H - 20);
      const blob = await new Promise((resolve) => cv.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("node image");
      saveFile(blob, "png");
    } catch { notify(T().imageError); }
  }

  const menu = $("file");
  $("exportImage").onclick = () => { menu.open = false; exportImage(); };
  $("exportJson").onclick = () => { menu.open = false; exportJson(); };
  $("importJson").onclick = () => { menu.open = false; $("filePicker").click(); };
  $("filePicker").onchange = (e) => { importFile(e.target.files[0]); e.target.value = ""; };
  addEventListener("pointerdown", (e) => { if (!menu.contains(e.target)) menu.open = false; });
  menu.addEventListener("keydown", (e) => { if (e.key === "Escape") { menu.open = false; menu.querySelector("summary").focus(); } });
  // Dropping a JSON file on the page also works
  addEventListener("dragover", (e) => { e.preventDefault(); area.classList.add("dropping"); });
  addEventListener("dragleave", (e) => { if (!e.relatedTarget) area.classList.remove("dropping"); });
  addEventListener("drop", (e) => { e.preventDefault(); area.classList.remove("dropping"); importFile(e.dataTransfer.files[0]); });

  // ---------- Camera ----------
  const applyView = () => { stage.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.z})`; };
  const bounds = () => ({ l: 24, t: 72, r: area.clientWidth - 24, b: area.clientHeight - $("summary").offsetHeight - 20 });
  function fitTree() {
    if (!root) return;
    const ps = [...positions.values()], q = bounds();
    const x0 = Math.min(...ps.map((p) => p.x)) - NODE_W / 2, x1 = Math.max(...ps.map((p) => p.x)) + NODE_W / 2, h = Math.max(...ps.map((p) => p.y)) + NODE_H + 16;
    view.z = Math.min(1, (q.r - q.l) / (x1 - x0), (q.b - q.t) / h);
    view.x = (q.l + q.r) / 2 - ((x0 + x1) / 2) * view.z; view.y = q.t;
    applyView();
  }
  // Moves the camera only as far as needed to show the nodes
  function revealNodes(cs) {
    const ps = cs.map((c) => positions.get(c)).filter(Boolean), q = bounds(), z = view.z;
    const x0 = Math.min(...ps.map((p) => p.x - NODE_W / 2)) * z + view.x, x1 = Math.max(...ps.map((p) => p.x + NODE_W / 2)) * z + view.x;
    const y0 = Math.min(...ps.map((p) => p.y - 12)) * z + view.y, y1 = Math.max(...ps.map((p) => p.y + NODE_H + 16)) * z + view.y;
    if (x1 > q.r) view.x -= x1 - q.r; else if (x0 < q.l) view.x += q.l - x0;
    if (y1 > q.b) view.y -= y1 - q.b; else if (y0 < q.t) view.y += q.t - y0;
    applyView();
  }
  function zoom(f, cx = area.clientWidth / 2, cy = area.clientHeight / 2) {
    const z = Math.min(1.6, Math.max(0.15, view.z * f)); f = z / view.z;
    view = { z, x: cx - (cx - view.x) * f, y: cy - (cy - view.y) * f }; applyView();
  }
  let drag = null, dragged = false;
  area.addEventListener("pointerdown", (e) => {
    dragged = false;
    if (e.button || !root || e.target.closest("#toolbar,#summary,#message")) return;
    drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y };
  });
  addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) < 5) return;
    dragged = true; area.classList.add("dragging");
    view.x = drag.vx + dx; view.y = drag.vy + dy; applyView();
  });
  for (const ev of ["pointerup", "pointercancel"]) addEventListener(ev, () => { drag = null; area.classList.remove("dragging"); });
  area.addEventListener("wheel", (e) => {
    if (!root || e.target.closest("#summary")) return;
    e.preventDefault(); const r = area.getBoundingClientRect();
    zoom(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  // ---------- Language and credits ----------
  function applyLanguage() { window.Language.apply(window.TREE_TEXT); $("creditsText").innerHTML = T().creditsHtml; }
  $("language").value = window.Language.current;
  $("language").onchange = (e) => { window.Language.set(e.target.value); applyLanguage(); notify(""); renderPanel(); renderTree(); };
  $("openCredits").onclick = () => $("credits").showModal();
  $("credits").onclick = (e) => { if (e.target === $("credits")) $("credits").close(); };

  // ---------- Startup ----------
  applyLanguage();
  search.oninput = () => { renderList(); list.scrollTop = 0; };
  search.onkeydown = (e) => { if (e.key === "Enter" && search.value) { list.querySelector("button")?.click(); if (marking) search.select(); } };
  try { $("sort").value = localStorage.getItem(SORT_KEY) || "level"; } catch { /* storage unavailable */ }
  if (!$("sort").value) $("sort").value = "level";
  $("sort").onchange = (e) => { renderList(); try { localStorage.setItem(SORT_KEY, e.target.value); } catch { /* storage unavailable */ } };
  $("undo").onclick = undo; $("fit").onclick = fitTree;
  $("zoomIn").onclick = () => zoom(1.25); $("zoomOut").onclick = () => zoom(0.8);
  addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.target.matches("input")) { e.preventDefault(); undo(); }
  });
  try { const s = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem("pal-utils.arvore") /* old key */); if (s) { root = fromIds(s); picking = false; } } catch { root = null; }
  renderAll(); fitTree();
  if (picking) search.focus();
})();
