/* Moteur Python (Pyodide) commun au worker (pyodide/worker.js) et au repli dans la page.
   G = self (worker) ou window. Toutes les méthodes renvoient des chaînes JSON produites par pyharness.py. */
function createPyEngine(G) {
  let py = null;
  const loaded = new Set();
  const quiet = { messageCallback: () => {}, errorCallback: () => {} };
  return {
    async init(base, harness) {
      // si le serveur ne renvoie pas application/wasm, instantiateStreaming échoue : on retombe sur instantiate
      if (WebAssembly.instantiateStreaming && !WebAssembly.__atelierPatch) {
        const orig = WebAssembly.instantiateStreaming.bind(WebAssembly);
        WebAssembly.instantiateStreaming = async (resp, imports) => {
          const r = await resp;
          try { return await orig(r.clone(), imports); }
          catch (e) { return WebAssembly.instantiate(await r.arrayBuffer(), imports); }
        };
        WebAssembly.__atelierPatch = true;
      }
      // l'hébergeur ne sert pas les .zip : ils sont publiés en « x.zip.wasm » ; on redirige les fetch de Pyodide
      if (!G.__atelierFetch) {
        const of = G.fetch.bind(G);
        G.fetch = (input, init) => {
          const u = typeof input === "string" ? input : input instanceof URL ? input.href : input && input.url;
          if (u && u.startsWith(base) && /\.zip$/.test(u)) return of(u + ".wasm", init);
          return of(input, init);
        };
        G.__atelierFetch = true;
      }
      if (typeof G.loadPyodide !== "function") {
        if (typeof importScripts === "function") importScripts(base + "pyodide.js");
        else await new Promise((ok, ko) => {
          const s = document.createElement("script");
          s.src = base + "pyodide.js"; s.onload = ok; s.onerror = () => ko(new Error("pyodide.js introuvable"));
          document.head.appendChild(s);
        });
      }
      py = await G.loadPyodide({ indexURL: base, lockFileURL: base + "pyodide-lock.json", stdout: () => {}, stderr: () => {} });
      py.FS.mkdirTree("/home/pyodide");
      py.FS.writeFile("/home/pyodide/pyharness.py", harness);
      py.runPython("import sys\nif '/home/pyodide' not in sys.path: sys.path.insert(0, '/home/pyodide')\nimport pyharness");
      return JSON.stringify({ pyodide: py.version, python: py.runPython("import sys; sys.version.split()[0]") });
    },
    async load(pkgs) {
      const todo = (pkgs || []).filter(p => !loaded.has(p));
      if (todo.length) { await py.loadPackage(todo, quiet); todo.forEach(p => loaded.add(p)); }
      if (todo.includes("pandas")) py.runPython("import pandas, numpy");
      return "true";
    },
    async prep(code) {
      // charge numpy / pandas si le code les importe (seuls les paquets publiés sont dans le lock)
      try { await py.loadPackagesFromImports(code || "", quiet); } catch (e) {}
      return "true";
    },
    run(code, datasets, setup) {
      const h = py.pyimport("pyharness");
      try { return h.run_code(code, datasets || null, setup || null); } finally { h.destroy(); }
    },
    test(user, sol, spec, datasets) {
      const h = py.pyimport("pyharness");
      try { return h.run_tests(user, sol, spec, datasets || null); } finally { h.destroy(); }
    }
  };
}

/* Colle du worker : publié sous pyodide/worker.js = pyengine.js + ce fichier. */
const ENGINE = createPyEngine(self);
self.onmessage = async (e) => {
  const m = e.data || {};
  try {
    let r;
    if (m.type === "init") r = await ENGINE.init(m.base, m.harness);
    else if (m.type === "load") r = await ENGINE.load(m.pkgs);
    else if (m.type === "prep") r = await ENGINE.prep(m.code);
    else if (m.type === "run") r = ENGINE.run(m.code, m.datasets, m.setup);
    else if (m.type === "test") r = ENGINE.test(m.user, m.sol, m.spec, m.datasets);
    else throw new Error("message inconnu : " + m.type);
    self.postMessage({ id: m.id, result: r });
  } catch (err) {
    self.postMessage({ id: m.id, error: (err && err.message) || String(err) });
  }
};
self.postMessage({ id: 0, result: "hello" });
