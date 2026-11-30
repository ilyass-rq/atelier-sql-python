# python3 build52.py (v52, 18/11 : filtres Langage puis Piste ; v51 : notions peu demandées retirées) : atelier-v40.html + reflexes*/outils*/notions*/motscles*/tablesutiles -> atelier-v52.html
# (la v40 publiée est la source de vérité ; ce script y applique les patchs v41)
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(D, f), encoding="utf8").read()
h = rd("atelier-v40.html")
def rep(s, a, b, n=1, first=False):
    c = s.count(a)
    if c != n: raise SystemExit(f"patch introuvable ({c}x) : {a[:80]!r}")
    return s.replace(a, b, 1 if first else -1)

# --- localiser les blocs : s2 = jeux de données + EXOS + SF ; s4 = application
i2 = h.index("const DATASETS = {"); e2 = h.index("</script>", i2)
s2 = h[i2:e2]
i4 = h.index('(() => {\n"use strict";'); e4 = h.index("</script>", i4)
s4 = h[i4:e4]

# --- s2 : QUALIFY seul pour PostgreSQL, puis la piste réflexes
old = '  function hasQualify(sql) { return tokenize(sql).some(t => W(t, "QUALIFY")); }'
s2 = rep(s2, old, old + '\n  // v41 : QUALIFY seul (PostgreSQL), sans les autres traductions Snowflake\n  function qualifyOnly(sql, mode = "A") { const toks = tokenize(sql); rewriteQualify(toks, mode, { n: 0 }); return join(toks); }')
s2 = rep(s2, "  return { translate, hasQualify, register, tokenize };", "  return { translate, hasQualify, qualifyOnly, register, tokenize };")
ex_end = s2.index("const SF = (() => {")
s2 = s2[:ex_end] + rd("reflexes.js") + "\n\n" + rd("outils.js") + "\n\n" + rd("notions.js") + "\n\n" + rd("notions2.js") + "\n\n" + rd("notions3.js") + "\n\n" + rd("notions4.js") + "\n\n" + rd("motscles.js") + "\n\n" + rd("tablesutiles.js") + "\n\n" + s2[ex_end:]

# --- s4 : application
s4 = rep(s4, 'const isSql = ex => !ex || ex.piste === "sql";', 'const isSql = ex => !ex || ex.piste === "sql" || ex.piste === "reflexes" || ex.piste === "notions";')
s4 = rep(s4, '''  { k: "sql", nom: "SQL",''', '''  { k: "notions", nom: "SQL pas à pas", intro: "Une notion par page : 2 lignes d'explication, une petite table, tu modifies la requête et le résultat change en direct, puis un mini-exercice." },
  { k: "sql", nom: "SQL",''')
s4 = rep(s4, '''  { k: "bases", nom: "Python : bases",''', '''  { k: "reflexes", nom: "SQL : réflexes", intro: "Bac à sable libre sur une base réaliste (doublons, NULL, trous de dates), 6 mini-cours, puis des défis chronométrés de 1 min 30 à 5 min : top N, dédoublonnage, îlots, jointures piégées. Refais-les jusqu'à passer sous l'objectif de temps." },
  { k: "bases", nom: "Python : bases",''')
s4 = rep(s4, 'const ALL = EXOS.map(x => Object.assign({ piste: "sql" }, x)).concat(PYEXOS);',
 'const ALL = EXOS.map(x => Object.assign({ piste: "sql" }, x)).concat(PYEXOS);\nconst COUNTED = ALL.filter(x => !x.libre);')
s4 = rep(s4, "let state = { solved:{}, attempts:{}, hintsSeen:{}, drafts:{}, pap:{}, hist:{}, updatedAt:0 };",
 "let state = { solved:{}, attempts:{}, hintsSeen:{}, drafts:{}, pap:{}, hist:{}, best:{}, updatedAt:0 };")
s4 = rep(s4, "  out.pap = Object.assign({}, other.pap || {}, base.pap || {});",
 "  out.pap = Object.assign({}, other.pap || {}, base.pap || {});\n  // v41 : meilleurs temps des défis : le plus petit gagne\n  out.best = Object.assign({}, other.best || {});\n  for (const [k, v] of Object.entries(base.best || {})) out.best[k] = out.best[k] ? Math.min(out.best[k], v) : v;")
# QUALIFY accepté en PostgreSQL
s4 = rep(s4, '''        const r = await pg.query(s.sql, [], { rowMode: "array" });
        results.push({ n, sql: s.sql, columns: (r.fields || []).map(f => f.name), values: r.rows || [] });''',
'''        // v41 : QUALIFY accepté (réécrit en sous-requête, comme en mode Snowflake)
        let q = s.sql, alt = null, r;
        if (SF.hasQualify(q)) { alt = SF.qualifyOnly(q, "B"); q = SF.qualifyOnly(q, "A"); }
        try { r = await pg.query(q, [], { rowMode: "array" }); }
        catch (e1) { if (!alt) throw e1; await pg.exec("ROLLBACK TO SAVEPOINT atelier"); try { r = await pg.query(alt, [], { rowMode: "array" }); } catch (e2) { throw e1; } }
        let columns = (r.fields || []).map(f => f.name), values = r.rows || [];
        const keep = columns.map((c, i) => /^__qualify_\\d+$/.test(c) ? -1 : i).filter(i => i >= 0);
        if (keep.length !== columns.length) { columns = keep.map(i => columns[i]); values = values.map(v => keep.map(i => v[i])); }
        results.push({ n, sql: s.sql, columns, values });''')
# grille : décoration des fenêtres
s4 = rep(s4, '''function grid(res, max = 500, types = null) {
  if (!res.columns.length) return `<div class="empty">Instruction exécutée, pas de résultat à afficher.</div>`;
  const rows = res.values.slice(0, max);
  const head = res.columns.map((c, i) => types ? `<th class="${types[i].pk ? "pk" : ""}">${esc(c)}<small>${esc(types[i].type.toLowerCase())}${types[i].pk ? " · clé" : ""}</small></th>` : `<th>${esc(c)}</th>`).join("");
  const body = rows.length ? rows.map(r => "<tr>" + r.map(v =>
      v === null ? `<td class="null">NULL</td>` :
      typeof v === "number" ? `<td class="num">${esc(Number.isInteger(v) ? v : Math.round(v * 1e6) / 1e6)}</td>` :
      `<td>${esc(v)}</td>`).join("") + "</tr>").join("")''',
'''function grid(res, max = 500, types = null, deco = null) {
  if (!res.columns.length) return `<div class="empty">Instruction exécutée, pas de résultat à afficher.</div>`;
  const rows = res.values.slice(0, max);
  // v41 : deco = { part, ord, win } (indices de colonnes) : une couleur par groupe de PARTITION BY
  const cc = i => !deco ? "" : i === deco.part ? "c-part" : deco.win.includes(i) ? "c-win" : i === deco.ord ? "c-ord" : "";
  const mark = i => !deco ? "" : i === deco.part ? " ▦" : deco.win.includes(i) ? " ★" : i === deco.ord ? " ↕" : "";
  const gmap = new Map(); let prevG = null;
  const rowCls = (r, k) => { if (!deco || deco.part < 0) return ""; const v = JSON.stringify(r[deco.part]);
    if (!gmap.has(v)) gmap.set(v, gmap.size); const g = gmap.get(v) % 6, s = k > 0 && v !== prevG; prevG = v; return ` class="g${g}${s ? " gs" : ""}"`; };
  const head = res.columns.map((c, i) => types ? `<th class="${types[i].pk ? "pk" : ""}">${esc(c)}<small>${esc(types[i].type.toLowerCase())}${types[i].pk ? " · clé" : ""}</small></th>` : `<th class="${cc(i)}">${esc(c)}${mark(i)}</th>`).join("");
  const body = rows.length ? rows.map((r, k) => `<tr${rowCls(r, k)}>` + r.map((v, i) =>
      v === null ? `<td class="null ${cc(i)}">NULL</td>` :
      typeof v === "number" ? `<td class="num ${cc(i)}">${esc(Number.isInteger(v) ? v : Math.round(v * 1e6) / 1e6)}</td>` :
      `<td class="${cc(i)}">${esc(v)}</td>`).join("") + "</tr>").join("")''')
# progression : sans le bac à sable
s4 = rep(s4, '''  const solved = ALL.filter(x => state.solved[x.id]).length;
  $("#progTxt").textContent = `${solved} / ${ALL.length} résolus`;
  $("#progBar").style.width = (100 * solved / ALL.length) + "%";''',
'''  const solved = COUNTED.filter(x => state.solved[x.id]).length;
  $("#progTxt").textContent = `${solved} / ${COUNTED.length} résolus`;
  $("#progBar").style.width = (100 * solved / COUNTED.length) + "%";''')
s4 = rep(s4, "  const cnt = l => `${l.filter(x => state.solved[x.id]).length}/${l.length}`;",
 "  const cnt = l => { l = l.filter(x => !x.libre); return `${l.filter(x => state.solved[x.id]).length}/${l.length}`; };")
s4 = rep(s4, '''  const solved = base.filter(x => state.solved[x.id]).length;
  $("#listeProg").textContent = `${solved} / ${base.length} résolus`''',
'''  const solved = base.filter(x => state.solved[x.id]).length;
  $("#listeProg").textContent = `${solved} / ${base.filter(x => !x.libre).length} résolus`''')
s4 = rep(s4, '''    const st = state.solved[x.id] ? `<span class="stt done">✓ Résolu</span>`''',
'''    const best = (state.best || {})[x.id];
    const st = x.libre ? `<span class="stt">Libre</span>` : state.solved[x.id] ? `<span class="stt done">✓ Résolu</span>`''')
s4 = rep(s4, '''<td class="n">${String(i + 1).padStart(2, "0")}</td><td class="t">${esc(x.titre)}</td>''',
'''<td class="n">${x.libre ? "★" : String(i + 1).padStart(2, "0")}</td><td class="t">${esc(x.titre)}${x.chrono ? `<small class="lt-chrono${best && best <= x.chrono ? " ok" : ""}">⏱ ${best ? "record " + fmtDur(best) + " · " : ""}objectif ${fmtDur(x.chrono)}</small>` : ""}</td>''')
s4 = rep(s4, "    const i = ALL.filter(y => y.piste === x.piste).indexOf(x);", "    const i = ALL.filter(y => y.piste === x.piste && !y.libre).indexOf(x);")
s4 = rep(s4, '  const base = ALL.filter(x => filt.lang === "tous" || x.piste === filt.lang);', '  const base = ALL.filter(x => (filt.lang === "tous" || x.piste === filt.lang) && !x.cache);')
s4 = rep(s4, "  if (!isSql(ex)) return ex.starter;\n", "  if (ex.notionPage) return exFor(ex);\n  if (!isSql(ex) || ex.starter) return ex.starter;\n")
# fiche
s4 = rep(s4, '''  if (!isSql(current)) return renderFichePy();
  const ex = current, tables = tableInfo(ex.dataset);''', '''  if (!isSql(current)) return renderFichePy();
  if (current.notionPage) return renderFicheNotion();
  if (current.libre) return renderFicheLibre();
  const ex = current, tables = tableInfo(ex.dataset);''')
s4 = rep(s4, '''    <details class="tbl" open>
      <summary><span class="tname">${esc(t.name)}</span>''', '''    <details class="tbl"${ex.piste === "reflexes" ? "" : " open"}>
      <summary><span class="tname">${esc(t.name)}</span>''')
s4 = rep(s4, '''      <h2>${esc(ex.titre)}</h2>
    </div>
    <div class="enonce">${ex.enonce}</div>''', '''      <h2>${esc(ex.titre)}</h2>
      ${ex.chrono ? chronoHtml(ex) : ""}
      ${ex.piste === "reflexes" ? outilLinkHtml(ex) : ""}
    </div>
    ${ex.lecon ? coursHtml(ex) : ""}
    <div class="enonce">${ex.enonce}</div>''', n=2, first=True)
s4 = rep(s4, "  current = ex; showSol = !!state.solved[ex.id]; askSol = false;",
 '  current = ex; showSol = !!state.solved[ex.id] && ex.piste !== "reflexes"; askSol = false; startChrono(ex);\n  document.body.classList.toggle("mode-libre", !!ex.libre);\n  document.body.classList.toggle("mode-notion", !!ex.notionPage); if (ex.notionPage) { hookLive(); lastGood = null; setTimeout(liveRun, 30); }')
# résultats colorés
s4 = rep(s4, '''<code>${esc(r.sql.replace(/\\s+/g, " ").slice(0, 90))}</code></div>${grid(r)}</div>`''',
'''<code>${esc(r.sql.replace(/\\s+/g, " ").slice(0, 90))}</code></div>${(d => decoLegend(d) + grid(r, 500, null, d))(windowDeco(r.sql, r.columns))}</div>`''')
# soumettre
s4 = rep(s4, '''  if (!SQL || !current || busy) return;
  const ex = current, text = editorGet();''', '''  if (!SQL || !current || busy) return;
  if (current.libre) { $("#out").innerHTML = `<div class="empty">Bac à sable : rien à corriger ici, utilise <b>Exécuter</b> (⌘ Entrée). Pour être corrigé et chronométré : <button class="btn" type="button" id="randDefiOut">⏱ Défi au hasard</button></div>`; $("#randDefiOut").onclick = goRandomDefi; return; }
  const ex = current, text = editorGet();''')
s4 = rep(s4, '''  if (verdict.ok) { if (!state.solved[ex.id]) state.solved[ex.id] = new Date().toISOString(); showSol = true; }''',
'''  if (verdict.ok) { if (!state.solved[ex.id]) state.solved[ex.id] = new Date().toISOString(); showSol = true; }
  if (verdict.ok && ex.chrono && chrono && chrono.id === ex.id && !chrono.done) {
    chrono.done = Date.now(); const t = Math.round((chrono.done - chrono.start) / 1000);
    state.best = state.best || {}; const prev = state.best[ex.id];
    if (!prev || t < prev) state.best[ex.id] = t;
    verdict.detail += ` Temps : ${fmtDur(t)} (objectif ${fmtDur(ex.chrono)})${t <= ex.chrono ? ", objectif tenu" : ", objectif pas encore tenu : refais-le demain"}${prev ? (t < prev ? ", nouveau record !" : `, record ${fmtDur(prev)}`) : ""}.`;
  }''')
s4 = rep(s4, '''  const sqlList = ALL.filter(x => x.piste === "sql"), next = sqlList[sqlList.findIndex(x => x.id === ex.id) + 1];''',
'''  const sqlList = ALL.filter(x => x.piste === ex.piste && !x.libre), next = sqlList[sqlList.findIndex(x => x.id === ex.id) + 1];''')
s4 = rep(s4, '''        ${verdict.ok && next ? `<button class="btn primary" type="button" id="nextBtn" data-id="${next.id}">Exercice suivant : ${esc(next.titre)}</button>` : ""}''',
'''        ${verdict.ok && next ? `<button class="btn primary" type="button" id="nextBtn" data-id="${next.id}">Exercice suivant : ${esc(next.titre)}</button>` : ""}
        ${verdict.ok && ex.piste === "reflexes" ? `<button class="btn" type="button" id="randDefiOut">⏱ Défi au hasard</button>` : ""}''')
s4 = rep(s4, '''  const nb = $("#nextBtn");
  if (nb) nb.onclick = () => { location.hash = nb.dataset.id; };
  renderList(); renderFiche();
}
// après une exécution''', '''  const nb = $("#nextBtn");
  if (nb) nb.onclick = () => { location.hash = nb.dataset.id; };
  const rb = $("#randDefiOut"); if (rb) rb.onclick = goRandomDefi;
  renderList(); renderFiche();
}
// après une exécution''')
s4 = rep(s4, "function route() {", rd("reflexes-ui.js") + "\n" + rd("outils-ui.js") + "\n" + rd("notions-ui.js") + "\n" + rd("motscles-ui.js") + "\n" + rd("sfjson.js") + "\nfunction route() {")

# v48 : page mots-clés dans les pages libres, et bouton « suivant » de la dernière notion
s4 = rep(s4, "  if (current.boite) return renderBoite();", "  if (current.motscles) return renderMotsCles();\n  if (current.boite) return renderBoite();")
s4 = rep(s4, '''type="button" data-go="${next.id}">${esc(next.titre.split(" : ")[0])} →</button>` : ""}''',
 '''type="button" data-go="${next.id}">${esc(next.titre.split(" : ")[0])} →</button>` : `<button class="btn primary" type="button" data-go="mots-cles">Mots-clés → réflexe →</button>`}''')

# v49 : éditeurs d'exercices sans commentaires (place sur iPad)
s4 = rep(s4, "  return `-- ${ex.titre}\\n-- Tables : ${t.join(\", \")}\\n\\nSELECT *\\nFROM ${t[t.length - 1]}\\nLIMIT 10;\\n`;",
 "  return `SELECT *\\nFROM ${t[t.length - 1]}\\nLIMIT 10;\\n`;")
s4 = rep(s4, 'addTab(`-- ${current.enonce}\\n-- Colonnes : ${current.colonnes.join(", ")}\\n\\n`, "Exercice");', 'addTab("SELECT \\n", "Exercice");')

# v49 : brouillons déjà enregistrés : on retire les 2 lignes de commentaires générées automatiquement (titre, tables / énoncé, colonnes)
s4 = rep(s4, "  if (tabsState.active >= tabsState.tabs.length) tabsState.active = 0;\n  renderTabs();",
 """  if (isSql(ex)) tabsState.tabs.forEach(t => { if (typeof t.sql === "string") t.sql = t.sql
    .replace("-- " + ex.titre + "\\n-- Tables : " + tableInfo(ex.dataset).map(x => x.name).join(", ") + "\\n\\n", "")
    .replace(ex.enonce && ex.colonnes ? "-- " + ex.enonce + "\\n-- Colonnes : " + ex.colonnes.join(", ") + "\\n\\n" : "\\u0000", ""); });
  if (tabsState.active >= tabsState.tabs.length) tabsState.active = 0;
  renderTabs();""")


# v50 : seulement les tables utiles à l'exercice dans l'énoncé (toute la base reste chargée dans l'éditeur)
s4 = rep(s4, """  const ex = current, tables = tableInfo(ex.dataset);
  const seen = state.hintsSeen[ex.id] || 0;""", """  const ex = current, allTables = tableInfo(ex.dataset);
  const tables = ex.utiles ? ex.utiles.map(n => allTables.find(t => t.name === n)).filter(Boolean) : allTables;
  const autres = allTables.filter(t => !tables.includes(t)).map(t => t.name);
  const seen = state.hintsSeen[ex.id] || 0;""")
s4 = rep(s4, """<div class="section-label">Données (${tables.length} table${tables.length > 1 ? "s" : ""})</div>${tablesHtml}</div>""",
 """<div class="section-label">${autres.length ? "Tables à utiliser" : "Données"} (${tables.length})</div>${tablesHtml}${autres.length ? `<div class="autres-tables">Aussi dans la base, pas utiles ici : ${autres.join(", ")}</div>` : ""}</div>""")
s4 = rep(s4, """  const t = tableInfo(ex.dataset).map(x => x.name);
  return `SELECT *\\nFROM ${t[t.length - 1]}\\nLIMIT 10;\\n`;""", """  const t = ex.utiles || tableInfo(ex.dataset).map(x => x.name);
  return `SELECT *\\nFROM ${t[t.length - 1]}\\nLIMIT 10;\\n`;""")
# brouillons jamais modifiés (ancien modèle sur la dernière table de la base) : nouveau modèle
s4 = rep(s4, "  if (isSql(ex)) tabsState.tabs.forEach(t => { if (typeof t.sql === \"string\") t.sql = t.sql", """  if (isSql(ex) && ex.utiles) { const all = tableInfo(ex.dataset).map(x => x.name), old = `SELECT *\\nFROM ${all[all.length - 1]}\\nLIMIT 10;\\n`;
    tabsState.tabs.forEach(t => { if (t.sql === old) t.sql = starter(ex); }); }
  if (isSql(ex)) tabsState.tabs.forEach(t => { if (typeof t.sql === "string") t.sql = t.sql""")

# v51 (18/11) : notions peu demandées en entretien retirées de « SQL pas à pas » (ids des autres inchangés)
s2 = rep(s2, rd("tablesutiles.js"), rd("tablesutiles.js") + """

// v51 : retirées (peu demandées en entretien)
{ const RETIREES = new Set(["s5-recursive", "x1-first-last", "x2-ntile", "x3-frames", "x7-json", "x8-sargable"]);
  for (let i = EXOS.length - 1; i >= 0; i--) if (RETIREES.has(EXOS[i].id)) EXOS.splice(i, 1); }
""")

# v51 : mots-clés dont la notion a été retirée : plus de bouton « Notion → »
_b = '<button class="btn ghost" type="button" data-go="${r.n}">Notion : ${esc(titreDe(r.n))} →</button>'
s4 = rep(s4, _b, '${ALL.some(y => y.id === r.n) ? `' + _b + '` : ""}')

# v52 (18/11) : filtre « Langage » (SQL, Python : seulement les langages présents) puis « Piste » limitée au langage choisi
s4 = rep(s4, 'let filt = { lang: piste, niv: "tous", stat: "tous" };', """const LANGUES = [
  { k: "sql", nom: "SQL", p: ["notions", "sql", "reflexes"] },
  { k: "python", nom: "Python", p: ["bases", "api", "pandas", "python"] }
];
const langOf = k => (LANGUES.find(l => l.p.includes(k)) || {}).k || "tous";
let filt = { lang: piste, niv: "tous", stat: "tous" };""")
s4 = rep(s4, "const saveFilt = () => {", """if (!filt.langue || (filt.langue !== "tous" && !LANGUES.some(l => l.k === filt.langue))) filt.langue = filt.lang === "tous" ? "tous" : langOf(filt.lang);
const inLangue = x => filt.langue === "tous" || langOf(x.piste) === filt.langue;
const saveFilt = () => {""")
s4 = rep(s4, """  $("#fLang").innerHTML = opt("tous", `Tous (${cnt(ALL)})`, filt.lang) + PISTES.map(p => opt(p.k, `${p.nom} (${cnt(ALL.filter(x => x.piste === p.k))})`, filt.lang)).join("");
  const base = ALL.filter(x => (filt.lang === "tous" || x.piste === filt.lang) && !x.cache);""",
"""  $("#fLangue").innerHTML = opt("tous", `Tous (${cnt(ALL)})`, filt.langue) + LANGUES.map(l => opt(l.k, `${l.nom} (${cnt(ALL.filter(x => langOf(x.piste) === l.k))})`, filt.langue)).join("");
  const pistesL = PISTES.filter(p => filt.langue === "tous" || langOf(p.k) === filt.langue);
  if (filt.lang !== "tous" && !pistesL.some(p => p.k === filt.lang)) filt.lang = "tous";
  $("#fLang").innerHTML = opt("tous", `Toutes (${cnt(ALL.filter(inLangue))})`, filt.lang) + pistesL.map(p => opt(p.k, `${p.nom} (${cnt(ALL.filter(x => x.piste === p.k))})`, filt.lang)).join("");
  $("#fLangue").classList.toggle("on", filt.langue !== "tous");
  const base = ALL.filter(x => inLangue(x) && (filt.lang === "tous" || x.piste === filt.lang) && !x.cache);""")
s4 = rep(s4, """  $("#pisteIntro").textContent = filt.lang === "tous" ? `Tous les exercices, toutes pistes confondues. ${BIENTOT}.`""",
"""  $("#pisteIntro").textContent = filt.lang === "tous" && filt.langue !== "tous" ? `Tous les exercices ${(LANGUES.find(l => l.k === filt.langue) || {}).nom}, toutes pistes confondues : ${pistesL.map(p => p.nom).join(", ")}.` : filt.lang === "tous" ? `Tous les exercices, toutes pistes confondues. ${BIENTOT}.`""")
s4 = rep(s4, """["fLang", "fNiv", "fStat"].forEach(id => $("#" + id).addEventListener("change", e => {
  const k = { fLang: "lang", fNiv: "niv", fStat: "stat" }[id]; filt[k] = e.target.value;""",
"""$("#fLangue").addEventListener("change", e => { filt.langue = e.target.value; filt.lang = "tous"; saveFilt(); renderListePage(); });
["fLang", "fNiv", "fStat"].forEach(id => $("#" + id).addEventListener("change", e => {
  const k = { fLang: "lang", fNiv: "niv", fStat: "stat" }[id]; filt[k] = e.target.value;
  if (k === "lang" && filt.lang !== "tous") filt.langue = langOf(filt.lang);""")
s4 = rep(s4, """  if (filt.lang !== "tous" && filt.lang !== ex.piste) { filt.lang = ex.piste; saveFilt(); }""",
"""  if (filt.lang !== "tous" && filt.lang !== ex.piste) { filt.lang = ex.piste; filt.langue = langOf(ex.piste); saveFilt(); }
  if (filt.langue !== "tous" && filt.langue !== langOf(ex.piste)) { filt.langue = langOf(ex.piste); saveFilt(); }""")
h_patch52 = True

# --- HTML et CSS
h = h[:i4] + s4 + h[e4:]
h = h[:i2] + s2 + h[e2:]
h = rep(h, '<span class="ver">v40</span>', '<span class="ver">v52</span>')
h = rep(h, '<th class="c-lang" id="thLang">Langage</th>', '<th class="c-lang" id="thLang">Piste</th>')
h = rep(h, '<label class="filtre"><span>Langage</span><select id="fLang"></select></label>', '<label class="filtre"><span>Langage</span><select id="fLangue"></select></label>\n      <label class="filtre"><span>Piste</span><select id="fLang"></select></label>')
h = rep(h, '<div class="keybar" id="keybar" aria-label="Symboles"></div>', '<div class="keybar" id="keybar" aria-label="Symboles"></div>\n      <div class="keybar kwbar" id="kwbar" aria-label="Mots-clés SQL"></div>')
h = rep(h, "<td>CTE ou sous-requête puis <code>WHERE</code></td>", "<td>CTE puis <code>WHERE</code>, ou <code>QUALIFY</code> (accepté ici)</td>")
h = rep(h, 'vs.addEventListener("dblclick", () => { setEh(300); save(); });', 'vs.addEventListener("dblclick", () => { setEh(300); save(); });\n  window.__editorBy = d => { setEh(lay.eh + d); save(); };')
ic = h.index("</style>", h.index("<style>", 800))
h = h[:ic] + "\n" + rd("reflexes.css") + "\n" + rd("outils.css") + "\n" + rd("notions.css") + "\n" + rd("motscles.css") + "\n.autres-tables{font-size:12px;color:var(--muted,#888);margin-top:2px}\n" + h[ic:]
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, "atelier-v52.html")
open(out, "w", encoding="utf8").write(h)
print("ok", out, round(len(h) / 1e6, 2), "Mo")
