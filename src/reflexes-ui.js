/* ---------- v41 : piste « SQL : réflexes » (bac à sable, cours, labo des fenêtres, défis chronométrés) ----------
   Inséré dans l'IIFE de l'application, juste avant function route(). */
function fmtDur(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }

/* chrono des défis */
let chrono = null, chronoTimer = null;
function startChrono(ex) {
  clearInterval(chronoTimer); chrono = null;
  if (!ex || !ex.chrono) return;
  chrono = { id: ex.id, start: Date.now(), done: null };
  chronoTimer = setInterval(tickChrono, 1000);
}
function tickChrono() {
  const el = document.getElementById("chronoVal"); if (!chrono || !el) return;
  const ex = ALL.find(x => x.id === chrono.id); if (!ex) return;
  const t = ((chrono.done || Date.now()) - chrono.start) / 1000;
  el.textContent = fmtDur(t);
  el.closest(".chrono").classList.toggle("over", !chrono.done && t > ex.chrono);
}
function chronoHtml(ex) {
  const best = (state.best || {})[ex.id];
  const on = chrono && chrono.id === ex.id;
  const t = on ? ((chrono.done || Date.now()) - chrono.start) / 1000 : 0;
  return `<div class="chrono${on && chrono.done ? " fini" : ""}${on && !chrono.done && t > ex.chrono ? " over" : ""}">
    <span class="chrono-t">⏱ <b id="chronoVal">${fmtDur(t)}</b> <span class="muted">/ objectif ${fmtDur(ex.chrono)}</span></span>
    ${best ? `<span class="chrono-best">Record ${fmtDur(best)}${best <= ex.chrono ? " ✓" : ""}</span>` : ""}
    <button class="btn ghost" type="button" id="redoDefi">↺ Refaire à zéro</button></div>`;
}
function randomDefi(exceptId) {
  const D = ALL.filter(x => x.piste === "reflexes" && x.chrono && x.id !== exceptId);
  const best = state.best || {};
  let pool = D.filter(x => !state.solved[x.id]);
  if (!pool.length) pool = D.filter(x => !best[x.id] || best[x.id] > x.chrono);
  if (!pool.length) pool = D;
  return pool[Math.floor(Math.random() * pool.length)];
}
function goRandomDefi() { const d = randomDefi(current && current.id); if (d) location.hash = d.id; }

/* mini-cours */
function coursHtml(ex) {
  return `<div class="cours"><div class="section-label">Le cours</div>${ex.lecon}
    <pre class="cours-ex">${esc(ex.exemple)}</pre>
    <div class="row"><button class="btn" type="button" id="coursTry">▶ Essayer l'exemple</button>
    <span class="muted small">L'exemple s'ouvre dans un onglet et s'exécute. Change PARTITION BY ou ORDER BY et relance pour voir l'effet.</span></div></div>
    <div class="section-label">À toi</div>`;
}

/* repérage des fenêtres dans une requête, pour colorer le résultat */
function windowDeco(sql, columns) {
  if (!sql || !/\bOVER\s*\(/i.test(sql) || !columns || !columns.length) return null;
  const low = columns.map(c => String(c).toLowerCase());
  const find = e => low.indexOf(String(e).replace(/["`]/g, "").split(".").pop().toLowerCase());
  const m = sql.match(/PARTITION\s+BY\s+([\w."]+)/i), o = sql.match(/OVER\s*\([^)]*?ORDER\s+BY\s+([\w."]+)/i);
  const part = m ? find(m[1]) : -1, ord = o ? find(o[1]) : -1, win = [];
  const re = /OVER\s*\((?:[^()]|\([^()]*\))*\)\s*(?:AS\s+)?([A-Za-z_]\w*)/gi; let k;
  while ((k = re.exec(sql))) { const i = low.indexOf(k[1].toLowerCase()); if (i >= 0 && !win.includes(i)) win.push(i); }
  if (part < 0 && ord < 0 && !win.length) return null;
  return { part, ord, win, partName: part >= 0 ? columns[part] : m ? m[1] : "", ordName: ord >= 0 ? columns[ord] : "" };
}
function decoLegend(d) {
  if (!d) return "";
  const parts = [];
  if (d.part >= 0) parts.push(`<span class="lg-part">couleur</span> = un groupe de PARTITION BY <code>${esc(d.partName)}</code>`);
  else if (d.partName) parts.push(`PARTITION BY <code>${esc(d.partName)}</code> (ajoute la colonne au SELECT pour voir les groupes en couleur)`);
  if (d.ord >= 0) parts.push(`<span class="lg-ord">↕</span> = ORDER BY <code>${esc(d.ordName)}</code>`);
  if (d.win.length) parts.push(`<span class="lg-win">★</span> = calculé par la fenêtre`);
  return parts.length ? `<div class="win-legend">${parts.join(" · ")}</div>` : "";
}

/* barre de mots-clés SQL (tactile) : | = position du curseur */
const KW = [["SELECT", "SELECT "], ["FROM", "FROM "], ["WHERE", "WHERE "], ["GROUP BY", "GROUP BY "], ["ORDER BY", "ORDER BY "], ["DESC", "DESC"],
  ["OVER ( )", "OVER (|)"], ["PARTITION BY", "PARTITION BY "], ["ROW_NUMBER", "ROW_NUMBER() OVER (PARTITION BY | ORDER BY )"],
  ["RANK", "RANK() OVER (PARTITION BY | ORDER BY )"], ["DENSE_RANK", "DENSE_RANK() OVER (PARTITION BY | ORDER BY )"],
  ["LAG", "LAG(|) OVER (PARTITION BY  ORDER BY )"], ["SUM", "SUM(|)"], ["COUNT", "COUNT(|)"], ["QUALIFY", "QUALIFY "],
  ["WITH … AS", "WITH t AS (\n  |\n)\nSELECT *\nFROM t"], ["JOIN", "JOIN | ON "], ["LEFT JOIN", "LEFT JOIN | ON "],
  ["NOT EXISTS", "NOT EXISTS (\n  SELECT 1 FROM | WHERE \n)"], ["IS NULL", "IS NULL"], ["IS NOT NULL", "IS NOT NULL"], ["AND", "AND "],
  ["AS", "AS "], ["DISTINCT", "DISTINCT "], ["COALESCE", "COALESCE(|, 0)"], ["CASE", "CASE WHEN | THEN  ELSE  END"], ["HAVING", "HAVING "]];
function insertSnippet(s) {
  const cut = s.indexOf("|"), txt = s.replace("|", "");
  if (cm) {
    const from = cm.getCursor("from"), before = cm.getRange({ line: from.line, ch: Math.max(0, from.ch - 1) }, from);
    const pre = before && !/[\s(]/.test(before) && /^[A-Za-z]/.test(txt) ? " " : "";
    const ind = (cm.getLine(from.line).match(/^\s*/) || [""])[0];
    const body = pre + txt.replace(/\n/g, "\n" + ind);
    const base = cm.indexFromPos(from);
    cm.replaceSelection(body, "end");
    if (cut >= 0) { const extra = (s.slice(0, cut).match(/\n/g) || []).length * ind.length; cm.setCursor(cm.posFromIndex(base + pre.length + cut + extra)); }
    cm.focus();
  } else if (fallback) {
    const s0 = fallback.selectionStart, e0 = fallback.selectionEnd, b = fallback.value[s0 - 1];
    const pre = b && !/[\s(]/.test(b) && /^[A-Za-z]/.test(txt) ? " " : "";
    fallback.setRangeText(pre + txt, s0, e0, "end");
    if (cut >= 0) { const p = s0 + pre.length + cut; fallback.setSelectionRange(p, p); }
    onEdit(); fallback.focus();
  }
}
$("#kwbar").innerHTML = KW.map(([l, s], i) => `<button type="button" tabindex="-1" data-kw="${i}">${esc(l)}</button>`).join("");
$("#kwbar").addEventListener("pointerdown", e => { if (e.target.closest("button")) e.preventDefault(); });
$("#kwbar").addEventListener("click", e => { const b = e.target.closest("button[data-kw]"); if (b) insertSnippet(KW[+b.dataset.kw][1]); });

/* labo des fenêtres : on choisit, on voit */
const LABO_T = {
  products: { cols: ["product_id", "name", "category", "price"], val: "price", id: "product_id", part: ["category"], ord: ["price", "name", "product_id"] },
  orders: { cols: ["order_id", "customer_id", "order_date", "status", "amount"], val: "amount", id: "order_id", part: ["customer_id", "status"], ord: ["order_date", "amount", "order_id"] }
};
const LABO_F = { ROW_NUMBER: ["ROW_NUMBER()", "rn"], RANK: ["RANK()", "rk"], DENSE_RANK: ["DENSE_RANK()", "drk"], LAG: ["LAG(#)", "precedent"], SUM: ["SUM(#)", "somme"], COUNT: ["COUNT(*)", "nb"] };
let labo = { t: "products", f: "ROW_NUMBER", p: "category", o: "price", dir: "DESC" };
try { const l = JSON.parse(localStorage.getItem("atelier-labo") || "null"); if (l && LABO_T[l.t] && LABO_F[l.f]) labo = Object.assign(labo, l); } catch(_) {}
function laboSql() {
  const T = LABO_T[labo.t], [fn, alias] = LABO_F[labo.f];
  const over = [labo.p ? `PARTITION BY ${labo.p}` : "", labo.o ? `ORDER BY ${labo.o}${labo.dir === "DESC" ? " DESC" : ""}` : ""].filter(Boolean).join(" ");
  const ord = []; for (const x of [labo.p, labo.o ? labo.o + (labo.dir === "DESC" ? " DESC" : "") : "", T.id]) if (x && !ord.some(y => y.split(" ")[0] === x.split(" ")[0])) ord.push(x);
  return `SELECT ${T.cols.join(", ")},\n       ${fn.replace("#", T.val)} OVER (${over}) AS ${alias}\nFROM ${labo.t}\nORDER BY ${ord.join(", ")};`;
}
function laboExplain(res) {
  const T = LABO_T[labo.t], v = T.val, o = labo.o, d = labo.dir === "DESC" ? " DESC (du plus grand au plus petit)" : " (du plus petit au plus grand)";
  const pi = res.columns.indexOf(labo.p), groups = pi >= 0 ? new Set(res.values.map(r => r[pi])).size : 1;
  const l1 = labo.p ? `PARTITION BY ${labo.p} : ${groups} groupes, une couleur par groupe. Le calcul repart de zéro à chaque groupe.` : `Pas de PARTITION BY : toute la table est un seul groupe (${res.values.length} lignes).`;
  const l2 = {
    ROW_NUMBER: o ? `ORDER BY ${o}${d} : dans chaque groupe, la 1re ligne dans cet ordre reçoit 1, puis 2, 3…` : `Sans ORDER BY, la numérotation est arbitraire (Snowflake la refuse). Mets toujours un ORDER BY.`,
    RANK: o ? `RANK suit ${o}${d}. Égalité = même rang, puis il saute (1, 1, 3).` : `Sans ORDER BY, toutes les lignes sont ex aequo : rang 1 partout.`,
    DENSE_RANK: o ? `DENSE_RANK suit ${o}${d}. Égalité = même rang, sans sauter (1, 1, 2).` : `Sans ORDER BY, toutes les lignes sont ex aequo : rang 1 partout.`,
    LAG: o ? `LAG(${v}) = la valeur de la ligne d'avant dans le groupe, selon ${o}. NULL sur la 1re ligne de chaque groupe.` : `Sans ORDER BY, « la ligne d'avant » ne veut rien dire : résultat arbitraire.`,
    SUM: o ? `Avec ORDER BY : cumul (lignes d'avant + celle-ci). Les ex aequo sur ${o} sont additionnés ensemble.` : `Sans ORDER BY : le total du groupe, répété sur chaque ligne.`,
    COUNT: o ? `Avec ORDER BY : compte cumulé (combien de lignes jusqu'ici).` : `Sans ORDER BY : la taille du groupe, sur chaque ligne.`
  }[labo.f];
  return `<p>${esc(l1)}</p><p>${esc(l2)}</p>`;
}
function laboHtml() {
  const T = LABO_T[labo.t];
  const chips = (k, opts) => opts.map(([v, l]) => `<button type="button" class="chip" data-lab="${k}" data-v="${esc(v)}" aria-pressed="${labo[k] === v}">${esc(l)}</button>`).join("");
  let res; try { res = runAll("bac", laboSql(), "sqlite")[0]; } catch (e) { res = { error: e.message }; }
  const body = res.error ? `<div class="err">${esc(res.error)}</div>` : laboExplain(res) + grid(res, 100, null, windowDeco(laboSql(), res.columns));
  return `<div class="labo-ctl">
      <div class="labo-row"><span class="labo-k">Table</span>${chips("t", Object.keys(LABO_T).map(k => [k, k]))}</div>
      <div class="labo-row"><span class="labo-k">Fonction</span>${chips("f", Object.keys(LABO_F).map(k => [k, LABO_F[k][0].replace("#", T.val)]))}</div>
      <div class="labo-row"><span class="labo-k">PARTITION BY</span>${chips("p", [["", "aucune"]].concat(T.part.map(c => [c, c])))}</div>
      <div class="labo-row"><span class="labo-k">ORDER BY</span>${chips("o", [["", "aucun"]].concat(T.ord.map(c => [c, c])))}${labo.o ? chips("dir", [["ASC", "↑ ASC"], ["DESC", "↓ DESC"]]) : ""}</div>
    </div>
    <pre class="labo-sql">${esc(laboSql())}</pre>
    <div class="row"><button class="btn" type="button" id="laboToTab">Ouvrir dans l'éditeur</button></div>
    <div class="labo-out">${body}</div>`;
}

/* mémo (à ouvrir APRÈS avoir essayé seul) */
function memoPatterns() {
  const ilot = dialect === "postgres" ? "login_date - rn::int" : dialect === "snowflake" ? "DATEADD(day, -rn, login_date)" : "date(login_date, '-' || rn || ' days')";
  return [
    ["Top N par groupe", "WITH t AS (\n  SELECT category, name, price,\n         ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, product_id) AS rn\n  FROM products\n)\nSELECT category, name, price\nFROM t\nWHERE rn <= 3;"],
    ["Dernière version d'une ligne (dédoublonner)", "SELECT order_id, status, loaded_at\nFROM orders_raw\nQUALIFY ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY loaded_at DESC) = 1;"],
    ["Anti-jointure sans piège NULL", "SELECT c.customer_id, c.name\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id\n);"],
    ["LEFT JOIN : filtre de droite dans le ON", "SELECT c.customer_id, COUNT(o.order_id) AS nb\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.customer_id\n AND o.status = 'paid'\nGROUP BY c.customer_id;"],
    ["Fan-out : agréger avant de joindre", "WITH art AS (\n  SELECT order_id, SUM(quantity) AS nb\n  FROM order_items\n  GROUP BY order_id\n)\nSELECT o.customer_id, SUM(o.amount) AS ca, SUM(a.nb) AS articles\nFROM orders o\nJOIN art a ON a.order_id = o.order_id\nGROUP BY o.customer_id;"],
    ["Îlots (jours consécutifs)", `WITH j AS (\n  SELECT DISTINCT customer_id, login_date FROM logins\n), n AS (\n  SELECT customer_id, login_date,\n         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY login_date) AS rn\n  FROM j\n)\nSELECT customer_id, MIN(login_date) AS debut, MAX(login_date) AS fin, COUNT(*) AS nb_jours\nFROM n\nGROUP BY customer_id, ${ilot};`]
  ];
}
function renderFicheLibre() {
  if (current.boite) return renderBoite();
  if (current.fiche) return renderOutil();
  const ex = current, tables = tableInfo(ex.dataset);
  const nCours = ALL.filter(x => x.piste === "reflexes" && x.cours), firstCours = nCours.find(x => !state.solved[x.id]) || nCours[0];
  const defis = ALL.filter(x => x.piste === "reflexes" && x.chrono), best = state.best || {};
  const okDefis = defis.filter(x => best[x.id] && best[x.id] <= x.chrono).length;
  $("#ficheBody").innerHTML = `
    <button type="button" class="np-banner" data-go="n1-row-number"><b>Nouveau : SQL pas à pas</b><span>Une notion par page, le résultat change pendant que tu tapes. Commencer →</span></button>
    <div class="fiche-head"><div class="tags"><span class="tag">Libre</span><span class="tag">${tables.length} tables</span></div><h2>${esc(ex.titre)}</h2></div>
    <div class="enonce"><p>Une vraie base pour taper tes requêtes et voir le résultat tout de suite. Rien n'est corrigé ici. <b>⌘ Entrée</b> exécute la requête sous le curseur ; la barre de mots-clés sous l'éditeur évite de tout taper.</p>
      <p>Quand une requête contient une fenêtre, le résultat est coloré : une couleur par groupe de PARTITION BY.</p></div>
    <div class="row">
      ${firstCours ? `<button class="btn" type="button" data-go="${firstCours.id}">Cours : ${esc(firstCours.titre.replace(/^Cours \d+ · /, ""))}</button>` : ""}
      <button class="btn" type="button" data-go="boite-a-outils">🧰 Boîte à outils</button>
      <button class="btn primary" type="button" id="randDefi">⏱ Défi au hasard</button>
      <span class="muted small">${okDefis} / ${defis.length} défis sous l'objectif de temps</span>
    </div>
    <details class="bloc" open><summary><b>Labo des fenêtres</b> : choisis, regarde ce qui change</summary><div id="laboBox">${laboHtml()}</div></details>
    <details class="bloc"><summary><b>Les tables</b> : ${tables.map(t => esc(t.name)).join(", ")}</summary>
      <div class="schema">${tables.map(t => `<div><code>${esc(t.name)}</code> (${t.cols.map(c => esc(c.name)).join(", ")}) <span class="muted">${t.data.values.length} lignes</span></div>`).join("")}</div>
      ${tables.map(t => `<details class="tbl"><summary><span class="tname">${esc(t.name)}</span><span class="tcols">${t.data.values.length} lignes</span></summary>
        <div class="tbl-body"><div class="data-grid">${grid(t.data, 500, t.cols)}</div></div></details>`).join("")}</details>
    <details class="bloc"><summary><b>Les pièges cachés dans la base</b></summary><ul class="pieges">${BAC_PIEGES.map(p => `<li>${esc(p)}</li>`).join("")}</ul></details>
    <details class="bloc"><summary><b>Mémo des réflexes</b> : à ouvrir après avoir essayé seul</summary>
      <p class="muted small">Ordre d'exécution : FROM → JOIN → WHERE → GROUP BY → HAVING → fenêtres → QUALIFY → SELECT → DISTINCT → ORDER BY → LIMIT.</p>
      ${memoPatterns().map(([t, s], i) => `<div class="memo"><div class="memo-h"><b>${esc(t)}</b><button class="btn ghost" type="button" data-memo="${i}">Ouvrir dans un onglet</button></div><pre>${esc(s)}</pre></div>`).join("")}
    </details>`;
}
$("#fiche").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || !current) return;
  if (b.dataset.lab) {
    const k = b.dataset.lab; labo[k] = b.dataset.v;
    if (k === "t") { const T = LABO_T[labo.t]; labo.p = T.part[0]; labo.o = T.ord[0]; }
    try { localStorage.setItem("atelier-labo", JSON.stringify(labo)); } catch(_) {}
    $("#laboBox").innerHTML = laboHtml(); return;
  }
  if (b.id === "laboToTab") { addTab(laboSql() + "\n", "Labo"); run(); return; }
  if (b.dataset.memo) { addTab(memoPatterns()[+b.dataset.memo][1] + "\n", "Mémo"); return; }
  if (b.dataset.go) { location.hash = b.dataset.go; return; }
  if (b.id === "randDefi") { goRandomDefi(); return; }
  if (b.id === "coursTry") { addTab(current.exemple + "\n", "Exemple"); run(); return; }
  if (b.id === "redoDefi") {
    state.hintsSeen[current.id] = 0; hintsHidden.delete(current.id); showSol = false; askSol = false;
    if (tabsState.tabs.length >= 6) tabsState.tabs.splice(0, 1);
    addTab(starter(current), "Essai " + new Date().toTimeString().slice(0, 5));
    startChrono(current); persist(300); renderFiche();
    $("#out").innerHTML = `<div class="empty">Chrono relancé. Écris la requête seul, puis <b>Soumettre</b>.</div>`;
  }
});
