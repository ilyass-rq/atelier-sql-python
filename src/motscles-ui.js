/* ---------- v48 : page « Mots-clés → réflexe » ---------- */
let mkQuiz = false;
try { mkQuiz = localStorage.getItem("atelier-mk-quiz") === "1"; } catch(_) {}
function renderMotsCles() {
  const titreDe = id => { const x = ALL.find(y => y.id === id); return x ? x.titre.split(" : ")[0] : id; };
  let i = -1;
  const rows = MOTSCLES.map(r => {
    if (r.g) return `<div class="section-label mk-g">${esc(r.g)}</div>`;
    i++;
    return `<details class="mk">
      <summary><span class="mk-k">${r.k.map(k => `<span class="mk-w">« ${esc(k)} »</span>`).join(" · ")}</span><span class="mk-o">${esc(r.o)}</span></summary>
      <pre class="cours-ex">${esc(r.m)}</pre>
      <div class="row"><button class="btn" type="button" data-mk="${i}">Coller dans l'éditeur</button><button class="btn ghost" type="button" data-mkcopy="${i}">Copier</button><button class="btn ghost" type="button" data-go="${r.n}">Notion : ${esc(titreDe(r.n))} →</button></div>
    </details>`;
  }).join("");
  $("#ficheBody").innerHTML = `
    <div class="fiche-head"><div class="tags"><span class="tag">Libre</span><span class="tag">Fin du pas à pas</span></div><h2>Mots-clés → réflexe</h2></div>
    <p class="np-lecon">L'énoncé dit un de ces mots : tu sais quoi écrire. Touche une ligne pour voir le modèle. <code>t</code> = ta table.</p>
    <div class="row"><button class="btn${mkQuiz ? " primary" : ""}" type="button" id="mkQuiz" aria-pressed="${mkQuiz}">${mkQuiz ? "✓ " : ""}Mode quiz : cacher les outils</button>
      <span class="muted small">Lis le mot-clé, dis l'outil à voix haute, puis touche pour vérifier.</span></div>
    <div class="mk-list${mkQuiz ? " quiz" : ""}">${rows}</div>
    <div class="row np-nav"><button class="btn ghost" type="button" data-go="n1-row-number">← Revenir au début du pas à pas</button></div>`;
}
const mkModels = () => MOTSCLES.filter(r => !r.g);
$("#fiche").addEventListener("click", async e => {
  const b = e.target.closest("button"); if (!b || !current || !current.motscles) return;
  if (b.id === "mkQuiz") { mkQuiz = !mkQuiz; try { localStorage.setItem("atelier-mk-quiz", mkQuiz ? "1" : "0"); } catch(_) {} renderMotsCles(); return; }
  if (b.dataset.mk !== undefined) { const r = mkModels()[+b.dataset.mk]; addTab(r.m + "\n", r.o.split(" ")[0]); return; }
  if (b.dataset.mkcopy !== undefined) {
    const r = mkModels()[+b.dataset.mkcopy];
    try { await navigator.clipboard.writeText(r.m); b.textContent = "Copié ✓"; }
    catch (_) { addTab(r.m + "\n", r.o.split(" ")[0]); b.textContent = "Collé dans l'éditeur"; }
    setTimeout(() => { b.textContent = "Copier"; }, 1500);
  }
});
