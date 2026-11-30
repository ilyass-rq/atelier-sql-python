// node rtest.js : vérifie les solutions des réflexes (SQLite = attendu, PG, Snowflake traduit)
const fs = require("fs"), vm = require("vm"), path = require("path");
const NM = "/tmp/claude-0/nm/node_modules";
const initSqlJs = require(NM + "/sql.js/dist/sql-asm.js");
const code = fs.readFileSync(process.argv[2] || "s2p.js", "utf8") + "\n" + fs.readFileSync("/mnt/project-files/atelier-sql/reflexes.js", "utf8") + "\n" + fs.readFileSync("/mnt/project-files/atelier-sql/outils.js", "utf8") + "\n" + fs.readFileSync("/mnt/project-files/atelier-sql/notions.js", "utf8") + "\n" + fs.readFileSync("/mnt/project-files/atelier-sql/notions2.js", "utf8") + "\n" + fs.readFileSync("/mnt/project-files/atelier-sql/notions3.js", "utf8")
  + "\n;globalThis.__X = { DATASETS, EXOS, SF, compareResults, pgDatasetSql, BAC_PIEGES, OUTILS };";
vm.runInThisContext(code);
const { DATASETS, EXOS, SF, compareResults, pgDatasetSql } = globalThis.__X;
(async () => {
  const SQL = await initSqlJs();
  let DS = "bac"; const run = (sql, sf) => { const db = new SQL.Database(); db.exec(DATASETS[DS].sql); if (sf) SF.register(db);
    let s = sql.replace(/;\s*$/, ""), st;
    if (sf) { try { st = db.prepare(SF.translate(s, "A")); } catch (e) { st = db.prepare(SF.translate(s, "B")); } } else st = db.prepare(s);
    let columns = st.getColumnNames(), values = []; while (st.step()) values.push(st.get()); st.free(); db.close();
    const keep = columns.map((c, i) => /^__qualify_\d+$/.test(c) ? -1 : i).filter(i => i >= 0);
    return { columns: keep.map(i => columns[i]), values: values.map(v => keep.map(i => v[i])) }; };
  const { PGlite } = await import(NM + "/@electric-sql/pglite/dist/index.js");
  const pg = await PGlite.create({ parsers: { 1082: s => s, 1114: s => s, 1184: s => s, 1700: s => Number(s), 20: s => Number(s) } });
  for (const k of ["bac","mini"]) await pg.exec(`CREATE SCHEMA ${k}; SET search_path TO ${k}; ${pgDatasetSql(DATASETS[k].sql)}`);
  const runPg = async sql => { let q = sql, alt = null; if (SF.hasQualify(q)) { alt = SF.qualifyOnly(q, "B"); q = SF.qualifyOnly(q, "A"); }
    let r; try { r = await pg.query(q, [], { rowMode: "array" }); } catch (e) { if (!alt) throw e; r = await pg.query(alt, [], { rowMode: "array" }); }
    let columns = r.fields.map(f => f.name), values = r.rows;
    const keep = columns.map((c, i) => /^__qualify_\d+$/.test(c) ? -1 : i).filter(i => i >= 0);
    return { columns: keep.map(i => columns[i]), values: values.map(v => keep.map(i => v[i])) }; };
  let bad = 0;
  for (const ex of EXOS.filter(x => (x.dataset === "bac" || x.dataset === "mini") && !x.libre)) {
    DS = ex.dataset; await pg.exec(`SET search_path TO ${DS}`);
    if (ex.exemple) { for (const [n, f] of [["ex-lite", () => run(ex.exemple)], ["ex-pg", () => runPg(ex.exemple_pg || ex.exemple)], ["ex-sf", () => run(ex.exemple_sf || ex.exemple, true)]]) { try { const r = await f(); if (process.env.V) console.log(n, JSON.stringify(r.values).slice(0,200)); } catch (e) { console.log(ex.id, n, "ERR", e.message); } } }
    const exp = run(ex.solution);
    const out = [ex.id.padEnd(26), exp.values.length + " l."];
    for (const [nm, f] of [["pg", () => runPg(ex.solution_pg)], ["pg-sfsyntaxe", () => runPg(ex.solution_sf)], ["sf", () => run(ex.solution_sf, true)]]) {
      try { const v = compareResults(await f(), exp, ex.ordered); out.push(nm + (v.ok ? " ok" : " KO " + v.titre + " " + v.detail)); if (!v.ok && nm !== "pg-sfsyntaxe") bad++; }
      catch (e) { out.push(nm + " ERR " + e.message); if (nm !== "pg-sfsyntaxe") bad++; }
    }
    if (exp.columns.length !== ex.colonnes.length) { out.push("COLONNES ≠"); bad++; }
    console.log(out.join(" | "));
    if (process.env.V) console.log(JSON.stringify(exp.values));
  }
  console.log(bad ? bad + " problème(s)" : "tout est bon");
})();
