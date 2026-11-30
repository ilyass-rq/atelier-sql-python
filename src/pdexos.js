/* ==========================================================================
   PISTE PANDAS : jeux de données (affichés dans la fiche, chargés en DataFrame)
   et exos. Les colonnes listées dans `dates` sont converties avec pd.to_datetime.
   ========================================================================== */
const PYDATA = {
  orders: { titre: "Commandes", columns: ["order_id", "customer_id", "order_date", "amount", "status"], dates: ["order_date"], rows: [
    [101, 1, "2026-01-05", 89.90, "livree"], [102, 1, "2026-01-20", 120.00, "livree"], [103, 1, "2026-03-02", 45.50, "annulee"],
    [104, 2, "2026-01-11", 60.00, "livree"], [105, 2, "2026-02-11", 75.00, "expediee"], [106, 2, "2026-02-11", 30.00, "livree"],
    [107, 2, "2026-04-18", 99.99, "livree"], [108, 3, "2026-02-01", 15.00, "livree"], [109, 3, "2026-02-27", 42.00, "annulee"],
    [110, 3, "2026-03-15", 18.00, "livree"], [111, 4, "2026-03-02", 250.00, "livree"], [112, 4, "2026-03-28", 19.90, "expediee"],
    [113, 5, "2025-11-10", 33.00, "livree"], [114, 5, "2026-04-09", 51.00, "livree"], [115, 6, "2026-04-06", 140.00, "annulee"],
    [116, 7, "2026-03-03", 22.00, "livree"], [117, 7, "2026-03-03", 50.00, "livree"], [118, 4, "2026-01-15", 50.00, "livree"]] },
  customers: { titre: "Clients", columns: ["customer_id", "name", "city"], rows: [
    [1, "Alice", "Paris"], [2, "Bruno", "Lyon"], [3, "Chloé", "Lille"], [4, "David", "Paris"],
    [5, "Emma", "Lyon"], [6, "Farid", "Marseille"], [7, "Gaëlle", "Bordeaux"], [8, "Hamza", "Toulouse"]] },
  employes: { titre: "Employés", columns: ["employee_id", "name", "department", "salary"], rows: [
    [1, "Sophie", "Engineering", 9500], [2, "Karim", "Engineering", 7200], [3, "Léa", "Engineering", 7200], [4, "Hugo", "Engineering", 5800],
    [14, "Omar", "Engineering", 9500], [5, "Nadia", "Sales", 6800], [6, "Thomas", "Sales", 6900], [7, "Inès", "Sales", 4500],
    [8, "Yanis", "Sales", 4500], [9, "Camille", "Marketing", 6100], [10, "Mehdi", "Marketing", 6100], [12, "Paul", "Finance", 8000],
    [11, "Julie", "Data", 6000], [15, "Lucas", "Data", 7000], [13, "Sarah", "Data", null]] },
  versions: { titre: "Versions de comptes (CDC)", columns: ["id", "updated_at", "email", "plan"], dates: ["updated_at"], rows: [
    [1, "2026-01-01 08:00", "a@x.fr", "free"], [2, "2026-02-10 09:30", "b@x.fr", "free"], [1, "2026-03-01 10:00", "a@x.fr", "pro"],
    [3, "2026-01-05 12:00", "c@x.fr", "pro"], [3, "2026-02-01 07:45", "c2@x.fr", "pro"], [3, "2026-01-20 18:00", "c@x.fr", "team"],
    [4, "2026-02-14 00:00", "d@x.fr", "free"]] },
  capteurs: { titre: "Mesures de capteurs", columns: ["sensor_id", "ts", "value"], dates: ["ts"], rows: [
    ["A", "2026-10-01 08:00", 10.0], ["A", "2026-10-01 08:20", 14.0], ["B", "2026-10-01 08:05", 100.0], ["A", "2026-10-01 08:50", 12.0],
    ["A", "2026-10-01 09:10", 20.0], ["B", "2026-10-01 08:06", 102.0], ["A", "2026-10-01 10:30", 8.0], ["B", "2026-10-01 09:30", 90.0]] },
  clics: { titre: "Clics", columns: ["user_id", "ts"], dates: ["ts"], rows: [
    ["u1", "2026-10-01 10:00"], ["u2", "2026-10-01 09:00"], ["u1", "2026-10-01 10:39"], ["u1", "2026-10-01 10:10"],
    ["u2", "2026-10-01 09:30"], ["u1", "2026-10-01 11:15"], ["u3", "2026-10-01 14:00"], ["u2", "2026-10-01 10:01"], ["u1", "2026-10-01 11:20"]] },
  taux: { titre: "Taux de change (1 unité = x EUR)", columns: ["date", "currency", "rate"], dates: ["date"], rows: [
    ["2026-10-01", "USD", 0.92], ["2026-10-03", "USD", 0.93], ["2026-10-01", "GBP", 1.15], ["2026-10-05", "GBP", 1.16]] },
  transactions: { titre: "Transactions", columns: ["tx_id", "ts", "currency", "amount"], dates: ["ts"], rows: [
    [1, "2026-10-01 09:00", "USD", 100.0], [2, "2026-10-02 12:00", "USD", 50.0], [3, "2026-10-03 00:00", "USD", 10.0],
    [4, "2026-10-04 15:00", "GBP", 20.0], [5, "2026-10-05 18:00", "GBP", 30.0], [6, "2026-10-02 11:00", "EUR", 70.0],
    [7, "2026-09-30 23:00", "GBP", 5.0], [8, "2026-10-06 08:00", "JPY", 1000.0]] },
  inscriptions: { titre: "Inscriptions", columns: ["user_id", "email", "pays", "age", "date_inscription"], rows: [
    [1, "a@x.fr", "FR", 34, "2026-01-02"], [2, null, "FR", null, "2026-01-03"], [3, "c@x.fr", null, 29, null],
    [4, "c@x.fr", "BE", 41, "2026-01-05"], [5, "e@x.fr", "FR", null, "2026-01-05"]] },
};

const PD = (o) => Object.assign({ piste: "pandas", compare: "df" }, o);

PYEXOS.push(PD({
  id: "pd-filtrer", titre: "Filtrer et trier des commandes", niveau: "Facile", datasets: ["orders"],
  notion: "masques booléens, sort_values",
  enonce: `<p>Écrivez <code>grosses_commandes_livrees(orders)</code> : les commandes au statut <code>"livree"</code> d'un montant d'au moins 50 €, avec les colonnes <code>order_id</code>, <code>customer_id</code>, <code>amount</code>, triées par montant décroissant puis <code>order_id</code> croissant. L'index du résultat n'est pas vérifié.</p>`,
  starter: String.raw`import pandas as pd

def grosses_commandes_livrees(orders: pd.DataFrame) -> pd.DataFrame:
    return orders


grosses_commandes_livrees(orders)
`,
  fn: "grosses_commandes_livrees",
  cases: [
    { call: `f(orders.copy())`, label: "table orders" },
    { call: `f(orders[orders.customer_id != 4].copy())`, label: "sans le client 4" },
    { call: `f(orders[orders.status == "annulee"].copy())`, label: "aucune ligne retenue", hidden: true },
  ],
  solution: String.raw`import pandas as pd

def grosses_commandes_livrees(orders: pd.DataFrame) -> pd.DataFrame:
    masque = (orders["status"] == "livree") & (orders["amount"] >= 50)
    return (orders.loc[masque, ["order_id", "customer_id", "amount"]]
                  .sort_values(["amount", "order_id"], ascending=[False, True]))
`,
  indices: [
    "Un masque booléen : (orders['status'] == 'livree') & (orders['amount'] >= 50). Les parenthèses sont obligatoires avec &.",
    ".loc[masque, [colonnes]] filtre et sélectionne en une fois.",
    "sort_values(['amount', 'order_id'], ascending=[False, True])."
  ],
  explication: `<ul><li><code>&amp;</code>, <code>|</code>, <code>~</code> (et pas <code>and</code>/<code>or</code>/<code>not</code>) sur des Series, avec des parenthèses : la priorité de <code>&amp;</code> est plus forte que celle de <code>==</code>.</li>
<li><code>.loc[masque, cols]</code> évite le <i>SettingWithCopyWarning</i> qu'on a en enchaînant <code>df[masque][cols]</code> puis une affectation.</li>
<li>Alternative lisible : <code>orders.query("status == 'livree' and amount &gt;= 50")</code>.</li></ul>`
}));

PYEXOS.push(PD({
  id: "pd-stats-clients", titre: "Statistiques par client", niveau: "Facile", datasets: ["orders"],
  notion: "groupby, agrégation nommée",
  enonce: `<p>En excluant les commandes annulées, écrivez <code>stats_clients(orders)</code> qui renvoie une ligne par client avec : <code>customer_id</code>, <code>nb_commandes</code>, <code>ca</code> (somme des montants, arrondie à 2), <code>panier_moyen</code> (arrondi à 2), <code>premiere_commande</code> (date de la première commande). Tri par <code>ca</code> décroissant puis <code>customer_id</code>.</p>`,
  starter: String.raw`import pandas as pd

def stats_clients(orders: pd.DataFrame) -> pd.DataFrame:
    pass


stats_clients(orders)
`,
  fn: "stats_clients",
  cases: [
    { call: `f(orders.copy())`, label: "table orders" },
    { call: `f(orders[orders.order_date >= "2026-03-01"].copy())`, label: "depuis mars 2026", hidden: true },
  ],
  solution: String.raw`import pandas as pd

def stats_clients(orders: pd.DataFrame) -> pd.DataFrame:
    ok = orders[orders["status"] != "annulee"]
    res = (ok.groupby("customer_id", as_index=False)
             .agg(nb_commandes=("order_id", "count"),
                  ca=("amount", "sum"),
                  panier_moyen=("amount", "mean"),
                  premiere_commande=("order_date", "min")))
    res[["ca", "panier_moyen"]] = res[["ca", "panier_moyen"]].round(2)
    return res.sort_values(["ca", "customer_id"], ascending=[False, True])
`,
  indices: [
    "Filtrez d'abord : orders[orders['status'] != 'annulee'].",
    "Agrégation nommée : .groupby('customer_id', as_index=False).agg(nb_commandes=('order_id', 'count'), ca=('amount', 'sum'), ...).",
    "Arrondissez après l'agrégation, puis triez."
  ],
  explication: `<ul><li>L'<b>agrégation nommée</b> <code>agg(nom=(colonne, fonction))</code> donne directement les bons noms, sans MultiIndex de colonnes à aplatir.</li>
<li><code>as_index=False</code> garde <code>customer_id</code> comme colonne (sinon il passe en index : pensez à <code>reset_index()</code>).</li>
<li><code>count</code> ignore les NaN, <code>size</code> les compte : à savoir expliquer.</li>
<li>Le SQL équivalent : <code>GROUP BY customer_id</code> avec <code>COUNT</code>, <code>SUM</code>, <code>AVG</code>, <code>MIN</code>.</li></ul>`
}));

PYEXOS.push(PD({
  id: "pd-anti-jointure", titre: "Clients sans commande valide", niveau: "Moyen", datasets: ["customers", "orders"],
  notion: "merge, indicator, anti-jointure",
  enonce: `<p>Écrivez <code>clients_inactifs(customers, orders)</code> : les clients qui n'ont <b>aucune commande non annulée</b> (y compris ceux qui n'ont aucune commande du tout). Colonnes <code>customer_id</code>, <code>name</code>, triées par <code>customer_id</code>.</p>`,
  starter: String.raw`import pandas as pd

def clients_inactifs(customers: pd.DataFrame, orders: pd.DataFrame) -> pd.DataFrame:
    pass


clients_inactifs(customers, orders)
`,
  fn: "clients_inactifs",
  cases: [
    { call: `f(customers.copy(), orders.copy())`, label: "tables complètes" },
    { call: `f(customers.copy(), orders[orders.status == "livree"].copy())`, label: "seulement les commandes livrées" },
    { call: `f(customers.copy(), orders.iloc[0:0].copy())`, label: "aucune commande : tous les clients", hidden: true },
  ],
  solution: String.raw`import pandas as pd

def clients_inactifs(customers: pd.DataFrame, orders: pd.DataFrame) -> pd.DataFrame:
    actifs = orders.loc[orders["status"] != "annulee", ["customer_id"]].drop_duplicates()
    m = customers.merge(actifs, on="customer_id", how="left", indicator=True)
    return (m.loc[m["_merge"] == "left_only", ["customer_id", "name"]]
             .sort_values("customer_id"))
`,
  indices: [
    "Filtrez les commandes non annulées AVANT la jointure (sinon Farid, qui n'a qu'une commande annulée, semble actif).",
    "customers.merge(..., how='left', indicator=True) ajoute une colonne _merge : 'left_only' = pas de correspondance.",
    "Variante courte : customers[~customers['customer_id'].isin(actifs)]."
  ],
  explication: `<ul><li>Le piège est le même qu'en SQL : la condition sur la table de droite doit être appliquée <b>avant</b> (ou dans) la jointure, pas après, sinon le LEFT JOIN devient un INNER JOIN.</li>
<li><code>drop_duplicates()</code> avant le merge évite de multiplier les lignes clients.</li>
<li><code>isin</code> est plus court ; <code>indicator=True</code> est utile pour <b>auditer</b> une réconciliation (left_only / right_only / both), question fréquente en entretien.</li>
<li>Bon réflexe : <code>merge(..., validate="many_to_one")</code> fait échouer le code si la clé de droite n'est pas unique.</li></ul>`
}));

PYEXOS.push(PD({
  id: "pd-derniere-version", titre: "Garder la dernière version", niveau: "Facile", datasets: ["versions"],
  notion: "sort_values, drop_duplicates, idxmax",
  enonce: `<p>La table <code>versions</code> contient plusieurs versions d'un même compte (<code>id</code>), dans le désordre. Écrivez <code>derniere_version(versions)</code> qui garde, pour chaque <code>id</code>, la ligne au <code>updated_at</code> le plus récent. Colonnes <code>id</code>, <code>email</code>, <code>plan</code>, <code>updated_at</code>, triées par <code>id</code>.</p>`,
  starter: String.raw`import pandas as pd

def derniere_version(versions: pd.DataFrame) -> pd.DataFrame:
    pass


derniere_version(versions)
`,
  fn: "derniere_version",
  cases: [
    { call: `f(versions.copy())`, label: "table versions" },
    { call: `f(versions.sample(frac=1, random_state=3).copy())`, label: "lignes mélangées" },
  ],
  solution: String.raw`import pandas as pd

def derniere_version(versions: pd.DataFrame) -> pd.DataFrame:
    return (versions.sort_values(["id", "updated_at"])
                    .drop_duplicates("id", keep="last")
                    [["id", "email", "plan", "updated_at"]])
`,
  indices: [
    "Triez par id puis updated_at : la version la plus récente de chaque id est alors la dernière de son groupe.",
    "drop_duplicates('id', keep='last').",
    "Remettez les colonnes dans l'ordre demandé avec [['id', 'email', 'plan', 'updated_at']]."
  ],
  explication: `<ul><li>Trois façons : <code>sort_values + drop_duplicates(keep="last")</code> ; <code>df.loc[df.groupby("id").updated_at.idxmax()]</code> ; <code>groupby("id").tail(1)</code> après tri.</li>
<li>C'est le <code>QUALIFY ROW_NUMBER() OVER (PARTITION BY id ORDER BY updated_at DESC) = 1</code> du SQL.</li>
<li>En cas d'égalité de <code>updated_at</code>, le résultat dépend de l'ordre : en production on ajoute une clé de départage (numéro de séquence, offset Kafka).</li></ul>`
}));

PYEXOS.push(PD({
  id: "pd-deuxieme-salaire", titre: "2e salaire le plus haut par département", niveau: "Moyen", datasets: ["employes"],
  notion: "groupby + rank(method='dense'), NaN",
  enonce: `<p>Écrivez <code>deuxieme_salaire(employes)</code> : pour chaque département, le 2e salaire <b>distinct</b> le plus élevé. Les départements qui n'ont qu'un salaire distinct sont exclus ; les salaires manquants (NaN) sont ignorés. Colonnes <code>department</code>, <code>salaire</code>, triées par <code>department</code>.</p>
<p>C'est l'exo SQL <code>DENSE_RANK</code>, en pandas.</p>`,
  starter: String.raw`import pandas as pd

def deuxieme_salaire(employes: pd.DataFrame) -> pd.DataFrame:
    pass


deuxieme_salaire(employes)
`,
  fn: "deuxieme_salaire",
  cases: [
    { call: `f(employes.copy())`, label: "table employes" },
    { call: `f(employes[employes.department.isin(["Marketing", "Finance"])].copy())`, label: "aucun département éligible", hidden: true },
  ],
  solution: String.raw`import pandas as pd

def deuxieme_salaire(employes: pd.DataFrame) -> pd.DataFrame:
    e = employes.dropna(subset=["salary"]).copy()
    e["rang"] = e.groupby("department")["salary"].rank(method="dense", ascending=False)
    return (e.loc[e["rang"] == 2, ["department", "salary"]]
             .drop_duplicates()
             .rename(columns={"salary": "salaire"})
             .sort_values("department"))
`,
  indices: [
    "groupby('department')['salary'].rank(method='dense', ascending=False) donne le DENSE_RANK.",
    "Gardez rang == 2 puis drop_duplicates() : plusieurs employés peuvent avoir ce salaire.",
    "dropna(subset=['salary']) d'abord, puis rename(columns={'salary': 'salaire'})."
  ],
  explication: `<ul><li><code>rank(method=...)</code> : <code>"first"</code> = ROW_NUMBER, <code>"min"</code> = RANK, <code>"dense"</code> = DENSE_RANK. Savoir faire le lien SQL ↔ pandas est très apprécié.</li>
<li>Alternative : <code>e.drop_duplicates(["department","salary"]).sort_values("salary", ascending=False).groupby("department").nth(1)</code>.</li>
<li>Les NaN : <code>rank</code> les laisse à NaN, mais il vaut mieux les retirer explicitement et le dire.</li></ul>`
}));

PYEXOS.push(PD({
  id: "pd-jours-precedente", titre: "Jours depuis la commande précédente", niveau: "Moyen", datasets: ["orders"],
  notion: "groupby + shift / diff (le LAG de pandas)",
  enonce: `<p>En excluant les commandes annulées, écrivez <code>jours_depuis_precedente(orders)</code> : pour chaque commande, le nombre de jours depuis la commande précédente <b>du même client</b> (vide pour la première). Deux commandes le même jour se départagent par <code>order_id</code>.</p>
<p>Colonnes <code>order_id</code>, <code>customer_id</code>, <code>order_date</code>, <code>jours</code> ; triées par <code>customer_id</code>, <code>order_date</code>, <code>order_id</code>. <b>L'ordre est vérifié.</b></p>`,
  starter: String.raw`import pandas as pd

def jours_depuis_precedente(orders: pd.DataFrame) -> pd.DataFrame:
    pass


jours_depuis_precedente(orders)
`,
  fn: "jours_depuis_precedente",
  cases: [
    { call: `f(orders.copy())`, label: "table orders" },
    { call: `f(orders.sample(frac=1, random_state=7).copy())`, label: "lignes mélangées", hidden: true },
  ],
  solution: String.raw`import pandas as pd

def jours_depuis_precedente(orders: pd.DataFrame) -> pd.DataFrame:
    o = (orders[orders["status"] != "annulee"]
         .sort_values(["customer_id", "order_date", "order_id"])
         [["order_id", "customer_id", "order_date"]].copy())
    o["jours"] = o.groupby("customer_id")["order_date"].diff().dt.days
    return o
`,
  indices: [
    "Triez d'abord par customer_id, order_date, order_id : shift et diff suivent l'ordre des lignes.",
    "groupby('customer_id')['order_date'].diff() donne un Timedelta par rapport à la ligne précédente du groupe.",
    ".dt.days convertit le Timedelta en nombre de jours (NaN pour la première commande)."
  ],
  explication: `<ul><li><code>groupby(...).shift(1)</code> = <code>LAG()</code>, <code>shift(-1)</code> = <code>LEAD()</code>, <code>diff()</code> = valeur − valeur précédente.</li>
<li>Le <b>tri préalable</b> est indispensable : contrairement au SQL où l'<code>ORDER BY</code> est dans <code>OVER()</code>, pandas suit l'ordre physique des lignes.</li>
<li>La colonne <code>jours</code> devient float à cause du NaN : pour la garder entière, <code>.astype("Int64")</code> (entier nullable).</li></ul>`
}));

PYEXOS.push(PD({
  id: "pd-ca-cumule", titre: "CA mensuel cumulé (mois sans vente inclus)", niveau: "Difficile", datasets: ["orders"],
  notion: "resample / to_period, reindex, cumsum",
  enonce: `<p>En excluant les commandes annulées, écrivez <code>ca_mensuel(orders)</code> : une ligne par mois entre le premier et le dernier mois de commande, <b>y compris les mois sans aucune vente</b> (CA 0). Colonnes : <code>mois</code> (texte <code>"YYYY-MM"</code>), <code>ca</code> (arrondi à 2), <code>ca_cumule</code> (arrondi à 2). Triées par mois. <b>L'ordre est vérifié.</b></p>`,
  starter: String.raw`import pandas as pd

def ca_mensuel(orders: pd.DataFrame) -> pd.DataFrame:
    pass


ca_mensuel(orders)
`,
  fn: "ca_mensuel",
  cases: [
    { call: `f(orders.copy())`, label: "table orders (décembre 2025 sans vente)" },
    { call: `f(orders[orders.customer_id.isin([3, 5])].copy())`, label: "clients 3 et 5 : plusieurs trous" },
  ],
  solution: String.raw`import pandas as pd

def ca_mensuel(orders: pd.DataFrame) -> pd.DataFrame:
    ok = orders[orders["status"] != "annulee"]
    par_mois = ok.groupby(ok["order_date"].dt.to_period("M"))["amount"].sum()
    tous = pd.period_range(par_mois.index.min(), par_mois.index.max(), freq="M")
    par_mois = par_mois.reindex(tous, fill_value=0)
    return pd.DataFrame({
        "mois": par_mois.index.astype(str),
        "ca": par_mois.round(2).to_numpy(),
        "ca_cumule": par_mois.cumsum().round(2).to_numpy(),
    })
`,
  indices: [
    "Groupez par order_date.dt.to_period('M') pour avoir un mois par ligne.",
    "pd.period_range(min, max, freq='M') donne tous les mois ; .reindex(..., fill_value=0) ajoute ceux qui manquent.",
    "cumsum() pour le cumul, et .astype(str) sur la Period donne 'YYYY-MM'."
  ],
  explication: `<ul><li>Le piège classique : un <code>groupby</code> ne crée pas les mois <b>sans ligne</b>. Il faut une table « calendrier » complète puis un <code>reindex</code> (ou un merge à gauche). En SQL : <code>generate_series</code> / table de dates + <code>LEFT JOIN</code>.</li>
<li>Variante : <code>ok.set_index("order_date").resample("MS")["amount"].sum()</code> crée aussi les mois vides (à 0).</li>
<li>Arrondir le cumul calculé sur les valeurs exactes, pas cumuler des valeurs déjà arrondies.</li></ul>`
}));

PYEXOS.push(PD({
  id: "pd-pivot", titre: "Tableau croisé ville × mois", niveau: "Moyen", datasets: ["orders", "customers"],
  notion: "merge, pivot_table, fill_value",
  enonce: `<p>Écrivez <code>pivot_ville_mois(orders, customers)</code> : le CA des commandes <b>livrées</b> par ville du client (lignes) et par mois <code>"YYYY-MM"</code> (colonnes), 0 quand il n'y a rien, arrondi à 2.</p>
<p>Résultat : une colonne <code>city</code> puis une colonne par mois, dans l'ordre chronologique ; lignes triées par <code>city</code>. Seules les villes qui ont au moins une commande livrée apparaissent.</p>`,
  starter: String.raw`import pandas as pd

def pivot_ville_mois(orders: pd.DataFrame, customers: pd.DataFrame) -> pd.DataFrame:
    pass


pivot_ville_mois(orders, customers)
`,
  fn: "pivot_ville_mois",
  cases: [
    { call: `f(orders.copy(), customers.copy())`, label: "tables complètes" },
    { call: `f(orders[orders.order_date < "2026-02-01"].copy(), customers.copy())`, label: "avant février 2026", hidden: true },
  ],
  solution: String.raw`import pandas as pd

def pivot_ville_mois(orders: pd.DataFrame, customers: pd.DataFrame) -> pd.DataFrame:
    liv = orders[orders["status"] == "livree"].merge(customers, on="customer_id")
    liv["mois"] = liv["order_date"].dt.strftime("%Y-%m")
    p = liv.pivot_table(index="city", columns="mois", values="amount",
                        aggfunc="sum", fill_value=0).round(2)
    p = p[sorted(p.columns)]
    p.columns.name = None
    return p.reset_index()
`,
  indices: [
    "Joignez d'abord orders (livrées) et customers pour avoir la ville.",
    "pivot_table(index='city', columns='mois', values='amount', aggfunc='sum', fill_value=0).",
    "reset_index() pour remettre city en colonne ; columns.name = None pour enlever le nom de l'axe."
  ],
  explication: `<ul><li><code>pivot</code> exige des couples (index, colonne) uniques ; <code>pivot_table</code> agrège (sum, mean…) : c'est presque toujours celui qu'il faut.</li>
<li>L'inverse (colonnes → lignes) : <code>melt</code>. En SQL : <code>SUM(CASE WHEN mois = ... THEN amount END)</code> ou <code>PIVOT</code> en Snowflake (avec une liste de valeurs fixée à l'avance, ou <code>ANY</code>).</li>
<li>En entrepôt, on stocke plutôt en format <b>long</b> (une ligne par ville et mois) et on pivote dans l'outil de BI.</li></ul>`
}));

PYEXOS.push(PD({
  id: "pd-moyenne-mobile", titre: "Moyenne mobile sur 1 heure par capteur", niveau: "Difficile", datasets: ["capteurs"],
  notion: "rolling sur le temps, groupby",
  enonce: `<p>Les mesures arrivent à intervalles irréguliers. Écrivez <code>moyenne_mobile(capteurs)</code> qui ajoute <code>moy_1h</code> : la moyenne des mesures du <b>même capteur</b> sur l'heure précédente, mesure courante incluse, soit l'intervalle <code>]ts − 1 h, ts]</code>. Arrondie à 2.</p>
<p>Colonnes <code>sensor_id</code>, <code>ts</code>, <code>value</code>, <code>moy_1h</code>, triées par <code>sensor_id</code> puis <code>ts</code>. <b>L'ordre est vérifié.</b> Attention : une fenêtre de « 3 lignes » ne donne pas le même résultat.</p>`,
  starter: String.raw`import pandas as pd

def moyenne_mobile(capteurs: pd.DataFrame) -> pd.DataFrame:
    pass


moyenne_mobile(capteurs)
`,
  fn: "moyenne_mobile",
  cases: [
    { call: `f(capteurs.copy())`, label: "table capteurs" },
    { call: `f(capteurs[capteurs.sensor_id == "B"].copy())`, label: "un seul capteur", hidden: true },
  ],
  solution: String.raw`import pandas as pd

def moyenne_mobile(capteurs: pd.DataFrame) -> pd.DataFrame:
    c = capteurs.sort_values(["sensor_id", "ts"]).reset_index(drop=True)
    moy = (c.set_index("ts")
             .groupby("sensor_id")["value"]
             .rolling("1h")                    # fenêtre de temps ]ts - 1h, ts]
             .mean())
    c["moy_1h"] = moy.round(2).to_numpy()     # même ordre : sensor_id puis ts
    return c[["sensor_id", "ts", "value", "moy_1h"]]
`,
  indices: [
    "Une fenêtre de temps s'écrit rolling('1h') et demande un index de dates : set_index('ts').",
    "groupby('sensor_id')['value'].rolling('1h').mean() calcule la fenêtre par capteur.",
    "Le résultat a un index (sensor_id, ts) : si vos lignes sont triées par sensor_id puis ts, .to_numpy() se réaligne directement."
  ],
  explication: `<ul><li><code>rolling(3)</code> = 3 <b>lignes</b> ; <code>rolling("1h")</code> = 1 <b>heure</b>. Avec des mesures irrégulières, seule la seconde a du sens. Par défaut <code>closed="right"</code> : <code>]t − 1h, t]</code>.</li>
<li>Exemple capteur A à 09:10 : on garde 08:20, 08:50, 09:10 → (14 + 12 + 20) / 3 = 15,33 ; 08:00 sort de la fenêtre.</li>
<li>En SQL : <code>AVG(value) OVER (PARTITION BY sensor_id ORDER BY ts RANGE BETWEEN INTERVAL '1 hour' PRECEDING AND CURRENT ROW)</code> (PostgreSQL) ; Snowflake ne gère pas <code>RANGE</code> avec un intervalle : on passe par une auto-jointure ou des buckets.</li></ul>`
}));

PYEXOS.push(PD({
  id: "pd-json", titre: "Normaliser des commandes JSON", niveau: "Moyen",
  notion: "json_normalize, explode",
  setup: String.raw`raw = [
    {"order_id": 1, "client": {"id": 10, "adresse": {"ville": "Paris"}},
     "items": [{"sku": "A1", "qte": 2, "prix": 9.5}, {"sku": "B2", "qte": 1, "prix": 20.0}]},
    {"order_id": 2, "client": {"id": 11, "adresse": {"ville": "Lyon"}}, "items": []},
    {"order_id": 3, "client": {"id": 12, "adresse": {}}, "items": [{"sku": "A1", "qte": 1, "prix": 9.5}]},
    {"order_id": 4, "client": {"id": 10, "adresse": {"ville": "Paris"}},
     "items": [{"sku": "C3", "qte": 3, "prix": 4.0}, {"sku": "A1", "qte": 1, "prix": 9.0}]},
]`,
  enonce: `<p>La variable <code>raw</code> contient des commandes JSON (liste de dicts) : chaque commande a un client imbriqué et une liste <code>items</code>.</p>
<pre>{"order_id": 1, "client": {"id": 10, "adresse": {"ville": "Paris"}},
 "items": [{"sku": "A1", "qte": 2, "prix": 9.5}, {"sku": "B2", "qte": 1, "prix": 20.0}]}</pre>
<p>Écrivez <code>lignes_commandes(raw)</code> : <b>une ligne par article</b>, colonnes <code>order_id</code>, <code>ville</code> (vide si absente), <code>sku</code>, <code>qte</code>, <code>prix</code>, <code>total_ligne</code> (= qte × prix). Les commandes sans article n'apparaissent pas. Tri par <code>order_id</code> puis <code>sku</code>.</p>`,
  starter: String.raw`import pandas as pd

def lignes_commandes(raw: list[dict]) -> pd.DataFrame:
    pass


lignes_commandes(raw)
`,
  fn: "lignes_commandes",
  cases: [
    { call: `f(raw)`, label: "les 4 commandes" },
    { call: `f(raw[1:3])`, label: "une commande vide, une sans ville" },
  ],
  solution: String.raw`import pandas as pd

def lignes_commandes(raw: list[dict]) -> pd.DataFrame:
    df = pd.json_normalize(raw, record_path="items", meta=["order_id", ["client", "adresse", "ville"]],
                           errors="ignore")
    df = df.rename(columns={"client.adresse.ville": "ville"})
    if df.empty:
        df = pd.DataFrame(columns=["order_id", "ville", "sku", "qte", "prix"])
    df["total_ligne"] = df["qte"] * df["prix"]
    return (df[["order_id", "ville", "sku", "qte", "prix", "total_ligne"]]
              .sort_values(["order_id", "sku"]))
`,
  indices: [
    "pd.json_normalize(raw, record_path='items', meta=[...]) produit une ligne par élément de items.",
    "Un champ imbriqué dans meta s'écrit sous forme de liste de clés : ['client', 'adresse', 'ville'] ; errors='ignore' le met à NaN s'il manque.",
    "Autre méthode : DataFrame(raw), explode('items'), puis pd.json_normalize sur la colonne items."
  ],
  explication: `<ul><li><code>json_normalize</code> avec <code>record_path</code> + <code>meta</code> fait en une fois l'explosion et l'aplatissement. Sans <code>errors="ignore"</code>, une clé <code>meta</code> manquante lève une <code>KeyError</code>.</li>
<li>Avec <code>explode</code>, une liste vide donne une ligne NaN qu'il faut filtrer : <code>json_normalize</code> l'ignore directement.</li>
<li>Équivalents : <code>LATERAL FLATTEN(input =&gt; items)</code> en Snowflake, <code>explode</code> / <code>inline</code> en Spark, <code>jsonb_array_elements</code> en PostgreSQL.</li></ul>`
}));

PYEXOS.push(PD({
  id: "pd-sessions", titre: "Sessions utilisateurs (gaps and islands)", niveau: "Difficile", datasets: ["clics"],
  notion: "diff, cumsum, groupby",
  enonce: `<p>Une nouvelle session commence quand un utilisateur reste inactif <b>strictement plus de 30 minutes</b>. Écrivez <code>sessions(clics)</code> : une ligne par session, colonnes <code>user_id</code>, <code>session</code> (numéro 1, 2… par utilisateur), <code>debut</code>, <code>fin</code>, <code>nb_clics</code>. Triées par <code>user_id</code> puis <code>session</code>. <b>L'ordre est vérifié.</b></p>`,
  starter: String.raw`import pandas as pd

def sessions(clics: pd.DataFrame) -> pd.DataFrame:
    pass


sessions(clics)
`,
  fn: "sessions",
  cases: [
    { call: `f(clics.copy())`, label: "table clics (29 min, 30 min pile, 31 et 36 min)" },
    { call: `f(clics[clics.user_id == "u3"].copy())`, label: "un seul clic", hidden: true },
  ],
  solution: String.raw`import pandas as pd

def sessions(clics: pd.DataFrame) -> pd.DataFrame:
    c = clics.sort_values(["user_id", "ts"]).copy()
    ecart = c.groupby("user_id")["ts"].diff()
    nouvelle = ecart.isna() | (ecart > pd.Timedelta(minutes=30))
    c["session"] = nouvelle.astype(int).groupby(c["user_id"]).cumsum()
    return (c.groupby(["user_id", "session"], as_index=False)
             .agg(debut=("ts", "min"), fin=("ts", "max"), nb_clics=("ts", "size")))
`,
  indices: [
    "Triez par user_id, ts puis calculez l'écart avec le clic précédent : groupby('user_id')['ts'].diff().",
    "Drapeau « nouvelle session » : écart NaN (premier clic) ou > 30 minutes.",
    "La somme cumulée du drapeau par utilisateur donne le numéro de session ; il reste à agréger."
  ],
  explication: `<ul><li>C'est le schéma <b>gaps and islands</b> : drapeau de rupture puis somme cumulée = identifiant de groupe. Il sert partout (sessions, séries de jours consécutifs, statuts qui changent).</li>
<li>Strictement plus de 30 min : 09:00 → 09:30 reste dans la même session, 09:30 → 10:01 en ouvre une nouvelle.</li>
<li>En SQL : <code>LAG</code> + <code>CASE</code> + <code>SUM() OVER (PARTITION BY user ORDER BY ts)</code>. En Spark : idem avec <code>Window</code>, ou <code>session_window</code> en streaming.</li></ul>`
}));

PYEXOS.push(PD({
  id: "pd-qualite", titre: "Rapport de qualité d'une table", niveau: "Moyen", datasets: ["inscriptions"],
  notion: "isna, nunique, profilage",
  enonce: `<p>Écrivez <code>rapport_qualite(df)</code> qui profile n'importe quel DataFrame : une ligne par colonne (dans l'ordre des colonnes) avec <code>colonne</code>, <code>nb_null</code>, <code>pct_null</code> (pourcentage, arrondi à 1 décimale), <code>nb_distinct</code> (valeurs distinctes non nulles), <code>unique</code> (booléen : aucune valeur non nulle en double). L'ordre est vérifié.</p>`,
  starter: String.raw`import pandas as pd

def rapport_qualite(df: pd.DataFrame) -> pd.DataFrame:
    pass


rapport_qualite(inscriptions)
`,
  fn: "rapport_qualite",
  cases: [
    { call: `f(inscriptions.copy())`, label: "table inscriptions" },
    { call: `f(inscriptions[["user_id"]].copy())`, label: "une seule colonne" },
    { call: `f(inscriptions.iloc[0:0].copy())`, label: "table vide : pct_null = 0", hidden: true },
  ],
  solution: String.raw`import pandas as pd

def rapport_qualite(df: pd.DataFrame) -> pd.DataFrame:
    n = len(df)
    lignes = []
    for col in df.columns:
        s = df[col]
        nb_null = int(s.isna().sum())
        non_nuls = s.dropna()
        lignes.append({
            "colonne": col,
            "nb_null": nb_null,
            "pct_null": round(100 * nb_null / n, 1) if n else 0.0,
            "nb_distinct": int(non_nuls.nunique()),
            "unique": bool(not non_nuls.duplicated().any()),
        })
    return pd.DataFrame(lignes, columns=["colonne", "nb_null", "pct_null", "nb_distinct", "unique"])
`,
  indices: [
    "Parcourez df.columns ; pour chaque Series : s.isna().sum(), s.nunique() (qui ignore déjà les NaN).",
    "unique : not s.dropna().duplicated().any().",
    "Attention à la division par zéro sur une table vide."
  ],
  explication: `<ul><li>Version vectorisée : <code>pd.DataFrame({"nb_null": df.isna().sum(), "nb_distinct": df.nunique()})</code> ; la boucle sur les colonnes reste lisible et le nombre de colonnes est petit.</li>
<li>Ces mesures sont la base des tests de qualité : <code>not_null</code>, <code>unique</code> en dbt, <i>expectations</i> de Great Expectations, <code>DATA_METRIC_FUNCTION</code> en Snowflake.</li>
<li>En entretien, enchaînez sur : seuils d'alerte, suivi dans le temps (une colonne qui passe de 0 % à 30 % de nulls signale un changement à la source), et où exécuter ces contrôles (avant publication des tables, pas après).</li></ul>`
}));

PYEXOS.push(PD({
  id: "pd-merge-asof", titre: "Convertir en euros au dernier taux connu", niveau: "Difficile", datasets: ["transactions", "taux"],
  notion: "merge_asof, jointure temporelle",
  enonce: `<p>Pour chaque transaction, on applique le taux de sa devise publié à la date la plus récente <b>inférieure ou égale</b> au moment de la transaction. Les transactions en <code>EUR</code> ont un taux de 1. S'il n'existe aucun taux antérieur, le taux et le montant converti restent vides.</p>
<p>Écrivez <code>convertir_eur(transactions, taux)</code> : colonnes <code>tx_id</code>, <code>currency</code>, <code>amount</code>, <code>rate</code>, <code>montant_eur</code> (arrondi à 2), triées par <code>tx_id</code>.</p>`,
  starter: String.raw`import pandas as pd

def convertir_eur(transactions: pd.DataFrame, taux: pd.DataFrame) -> pd.DataFrame:
    pass


convertir_eur(transactions, taux)
`,
  fn: "convertir_eur",
  cases: [
    { call: `f(transactions.copy(), taux.copy())`, label: "tables complètes" },
    { call: `f(transactions.copy(), taux[taux.currency == "USD"].copy())`, label: "sans taux GBP", hidden: true },
  ],
  solution: String.raw`import pandas as pd

def convertir_eur(transactions: pd.DataFrame, taux: pd.DataFrame) -> pd.DataFrame:
    t = transactions.sort_values("ts")
    r = taux.sort_values("date")
    m = pd.merge_asof(t, r, left_on="ts", right_on="date", by="currency", direction="backward")
    m.loc[m["currency"] == "EUR", "rate"] = 1.0
    m["montant_eur"] = (m["amount"] * m["rate"]).round(2)
    return m[["tx_id", "currency", "amount", "rate", "montant_eur"]].sort_values("tx_id")
`,
  indices: [
    "pd.merge_asof fait une jointure « au plus proche » : il exige les deux tables triées sur la clé de temps.",
    "left_on='ts', right_on='date', by='currency', direction='backward' : dernier taux ≤ ts pour la même devise.",
    "Fixez ensuite rate = 1 pour l'EUR, puis montant_eur = amount × rate."
  ],
  explication: `<ul><li><code>merge_asof</code> = jointure <b>point-in-time</b>, indispensable pour les taux, les prix, les features ML (pas de fuite du futur). <code>direction="backward"</code> = dernier ≤, <code>"forward"</code> = premier ≥, option <code>tolerance=pd.Timedelta("7D")</code> pour refuser un taux trop vieux.</li>
<li>Tri obligatoire sur la clé (<code>ValueError: left keys must be sorted</code> sinon).</li>
<li>En SQL : <code>ASOF JOIN … MATCH_CONDITION (t.ts &gt;= r.date)</code> en Snowflake ; ailleurs <code>LATERAL (… ORDER BY date DESC LIMIT 1)</code> ou une jointure sur une table SCD2 avec <code>valid_from &lt;= ts &lt; valid_to</code>.</li></ul>`
}));
