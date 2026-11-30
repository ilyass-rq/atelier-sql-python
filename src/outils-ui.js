/* ---------- v42 : boîte à outils (guide de décision, fiches, couverture) ---------- */
const outilOf = k => OUTILS.find(o => o.k === k);
const exoById = id => ALL.find(x => x.id === id);
function outilStats(o) {
  const v = o.variantes.map(exoById).filter(Boolean), best = state.best || {};
  return { v, done: v.filter(x => state.solved[x.id]).length, fast: v.filter(x => x.chrono && best[x.id] && best[x.id] <= x.chrono).length, timed: v.filter(x => x.chrono).length };
}
const STEPS4 = [
  ["Une ligne par quoi ?", "Le grain du résultat : par client, par jour, par commande… Ça décide du GROUP BY ou de la PARTITION BY."],
  ["Quelles lignes au départ ?", "Le WHERE : payées, clients identifiés, une catégorie… Il s'applique avant tout calcul."],
  ["Quel calcul ?", "Résumer plusieurs lignes en une → GROUP BY. Garder chaque ligne et ajouter une info du groupe ou d'une ligne voisine → OVER (PARTITION BY … ORDER BY …)."],
  ["Filtrer après ?", "Sur un agrégat → HAVING. Sur une fenêtre → CTE puis WHERE, ou QUALIFY."]
];
function renderBoite() {
  const stats = OUTILS.map(o => [o, outilStats(o)]);
  const uniq = [...new Set(OUTILS.flatMap(o => o.variantes))].map(exoById).filter(Boolean), best = state.best || {};
  const tot = uniq.length, done = uniq.filter(x => state.solved[x.id]).length;
  const tt = uniq.filter(x => x.chrono).length, fast = uniq.filter(x => x.chrono && best[x.id] && best[x.id] <= x.chrono).length;
  $("#ficheBody").innerHTML = `
    <button type="button" class="np-banner" data-go="n1-row-number"><b>Nouveau : SQL pas à pas</b><span>Une notion par page, le résultat change pendant que tu tapes. Commencer →</span></button>
    <div class="fiche-head"><div class="tags"><span class="tag">Libre</span><span class="tag">${OUTILS.length} outils</span></div><h2>Boîte à outils</h2></div>
    <div class="enonce"><p>Pour chaque énoncé : repère le signal, prends l'outil, écris-le seul. Chaque fiche a un patron, un exemple à lancer et des variantes chronométrées.</p></div>
    <div class="couv-tot"><div><b>${done} / ${tot}</b> exercices résolus · <b>${fast} / ${tt}</b> sous l'objectif de temps</div><span class="bar"><i style="width:${tot ? 100 * done / tot : 0}%"></i></span></div>
    <details class="bloc" open><summary><b>La méthode en 4 questions</b></summary>
      <ol class="steps4">${STEPS4.map(([q, r]) => `<li><b>${esc(q)}</b> ${esc(r)}</li>`).join("")}</ol></details>
    <details class="bloc" open><summary><b>Guide de décision</b> : l'énoncé dit… → l'outil</summary>
      <table class="guide"><tbody>${GUIDE.map(([s, k]) => `<tr data-outil="${k}" tabindex="0"><td>${esc(s)}</td><td class="g-o">${esc(outilOf(k).nom)} →</td></tr>`).join("")}</tbody></table></details>
    <div class="section-label">Les ${OUTILS.length} outils et ta couverture</div>
    <table class="couv"><thead><tr><th>Outil</th><th>Résolus</th><th>Sous l'objectif</th></tr></thead><tbody>
      ${stats.map(([o, s]) => `<tr data-outil="${o.k}" tabindex="0" class="${s.done === s.v.length && s.v.length ? "fini" : ""}"><td><b>${esc(o.nom)}</b><small>${esc(o.signal.slice(0, 2).join(" · "))}</small></td>
        <td><span class="mini-bar"><i style="width:${s.v.length ? 100 * s.done / s.v.length : 0}%"></i></span> ${s.done}/${s.v.length}</td><td>${s.timed ? `${s.fast}/${s.timed}` : "—"}</td></tr>`).join("")}
    </tbody></table>
    <div class="row"><button class="btn ghost" type="button" data-go="bac-a-sable">Bac à sable</button><button class="btn primary" type="button" id="randDefi">⏱ Défi au hasard</button></div>`;
}
function renderOutil() {
  const o = outilOf(current.fiche), s = outilStats(o), i = OUTILS.indexOf(o), nxt = OUTILS[(i + 1) % OUTILS.length], best = state.best || {};
  $("#ficheBody").innerHTML = `
    <div class="fiche-head"><div class="row"><button class="btn ghost" type="button" data-go="boite-a-outils">← Boîte à outils</button><span class="muted small">Outil ${i + 1} / ${OUTILS.length}</span></div>
      <h2>${esc(o.nom)}</h2></div>
    <div class="cours"><div class="section-label">Quand l'utiliser</div><p>${esc(o.quand)}</p>
      <div class="signaux">${o.signal.map(x => `<span class="sig">${esc(x)}</span>`).join("")}</div></div>
    <div class="section-label">Le patron</div><pre class="cours-ex">${esc(o.patron)}</pre>
    <div class="hint"><b>Piège.</b> ${esc(o.piege)}</div>
    <div class="section-label">Exemple sur la base</div><pre class="cours-ex">${esc(o.exemple)}</pre>
    <div class="row"><button class="btn" type="button" id="outilRun">▶ Lancer l'exemple</button><span class="muted small">Puis modifie-le : enlève PARTITION BY, change l'ordre, et relance.</span></div>
    <div class="section-label">À toi : ${s.v.length} variante${s.v.length > 1 ? "s" : ""} (${s.done} résolue${s.done > 1 ? "s" : ""})</div>
    <div class="variantes">${s.v.map(x => `<button type="button" class="var ${state.solved[x.id] ? "done" : ""}" data-go="${x.id}"><span>${state.solved[x.id] ? "✓" : "○"}</span><b>${esc(x.titre.replace(/^Cours \d+ · /, "Cours : "))}</b>
      <small>${esc(x.niveau)}${x.chrono ? ` · ⏱ ${best[x.id] ? "record " + fmtDur(best[x.id]) + " / " : ""}${fmtDur(x.chrono)}` : ""}</small></button>`).join("")}</div>
    <div class="row"><button class="btn ghost" type="button" data-go="outil-${nxt.k}">Outil suivant : ${esc(nxt.nom)} →</button></div>`;
}
/* lien vers la fiche outil depuis un défi, une fois qu'on a essayé (sinon ça donne la réponse) */
function outilLinkHtml(ex) {
  if (!(state.solved[ex.id] || state.attempts[ex.id] || (state.hintsSeen[ex.id] || 0) > 0)) return "";
  const os = OUTILS.filter(o => o.variantes.includes(ex.id)); if (!os.length) return "";
  return `<div class="outil-link">Outil : ${os.map(o => `<button type="button" class="linkbtn" data-go="outil-${o.k}">${esc(o.nom)}</button>`).join(", ")}</div>`;
}
$("#fiche").addEventListener("click", e => {
  const r = e.target.closest("tr[data-outil]"); if (r) { location.hash = "outil-" + r.dataset.outil; return; }
  const b = e.target.closest("button"); if (!b || !current) return;
  if (b.id === "outilRun") { const o = outilOf(current.fiche); addTab(o.exemple + "\n", "Exemple"); run(); }
});
$("#fiche").addEventListener("keydown", e => { const r = e.target.closest("tr[data-outil]"); if (r && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); location.hash = "outil-" + r.dataset.outil; } });
