# Harnais Python de l'Atelier : exécution "façon notebook" et correction par tests.
# Tourne tel quel sous Pyodide (navigateur) et sous CPython (tests locaux : pytest_exos.py).
import ast, copy, io, json, math, sys, traceback, contextlib, itertools, datetime, decimal

MAX_OUT = 20000

def _try_pd():
    return sys.modules.get("pandas")

def _cell(v):
    """Valeur -> JSON simple (pour l'affichage et la comparaison)."""
    pd = _try_pd()
    if v is None:
        return None
    if pd is not None:
        try:
            if v is pd.NaT or (not isinstance(v, (str, bytes, list, tuple, dict)) and pd.isna(v)):
                return None
        except (TypeError, ValueError):
            pass
        if isinstance(v, pd.Timestamp):
            return v.strftime("%Y-%m-%d") if (v.hour, v.minute, v.second, v.microsecond) == (0, 0, 0, 0) else v.isoformat(sep=" ")
        if isinstance(v, pd.Timedelta):
            return str(v)
        if isinstance(v, pd.Period):
            return str(v)
    if isinstance(v, float) and math.isnan(v):
        return None
    if isinstance(v, (datetime.datetime,)):
        return v.isoformat(sep=" ")
    if isinstance(v, datetime.date):
        return v.isoformat()
    if isinstance(v, decimal.Decimal):
        return float(v)
    if hasattr(v, "item") and not isinstance(v, (list, dict, str)):
        try:
            return _cell(v.item())
        except Exception:
            pass
    if isinstance(v, (bool, int, float, str)):
        return v
    return repr(v)

def _table(v, max_rows=500):
    """DataFrame / Series -> {columns, values, index?}"""
    pd = _try_pd()
    if pd is None:
        return None
    if isinstance(v, pd.Series):
        v = v.to_frame(name=v.name if v.name is not None else 0)
        named = [n for n in v.index.names if n is not None]
        v = v.reset_index() if named or not isinstance(v.index, pd.RangeIndex) else v
    if not isinstance(v, pd.DataFrame):
        return None
    df = v
    named = [n for n in df.index.names if n is not None]
    if named or not (isinstance(df.index, pd.RangeIndex) and df.index.start == 0 and df.index.step == 1):
        df = df.reset_index()
    cols = [(" / ".join(map(str, c)) if isinstance(c, tuple) else str(c)) for c in df.columns]
    rows = [[_cell(x) for x in r] for r in df.head(max_rows).itertuples(index=False, name=None)]
    return {"columns": cols, "values": rows, "total": int(len(df)),
            "dtypes": [str(t) for t in df.dtypes]}

def _canon(df):
    """Index sans nom ignoré ; index nommé (après un groupby) remis en colonnes."""
    if any(n is not None for n in df.index.names):
        return df.reset_index()
    return df.reset_index(drop=True)

def _short(v, n=600):
    pd = _try_pd()
    try:
        if pd is not None and isinstance(v, (pd.DataFrame, pd.Series)):
            s = v.to_string(max_rows=30)
        else:
            s = repr(v)
    except Exception as e:
        s = "<affichage impossible : %s>" % e
    return s if len(s) <= n else s[:n] + " …"

def _clean_tb(exc, fname="<votre code>"):
    tb = traceback.extract_tb(exc.__traceback__)
    keep = [f for f in tb if f.filename == fname]
    lines = []
    for f in keep:
        lines.append("  ligne %d%s" % (f.lineno, (", dans " + f.name) if f.name != "<module>" else ""))
        if f.line:
            lines.append("    " + f.line.strip())
    msg = "".join(traceback.format_exception_only(type(exc), exc)).strip()
    return ("\n".join(lines) + "\n" if lines else "") + msg

def _src_line(code, lineno):
    try:
        return code.splitlines()[lineno - 1]
    except Exception:
        return ""

def _exec_user(code, env, fname="<votre code>"):
    """Exécute le code ; renvoie la valeur de la dernière expression (comme un notebook)."""
    import linecache
    linecache.cache[fname] = (len(code), None, code.splitlines(True), fname)
    tree = ast.parse(code, filename=fname)
    last = None
    if tree.body and isinstance(tree.body[-1], ast.Expr):
        last = ast.Expression(tree.body.pop().value)
    exec(compile(tree, fname, "exec"), env)
    if last is not None:
        env["__a_last__"] = True
        return eval(compile(last, fname, "eval"), env)
    return None

def make_env(datasets_json=None, setup=None):
    env = {"__name__": "__main__"}
    if datasets_json:
        ds = json.loads(datasets_json) if isinstance(datasets_json, str) else datasets_json
        if ds:
            import pandas as pd
            for name, d in ds.items():
                df = pd.DataFrame(d["rows"], columns=d["columns"])
                for c in d.get("dates", []):
                    df[c] = pd.to_datetime(df[c])
                env[name] = df
    if setup:
        exec(compile(setup, "<setup>", "exec"), env)
    return env

def run_code(code, datasets_json=None, setup=None):
    out = io.StringIO()
    res = {"stdout": "", "value": None, "table": None, "error": None}
    env = make_env(datasets_json, setup)
    try:
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
            v = _exec_user(code, env)
        if v is not None:
            t = _table(v)
            if t:
                res["table"] = t
            else:
                res["value"] = _short(v, 4000)
        elif env.get("__a_last__"):
            res["value"] = "None"
            res["none_hint"] = True
    except SyntaxError as e:
        res["error"] = "SyntaxError ligne %s : %s\n    %s" % (e.lineno, e.msg, (e.text or "").rstrip())
    except BaseException as e:
        res["error"] = _clean_tb(e)
    s = out.getvalue()
    res["stdout"] = s if len(s) <= MAX_OUT else s[:MAX_OUT] + "\n… (sortie tronquée)"
    return json.dumps(res)

# ---------- comparaison ----------
def _norm(v, unordered=False):
    pd = _try_pd()
    if pd is not None and isinstance(v, (pd.DataFrame, pd.Series)):
        t = _table(_canon(v) if isinstance(v, pd.DataFrame) else v, max_rows=10**9)
        return {"__df__": True, "columns": t["columns"], "values": t["values"]}
    if isinstance(v, dict):
        return {str(k) if not isinstance(k, (int, str, tuple)) else k: _norm(x, unordered) for k, x in v.items()}
    if isinstance(v, (list, tuple)):
        return [_norm(x, unordered) for x in v] if not isinstance(v, tuple) else tuple(_norm(x, unordered) for x in v)
    if isinstance(v, (set, frozenset)):
        return sorted((_norm(x) for x in v), key=repr)
    if hasattr(v, "__iter__") and not isinstance(v, (str, bytes, dict)) and type(v).__name__ in ("generator", "map", "filter", "zip"):
        return ("__iterator__",)
    return _cell(v) if not isinstance(v, (int, float, str, bool, type(None))) else v

def _eq(a, b, tol):
    if isinstance(a, bool) or isinstance(b, bool):
        return a is b or a == b and type(a) == type(b)
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return abs(a - b) <= tol
    if isinstance(a, dict) and isinstance(b, dict):
        return a.keys() == b.keys() and all(_eq(a[k], b[k], tol) for k in a)
    if isinstance(a, (list, tuple)) and isinstance(b, (list, tuple)):
        return type(a) == type(b) and len(a) == len(b) and all(_eq(x, y, tol) for x, y in zip(a, b))
    return a == b

def _df_rows_sorted(vals):
    return sorted(vals, key=lambda r: [(x is None, str(type(x).__name__) if not isinstance(x, (int, float)) else "num", x if isinstance(x, (int, float)) else str(x)) for x in r])

def compare(got, exp, mode="exact", tol=1e-6):
    """Renvoie (ok, raison). mode : exact | unordered (liste dont l'ordre ne compte pas) | df | df_unordered"""
    pd = _try_pd()
    if mode.startswith("df"):
        if pd is None or not isinstance(got, pd.DataFrame):
            return False, "la fonction doit renvoyer un DataFrame (elle a renvoyé %s)" % type(got).__name__
        g, e = _norm(got), _norm(exp)
        if g["columns"] != e["columns"]:
            return False, "colonnes %s, attendu %s" % (g["columns"], e["columns"])
        if len(g["values"]) != len(e["values"]):
            return False, "%d lignes, attendu %d" % (len(g["values"]), len(e["values"]))
        gv, ev = g["values"], e["values"]
        if mode == "df_unordered":
            gv, ev = _df_rows_sorted(gv), _df_rows_sorted(ev)
        for i, (r1, r2) in enumerate(zip(gv, ev)):
            for j, (x, y) in enumerate(zip(r1, r2)):
                if not _eq(x, y, max(tol, 0.01) if isinstance(y, float) else tol):
                    return False, "ligne %d, colonne « %s » : %r au lieu de %r" % (i + 1, e["columns"][j], x, y)
        return True, ""
    g, e = _norm(got), _norm(exp)
    if g == ("__iterator__",) and e != ("__iterator__",):
        return False, "la fonction renvoie un itérateur paresseux, la valeur attendue est %s" % type(exp).__name__
    if mode == "unordered" and isinstance(g, list) and isinstance(e, list):
        if len(g) != len(e):
            return False, "%d éléments, attendu %d" % (len(g), len(e))
        g, e = sorted(g, key=repr), sorted(e, key=repr)
    if type(g) != type(e) and not (isinstance(g, (int, float)) and isinstance(e, (int, float)) and not isinstance(g, bool)):
        return False, "type %s, attendu %s" % (type(got).__name__, type(exp).__name__)
    return (True, "") if _eq(g, e, tol) else (False, "")

def run_tests(user_code, sol_code, spec_json, datasets_json=None):
    """spec : {"fn": "nom", "cases": [{"call": "f(...)", "label"?: "...", "hidden"?: bool}], "compare": mode, "setup"?: code}"""
    spec = json.loads(spec_json)
    fn = spec["fn"]
    out = io.StringIO()
    res = {"ok": False, "passed": 0, "total": len(spec["cases"]), "cases": [], "error": None, "stdout": ""}
    uenv = make_env(datasets_json, spec.get("setup"))
    try:
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
            _exec_user(user_code, uenv)
    except SyntaxError as e:
        res["error"] = "SyntaxError ligne %s : %s\n    %s" % (e.lineno, e.msg, (e.text or "").rstrip())
        return json.dumps(res)
    except BaseException as e:
        res["error"] = "Votre code plante avant les tests :\n" + _clean_tb(e)
        return json.dumps(res)
    if fn not in uenv or not callable(uenv[fn]):
        res["error"] = "Je ne trouve pas « %s » dans votre code. Gardez le nom et la signature donnés dans l'énoncé." % fn
        return json.dumps(res)
    renv = make_env(datasets_json, spec.get("setup"))
    exec(compile(sol_code, "<solution>", "exec"), renv)
    for i, case in enumerate(spec["cases"]):
        call = case["call"]
        item = {"n": i + 1, "label": case.get("label") or call, "hidden": bool(case.get("hidden")), "ok": False}
        try:
            renv_c = dict(renv); renv_c["f"] = renv[fn]
            exp = eval(call, renv_c)
            if hasattr(exp, "__next__"):
                exp = list(exp)
        except BaseException as e:
            exp_err = type(e).__name__
            exp = None
        else:
            exp_err = None
        try:
            uenv_c = dict(uenv); uenv_c["f"] = uenv[fn]
            with contextlib.redirect_stdout(out):
                got = eval(call, uenv_c)
                if hasattr(got, "__next__") and exp_err is None and not hasattr(exp, "__next__"):
                    got = list(got)
            got_err = None
        except BaseException as e:
            got_err = e
        if exp_err:
            # le cas attend une exception
            if got_err is not None and type(got_err).__name__ == exp_err:
                item["ok"] = True
            else:
                item["why"] = "attendu : lever %s" % exp_err
                item["got"] = ("%s : %s" % (type(got_err).__name__, got_err)) if got_err else _short(got)
        elif got_err is not None:
            item["why"] = "erreur"
            item["got"] = _clean_tb(got_err)
            item["expected"] = _short(exp)
        else:
            ok, why = compare(got, exp, spec.get("compare", "exact"), spec.get("tol", 1e-6))
            item["ok"] = ok
            if not ok:
                item["why"] = why
                item["got"] = _short(got)
                item["expected"] = _short(exp)
                if mode_is_df(spec) and _try_pd() is not None:
                    try:
                        item["got_table"] = _table(_canon(got)) if isinstance(got, _try_pd().DataFrame) else None
                        item["exp_table"] = _table(_canon(exp))
                    except Exception:
                        pass
        if item["ok"]:
            res["passed"] += 1
        res["cases"].append(item)
    res["ok"] = res["passed"] == res["total"]
    s = out.getvalue()
    res["stdout"] = s if len(s) <= MAX_OUT else s[:MAX_OUT] + "\n… (sortie tronquée)"
    return json.dumps(res)

def mode_is_df(spec):
    return spec.get("compare", "").startswith("df")
