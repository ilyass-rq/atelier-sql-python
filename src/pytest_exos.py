# Vérifie chaque exo Python/pandas : la solution passe tous les tests, le code de départ échoue,
# et les « pièges » (fausses solutions) de pieges.py échouent.  python pytest_exos.py exos.json
import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pyharness as H
d = json.load(open(sys.argv[1]))
pieges = {}
pf = os.path.join(os.path.dirname(os.path.abspath(__file__)), "pieges.py")
if os.path.exists(pf):
    ns = {}; exec(open(pf).read(), ns); pieges = ns["PIEGES"]
bad = 0
for ex in d["exos"]:
    ds = {k: d["data"][k] for k in ex.get("datasets", [])} or None
    spec = json.dumps({k: ex.get(k) for k in ("fn", "cases", "compare", "setup", "tol") if ex.get(k) is not None})
    r = json.loads(H.run_tests(ex["solution"], ex["solution"], spec, json.dumps(ds) if ds else None))
    if not r["ok"]:
        bad += 1; print("SOLUTION KO", ex["id"], r["error"], [c for c in r["cases"] if not c["ok"]]); continue
    s = json.loads(H.run_tests(ex["starter"], ex["solution"], spec, json.dumps(ds) if ds else None))
    if s["ok"]:
        bad += 1; print("STARTER PASSE", ex["id"])
    for i, p in enumerate(pieges.get(ex["id"], [])):
        q = json.loads(H.run_tests(p, ex["solution"], spec, json.dumps(ds) if ds else None))
        if q["ok"]:
            bad += 1; print("PIEGE PASSE", ex["id"], i)
        else:
            print("  ok piège", ex["id"], i, "→", (q["error"] or next(c for c in q["cases"] if not c["ok"])["label"])[:80])
    run = json.loads(H.run_code(ex["starter"], json.dumps(ds) if ds else None, ex.get("setup")))
    print("ok", ex["id"], f'{r["passed"]}/{r["total"]}', "| starter:", (run["error"] or run["value"] or ("table" if run["table"] else "") or run["stdout"])[:60].replace("\n", " "))
print("ÉCHECS :", bad); sys.exit(1 if bad else 0)
