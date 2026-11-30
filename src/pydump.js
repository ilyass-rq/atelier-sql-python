// node pydump.js > exos.json : exporte PYEXOS (+ PYDATA) en JSON pour les tests Python
const fs = require("fs"), vm = require("vm");
const ctx = {}; vm.createContext(ctx);
for (const f of ["pyexos.js", "pybases.js", "pyapi.js", "pdexos.js", "pdbases.js"]) if (fs.existsSync(__dirname + "/" + f)) vm.runInContext(fs.readFileSync(__dirname + "/" + f, "utf8"), ctx, { filename: f });
vm.runInContext("this.__out = JSON.stringify({ exos: PYEXOS, data: typeof PYDATA === 'undefined' ? {} : PYDATA })", ctx);
process.stdout.write(ctx.__out);
