# Fausses solutions plausibles : elles doivent ÉCHOUER aux tests (vérifié par pytest_exos.py).
PIEGES = {
"py-dedoublonner": ['''def dedoublonner(events):
    d = {}
    for e in events:
        if e["id"] not in d or e["ts"] > d[e["id"]]["ts"]: d[e["id"]] = e
    return [d[k] for k in sorted(d)]'''],
"py-lots": ['''def par_lots(iterable, taille):
    if taille < 1: raise ValueError()
    l = list(iterable)
    return [l[i:i+taille] for i in range(0, len(l), taille)]''',
'''from itertools import islice
def par_lots(iterable, taille):
    if taille < 1: raise ValueError()
    it = iter(iterable)
    while True:
        lot = list(islice(it, taille))
        if not lot: return
        yield lot'''],
"py-intervalles": ['''def fusionner(c):
    res = []
    for d, f in sorted(c):
        if res and d < res[-1][1]: res[-1] = (res[-1][0], max(res[-1][1], f))
        else: res.append((d, f))
    return res'''],
"py-sessions": ['''def sessions(clics, gap=1800):
    res = []
    for u in sorted({u for u, _ in clics}):
        t = sorted(ts for x, ts in clics if x == u); d = t[0]; n = 0; prev = t[0]
        for ts in t:
            if ts - d > gap: res.append((u, d, prev, n)); d = ts; n = 0
            prev = ts; n += 1
        res.append((u, d, prev, n))
    return res'''],
"py-retry": ['''import time
def retry(max_essais=3, exceptions=(Exception,), base=1.0, dormir=time.sleep):
    def deco(fn):
        def env(*a, **k):
            for i in range(1, max_essais + 1):
                try: return fn(*a, **k)
                except exceptions:
                    if i == max_essais: raise
                    dormir(base * 2 ** (i - 1))
        return env
    return deco'''],
"py-schema": ['''import datetime
def valider(records, schema):
    T = {"int": int, "float": (int, float), "str": str}
    ok, err = [], []
    for i, r in enumerate(records):
        e = []
        for c, rg in schema.items():
            v = r.get(c)
            if v is None:
                if rg["requis"]: e.append((i, c, "manquant"))
            elif rg["type"] == "date":
                try: datetime.date.fromisoformat(v)
                except Exception: e.append((i, c, "type"))
            elif not isinstance(v, T[rg["type"]]): e.append((i, c, "type"))
        (err.extend(e) if e else ok.append(r))
    return ok, err'''],
"py-csv": ['''def ca_par_pays_mois(texte):
    tot = {}
    for l in texte.strip().split("\\n")[1:]:
        p = l.split(",")
        try: m = float(p[4].replace(",", "."))
        except Exception: continue
        k = (p[3].strip().upper(), p[1][:7]); tot[k] = round(tot.get(k, 0) + m, 2)
    return tot'''],
"py-pagination": ['''def tout_recuperer(fetch_page):
    items, ids, c = [], set(), None
    while True:
        p = fetch_page(c)
        if not p["items"]: return items
        for it in p["items"]:
            if it["id"] not in ids: ids.add(it["id"]); items.append(it)
        c = p["next"]
        if c is None: return items'''],
"pd-anti-jointure": ['''import pandas as pd
def clients_inactifs(customers, orders):
    m = customers.merge(orders, on="customer_id", how="left")
    m = m[m["status"] != "annulee"]
    return m[m["order_id"].isna()][["customer_id", "name"]].sort_values("customer_id")'''],
"pd-ca-cumule": ['''import pandas as pd
def ca_mensuel(orders):
    ok = orders[orders.status != "annulee"]
    s = ok.groupby(ok.order_date.dt.strftime("%Y-%m"))["amount"].sum()
    return pd.DataFrame({"mois": s.index, "ca": s.round(2).values, "ca_cumule": s.cumsum().round(2).values})'''],
"pd-moyenne-mobile": ['''import pandas as pd
def moyenne_mobile(capteurs):
    c = capteurs.sort_values(["sensor_id", "ts"]).reset_index(drop=True)
    c["moy_1h"] = c.groupby("sensor_id")["value"].transform(lambda s: s.rolling(3, min_periods=1).mean()).round(2)
    return c'''],
"pd-sessions": ['''import pandas as pd
def sessions(clics):
    c = clics.sort_values(["user_id", "ts"]).copy()
    e = c.groupby("user_id")["ts"].diff()
    c["session"] = (e.isna() | (e >= pd.Timedelta(minutes=30))).astype(int).groupby(c.user_id).cumsum()
    return c.groupby(["user_id", "session"], as_index=False).agg(debut=("ts", "min"), fin=("ts", "max"), nb_clics=("ts", "size"))'''],
"pd-merge-asof": ['''import pandas as pd
def convertir_eur(transactions, taux):
    m = pd.merge_asof(transactions.sort_values("ts"), taux.sort_values("date"), left_on="ts", right_on="date", by="currency")
    m["montant_eur"] = (m.amount * m.rate).round(2)
    return m[["tx_id", "currency", "amount", "rate", "montant_eur"]].sort_values("tx_id")'''],
"pd-deuxieme-salaire": ['''import pandas as pd
def deuxieme_salaire(e):
    e = e.copy(); e["r"] = e.groupby("department")["salary"].rank(method="first", ascending=False)
    return e[e.r == 2][["department", "salary"]].rename(columns={"salary": "salaire"}).sort_values("department")'''],
}
