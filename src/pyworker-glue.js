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
