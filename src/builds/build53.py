# python3 build53.py (v53, 20/11) : atelier-v52.html (build52.py) + pyboucles.js (piste « Python : boucles et fonctions ») -> atelier-v53.html
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(D, f), encoding="utf8").read()
h = rd("atelier-v52.html")
def rep(s, a, b, n=1):
    c = s.count(a)
    if c != n: raise SystemExit(f"patch introuvable ({c}x) : {a[:80]!r}")
    return s.replace(a, b)

# contenu : après le bloc pandas pas à pas
a = "PYEXOS.splice(i < 0 ? PYEXOS.length : i, 0, ...LISTE);\n})();"
h = rep(h, a, a + "\n\n" + rd("pyboucles.js"))
# piste et langage
h = rep(h, '''  { k: "bases", nom: "Python : bases",''', '''  { k: "boucles", nom: "Python : boucles et fonctions", intro: "Le format qui donne les réflexes : une règle courte, un exemple chiffré, puis tu écris seul. Listes et dicts, for, indentation, params Open-Meteo, ? en SQL, def et return. Indices un par un ; la solution n'apparaît qu'après le dernier indice." },
  { k: "bases", nom: "Python : bases",''')
h = rep(h, '{ k: "python", nom: "Python", p: ["bases", "api", "pandas", "python"] }', '{ k: "python", nom: "Python", p: ["boucles", "bases", "api", "pandas", "python"] }')
# fiche Python : texte « À écrire » et tests sans le code d'appel quand l'exo le demande
h = rep(h, '''    <div class="attendu">À écrire : <code>${esc(ex.fn)}</code>. La correction l'appelle sur ${ex.cases.length} cas${nh ? ` (dont ${nh} caché${nh > 1 ? "s" : ""})` : ""} et compare au résultat de la solution de référence.<br>
      <span class="order-flag">${df ?''', '''    <div class="attendu">${ex.aecrire ? `À écrire : ${ex.aecrire}. ${ex.cases.length} test${ex.cases.length > 1 ? "s" : ""}${nh ? ` (dont ${nh} caché${nh > 1 ? "s" : ""})` : ""}, comparés à la solution de référence.` : `À écrire : <code>${esc(ex.fn)}</code>. La correction l'appelle sur ${ex.cases.length} cas${nh ? ` (dont ${nh} caché${nh > 1 ? "s" : ""})` : ""} et compare au résultat de la solution de référence.`}<br>
      <span class="order-flag">${ex.attenduTxt ? ex.attenduTxt : ex.aecrire ? "La valeur doit être identique (même type : liste, dict, nombre…)." : df ?''')
h = rep(h, '''<ol class="tests-list">${vis.map(c => `<li>${esc(c.label)}<br><code>${esc(c.call.length > 220 ? c.call.slice(0, 220) + " …" : c.call)}</code></li>`).join("")}</ol>''',
 '''<ol class="tests-list">${vis.map(c => `<li>${esc(c.label)}${c.montre === "" ? "" : `<br><code>${esc(c.call.length > 220 ? c.call.slice(0, 220) + " …" : c.call)}</code>`}</li>`).join("")}</ol>''')
# solution seulement après tous les indices (solApres)
h = rep(h, '''        ${!showSol && !askSol ? `<button class="btn ghost" type="button" id="solBtn">Voir la solution</button>` : ""}''',
 '''        ${!showSol && !askSol && !(ex.solApres && seen < ex.indices.length) ? `<button class="btn ghost" type="button" id="solBtn">Voir la solution</button>` : ""}
        ${!showSol && ex.solApres && seen < ex.indices.length ? `<span class="sol-apres">La solution se débloque après le dernier indice.</span>` : ""}''', n=2)
h = rep(h, '<span class="ver">v52</span>', '<span class="ver">v53</span>')
ic = h.index("</style>", h.index("<style>", 800))
h = h[:ic] + "\n.sol-apres{font-size:12px;color:var(--muted,#888);align-self:center}\n" + h[ic:]
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, "atelier-v53.html")
open(out, "w", encoding="utf8").write(h)
print("ok", out, round(len(h) / 1e6, 2), "Mo")
