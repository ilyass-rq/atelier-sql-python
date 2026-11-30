/* Comparaison résultat / attendu. Les nombres sont comparés à 0,01 près,
   les noms de colonnes ne comptent pas (seuls leur nombre et leur ordre). */
function normVal(v) {
  if (v === null || v === undefined) return "∅";
  if (typeof v === "number") return (Math.round(v * 100) / 100).toFixed(2);
  if (typeof v === "string" && /^-?\d+(\.\d+)?$/.test(v.trim())) return (Math.round(parseFloat(v) * 100) / 100).toFixed(2);
  return String(v).trim();
}
function rowKey(r) { return r.map(normVal).join("␟"); }
function fmtRow(r) { return "(" + r.map(v => v === null ? "NULL" : String(v)).join(", ") + ")"; }

function compareResults(got, exp, ordered) {
  // got / exp : {columns:[], values:[[]]}
  const gc = got.columns.length, ec = exp.columns.length;
  if (gc !== ec) {
    return { ok: false, titre: "Mauvais nombre de colonnes",
      detail: `Votre requête renvoie ${gc} colonne${gc > 1 ? "s" : ""}, il en faut ${ec} : ${exp.columns.join(", ")}.` };
  }
  const gk = got.values.map(rowKey), ek = exp.values.map(rowKey);
  const count = a => a.reduce((m, k) => (m.set(k, (m.get(k) || 0) + 1), m), new Map());
  const gm = count(gk), em = count(ek);
  const missing = [], extra = [];
  em.forEach((n, k) => { const d = n - (gm.get(k) || 0); if (d > 0) missing.push(k); });
  gm.forEach((n, k) => { const d = n - (em.get(k) || 0); if (d > 0) extra.push(k); });
  const sameSet = missing.length === 0 && extra.length === 0;
  if (sameSet) {
    if (ordered && gk.join("\n") !== ek.join("\n")) {
      return { ok: false, titre: "Les bonnes lignes, mais pas dans le bon ordre",
        detail: "L'énoncé impose un tri. Vérifiez votre ORDER BY final (l'ORDER BY d'une fenêtre ne trie pas le résultat)." };
    }
    return { ok: true, titre: "Correct", detail: `${exp.values.length} ligne${exp.values.length > 1 ? "s" : ""}, toutes justes.` };
  }
  const pick = (keys, rows) => { const i = rows.map(rowKey).indexOf(keys[0]); return fmtRow(rows[i]); };
  let detail = `Vous renvoyez ${got.values.length} ligne${got.values.length > 1 ? "s" : ""}, il en faut ${exp.values.length}.`;
  if (got.values.length === exp.values.length) detail = `Le nombre de lignes est bon (${exp.values.length}), mais certaines valeurs diffèrent.`;
  const lignes = [];
  if (extra.length) {
    const dup = extra.find(k => (em.get(k) || 0) > 0);
    if (dup) lignes.push(`Ligne en double : ${pick([dup], got.values)}. Pensez à DISTINCT ou à la granularité de vos jointures.`);
    else lignes.push(`Ligne en trop, par exemple ${pick(extra, got.values)}.`);
  }
  if (missing.length) lignes.push(`Il manque ${missing.length} ligne${missing.length > 1 ? "s" : ""}.`);
  return { ok: false, titre: "Incorrect", detail, lignes };
}
if (typeof module !== "undefined") module.exports = { compareResults };
