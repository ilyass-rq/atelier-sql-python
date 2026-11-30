/* ---------- v43 : « SQL pas à pas » : une notion par page, résultat en direct ---------- */
const exFor = ex => dialect === "postgres" && ex.exemple_pg ? ex.exemple_pg : dialect === "snowflake" && ex.exemple_sf ? ex.exemple_sf : ex.exemple;
const NOTIONS = () => ALL.filter(x => x.notionPage);
function renderFicheNotion() {
  const ex = current, list = NOTIONS(), i = list.indexOf(ex), prev = list[i - 1], next = list[i + 1];
  const names = [].concat(ex.tables || ex.table), ts = tableInfo(ex.dataset).filter(x => names.includes(x.name)).sort((a, b) => names.indexOf(a.name) - names.indexOf(b.name));
  const done = ((state.essais || {})[ex.id]) || [];
  const seen = state.hintsSeen[ex.id] || 0, solved = state.solved[ex.id];
  const hints = hintsHidden.has(ex.id) ? "" : ex.indices.slice(0, seen).map((h, k) => `<div class="hint"><b>Indice ${k + 1}.</b> ${esc(h)}</div>`).join("");
  const sol = showSol ? `<div class="solution"><pre>${esc(solutionFor(ex))}</pre>
      <div class="row"><button class="btn" type="button" id="solToTab">Ouvrir dans un onglet</button><button class="btn ghost" type="button" id="solHide">Masquer</button></div>
      <div class="expl">${ex.explication}</div></div>`
    : askSol ? `<div class="confirm"><span>Voir la solution ? Essaie d'abord un indice.</span><div class="row"><button class="btn primary" type="button" id="solYes">Voir</button><button class="btn ghost" type="button" id="solNo">Annuler</button></div></div>` : "";
  $("#ficheBody").innerHTML = `
    <div class="np-head"><span class="np-num">Notion ${i + 1} / ${list.length}</span>${solved ? `<span class="tag Facile">Exercice réussi</span>` : ""}<h2>${esc(ex.titre)}</h2></div>
    <p class="np-lecon">${esc(ex.lecon)}</p>
    <div class="np-tables">${ts.map(t => `<div><div class="section-label">${esc(t.name)}</div><div class="data-grid np-table">${grid(t.data, 50)}</div></div>`).join("")}</div>
    <div class="np-bloc">
      <div class="section-label">1. Joue avec la requête</div>
      <p class="np-aide">Elle est déjà à droite. Modifie-la : le résultat change dès que tu tapes, et les cases qui ont changé s'allument.</p>
      <ol class="np-essais">${ex.essais.map((e, k) => `<li class="${done.includes(k) ? "ok" : ""}"><button type="button" class="np-check" data-essai="${k}" aria-pressed="${done.includes(k)}">${done.includes(k) ? "✓" : ""}</button><span>${esc(e)}</span></li>`).join("")}</ol>
      <button class="btn ghost" type="button" id="npReset">Remettre l'exemple</button>
    </div>
    <div class="np-bloc">
      <div class="section-label">2. Mini-exercice</div>
      <p class="np-enonce">${esc(ex.enonce)}</p>
      <p class="np-aide">Colonnes : ${ex.colonnes.map(c => `<code>${esc(c)}</code>`).join(", ")}. Puis <b>Soumettre</b>.</p>
      ${hints}
      <div class="row">
        <button class="btn primary" type="button" id="npStart">Écrire ma réponse</button>
        ${seen < ex.indices.length ? `<button class="btn" type="button" id="hintBtn">Indice ${seen + 1}</button>` : ""}
        ${!showSol && !askSol ? `<button class="btn ghost" type="button" id="solBtn">Solution</button>` : ""}
      </div>
      ${sol}
    </div>
    <div class="row np-nav">
      ${prev ? `<button class="btn ghost" type="button" data-go="${prev.id}">← ${esc(prev.titre.split(" : ")[0])}</button>` : "<span></span>"}
      ${next ? `<button class="btn${solved ? " primary" : ""}" type="button" data-go="${next.id}">${esc(next.titre.split(" : ")[0])} →</button>` : ""}
    </div>`;
}

/* exécution en direct pendant la frappe */
let liveTimer = null, liveSeq = 0, lastGood = null, liveHooked = false;
function hookLive() {
  if (cm) setTimeout(() => cm.refresh(), 0);
  if (liveHooked) return; liveHooked = true;
  if (cm) setTimeout(() => cm.refresh(), 0);
  if (cm) cm.on("change", scheduleLive); else if (fallback) fallback.addEventListener("input", scheduleLive);
}
function scheduleLive() { if (!current || !current.notionPage) return; clearTimeout(liveTimer); liveTimer = setTimeout(liveRun, 450); }
async function liveRun() {
  if (!current || !current.notionPage || !SQL) return;
  if (busy) { scheduleLive(); return; }
  const text = editorGet();
  if (!text.replace(/--[^\n]*/g, "").trim()) { $("#out").innerHTML = `<div class="empty">Écris une requête : le résultat s'affiche ici tout seul.</div>`; return; }
  const seq = ++liveSeq, id = current.id;
  let res; try { res = await execute(current.dataset, text); } catch (e) { return; }
  if (seq !== liveSeq || !current || current.id !== id) return;
  const last = res[res.length - 1]; if (!last) return;
  const keep = lastGood && lastGood.id === id ? lastGood.res : null;
  if (last.error) {
    $("#out").innerHTML = `<div class="np-err">Pas encore valide : ${esc(last.error)}</div>` + (keep ? `<div class="np-old">${grid(keep, 200)}</div>` : "");
    return;
  }
  if (!last.columns.length) return;
  lastGood = { id, res: last };
  const d = windowDeco(last.sql, last.columns);
  $("#out").innerHTML = `<div class="np-live"><span class="dot"></span>Résultat en direct · ${last.values.length} ligne${last.values.length > 1 ? "s" : ""}</div>` + decoLegend(d) + grid(last, 200, null, d);
  if (keep) markChanges(keep, last, d);
}
// compare l'ancien et le nouveau résultat : les lignes sont appariées par leurs colonnes « normales »
// (pas celles calculées par la fenêtre), puis seules les cases dont la valeur a changé s'allument
function markChanges(a, b, d) {
  const rows = $("#out").querySelectorAll("table.grid tbody tr");
  const win = new Set(d ? d.win : []);
  const keyCols = b.columns.map((c, i) => i).filter(i => !win.has(i) && a.columns.includes(b.columns[i]));
  const ai = new Map(a.columns.map((c, i) => [c, i]));
  const keyOf = (row, cols, idx) => JSON.stringify(cols.map(i => row[idx(i)]));
  const amap = new Map();
  a.values.forEach(r => { const k = keyOf(r, keyCols, i => ai.get(b.columns[i])); amap.set(k, amap.has(k) ? null : r); });
  rows.forEach((tr, r) => {
    const row = b.values[r]; if (!row) return;
    const old = amap.get(keyOf(row, keyCols, i => i));
    tr.querySelectorAll("td").forEach((td, c) => {
      const k = ai.get(b.columns[c]);
      if (!old || k === undefined || String(old[k]) !== String(row[c])) td.classList.add("chg");
    });
  });
}
$("#fiche").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || !current || !current.notionPage) return;
  if (b.dataset.essai !== undefined) {
    state.essais = state.essais || {}; const l = state.essais[current.id] = (state.essais[current.id] || []).slice(), k = +b.dataset.essai;
    const j = l.indexOf(k); j < 0 ? l.push(k) : l.splice(j, 1); persist(800); renderFiche(); return;
  }
  if (b.id === "npReset") { const t = tabsState.tabs.findIndex(x => x.name === "Exemple");
    if (t >= 0) switchTab(t); editorSet(exFor(current)); onEdit(); scheduleLive(); return; }
  if (b.id === "npStart") { const t = tabsState.tabs.findIndex(x => x.name === "Exercice");
    if (t >= 0) switchTab(t); else addTab(`-- ${current.enonce}\n-- Colonnes : ${current.colonnes.join(", ")}\n\n`, "Exercice");
    if (cm) { cm.focus(); cm.setCursor(cm.lineCount(), 0); } return; }
});

// v43 : la nouvelle piste devient le filtre par défaut de la liste, une seule fois
try { if (!localStorage.getItem("atelier-v43-notions")) { localStorage.setItem("atelier-v43-notions", "1"); filt.lang = "notions"; piste = "notions"; saveFilt(); localStorage.setItem("atelier-piste", "notions"); } } catch(_) {}
/* v47 : boutons pour agrandir / réduire l'éditeur (en plus de la poignée sous l'éditeur) */
(() => {
  const tb = document.querySelector(".poste > .toolbar"); if (!tb || document.getElementById("edBig")) return;
  const g = document.createElement("span"); g.className = "np-size";
  g.innerHTML = '<button class="btn ghost" type="button" id="edSmall" title="Réduire l\'éditeur" aria-label="Réduire l\'éditeur">− Éditeur</button><button class="btn ghost" type="button" id="edBig" title="Agrandir l\'éditeur" aria-label="Agrandir l\'éditeur">+ Éditeur</button>';
  tb.appendChild(g);
  g.addEventListener("click", e => { const b = e.target.closest("button"); if (b && window.__editorBy) window.__editorBy(b.id === "edBig" ? 110 : -110); });
})();
