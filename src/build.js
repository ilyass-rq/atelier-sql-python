// node build.js <dossier_sortie> [<dossier_pyodide_source>]
// Produit index.html (tout inliné) + pyodide/ (moteur Python publié en fichiers annexes).
// PGlite (pglite/…) n'est pas regénéré : ces fichiers sont déjà publiés et gardés d'une version à l'autre.
const fs = require("fs"), path = require("path");
const D = __dirname, OUT = process.argv[2], PYSRC = process.argv[3];
const NM = process.env.NM || path.join(OUT, "..", "node_modules");
const rd = f => fs.readFileSync(f, "utf8");
const PYFILES = ["pyexos.js", "pybases.js", "pyapi.js", "pdexos.js", "pdbases.js"];   // l'ordre compte
const noExports = s => s.split("\n").filter(l => !/module\.exports/.test(l)).join("\n");
let html = rd(path.join(D, "template.html"));
const put = (tag, val) => { if (!html.includes(tag)) throw new Error("balise absente : " + tag); html = html.split(tag).join(val); };
put("/*__CMCSS__*/", rd(path.join(NM, "codemirror/lib/codemirror.css")));
put("/*__SQLJS__*/", rd(path.join(NM, "sql.js/dist/sql-asm.js")));
put("/*__EXOS__*/", noExports(rd(path.join(D, "exos.js"))));
put("/*__SF__*/", noExports(rd(path.join(D, "snowflake.js"))));
put("/*__COMPARE__*/", noExports(rd(path.join(D, "compare.js"))));
if (html.includes("/*__PYEXOS__*/")) {
  put("/*__PYEXOS__*/", PYFILES.map(f => rd(path.join(D, f))).join("\n"));
  put("/*__PYENGINE__*/", rd(path.join(D, "pyengine.js")) + "\nconst PYHARNESS = " + JSON.stringify(rd(path.join(D, "pyharness.py"))).replace(/<\//g, "<\\/") + ";\n");
}
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "index.html"), html);
if (PYSRC) {
  const P = path.join(OUT, "pyodide"); fs.mkdirSync(P, { recursive: true });
  for (const f of ["pyodide.js", "pyodide.asm.js", "pyodide.asm.wasm"]) fs.copyFileSync(path.join(PYSRC, f), path.join(P, f));
  // .zip n'est pas un type servi : publié en .zip.wasm, pyengine.js redirige les fetch
  fs.copyFileSync(path.join(PYSRC, "python_stdlib.zip"), path.join(P, "python_stdlib.zip.wasm"));
  // lock réduit aux paquets publiés ; les .whl sont renommés .zip (type servi), le chargeur de Pyodide les décompresse pareil
  const KEEP = ["numpy", "pandas", "python-dateutil", "pytz", "six", "tzdata", "jinja2", "markupsafe", "sqlite3"];
  const lock = JSON.parse(rd(path.join(PYSRC, "pyodide-lock.json")));
  const pk = {};
  for (const k of KEEP) {
    const p = Object.assign({}, lock.packages[k]);
    const zip = p.file_name.replace(/\.whl$/, ".zip");
    fs.copyFileSync(path.join(PYSRC, p.file_name), path.join(P, zip + ".wasm"));
    p.file_name = zip; p.depends = (p.depends || []).filter(d => KEEP.includes(d)); pk[k] = p;
  }
  lock.packages = pk;
  fs.writeFileSync(path.join(P, "pyodide-lock.json"), JSON.stringify(lock));
  fs.writeFileSync(path.join(P, "worker.js"), rd(path.join(D, "pyengine.js")) + "\n" + rd(path.join(D, "pyworker-glue.js")));
}
console.log("ok", path.join(OUT, "index.html"), (html.length / 1e6).toFixed(2) + " Mo");
