/* ==========================================================================
   PANDAS PAS À PAS (débutant) : insérés AVANT les exos pandas d'entretien.
   ========================================================================== */
(() => {
const P = (o) => Object.assign({ piste: "pandas", compare: "df", niveau: "Débutant" }, o);
const LISTE = [];

LISTE.push(P({
  id: "pdb-colonnes", titre: "Découvrir un DataFrame et choisir des colonnes", datasets: ["orders"],
  notion: "DataFrame, head, colonnes, df[[...]]",
  enonce: `<p>Un <b>DataFrame</b> pandas est un tableau : des lignes et des colonnes nommées, comme une table SQL. La table <code>orders</code> est déjà chargée dans une variable du même nom.</p>
<p>Essayez d'abord dans l'éditeur : <code>orders.head()</code>, <code>orders.shape</code>, <code>orders.dtypes</code>, <code>orders["amount"]</code>.</p>
<p>Puis écrivez <code>colonnes_utiles(orders)</code> qui renvoie seulement les colonnes <code>order_id</code>, <code>customer_id</code> et <code>amount</code>, dans cet ordre.</p>`,
  starter: String.raw`import pandas as pd

def colonnes_utiles(orders):
    pass


# Exécutez ligne à ligne pour découvrir (seule la dernière ligne s'affiche) :
orders.head()
`,
  fn: "colonnes_utiles",
  cases: [{ call: `f(orders.copy())`, label: "table orders" }, { call: `f(orders.head(2).copy())`, label: "2 lignes" }],
  solution: String.raw`import pandas as pd

def colonnes_utiles(orders):
    return orders[["order_id", "customer_id", "amount"]]
`,
  indices: ["orders[\"amount\"] (un seul nom) renvoie une colonne : une Series.", "Avec une LISTE de noms, on obtient un DataFrame : orders[[\"a\", \"b\"]] (doubles crochets).", "return orders[[\"order_id\", \"customer_id\", \"amount\"]]."],
  explication: `<ul><li><code>df["col"]</code> → une <b>Series</b> (une colonne) ; <code>df[["c1", "c2"]]</code> → un <b>DataFrame</b>. Les doubles crochets = une liste à l'intérieur des crochets.</li>
<li><code>df.head(n)</code> les n premières lignes, <code>df.shape</code> (lignes, colonnes), <code>df.dtypes</code> le type de chaque colonne, <code>df.info()</code> le résumé.</li>
<li>Équivalent SQL : <code>SELECT order_id, customer_id, amount FROM orders</code>.</li></ul>`
}));

LISTE.push(P({
  id: "pdb-filtrer", titre: "Filtrer des lignes", datasets: ["orders"],
  notion: "masque booléen, ==, >",
  enonce: `<p>Écrivez <code>commandes_annulees(orders)</code> qui renvoie les lignes dont <code>status</code> vaut <code>"annulee"</code> (toutes les colonnes).</p>
<p>Essayez d'abord <code>orders["status"] == "annulee"</code> : vous obtenez une colonne de <code>True</code> / <code>False</code> (un <b>masque</b>).</p>`,
  starter: String.raw`import pandas as pd

def commandes_annulees(orders):
    pass


orders["status"] == "annulee"
`,
  fn: "commandes_annulees",
  cases: [{ call: `f(orders.copy())`, label: "table orders" }, { call: `f(orders[orders.status != "annulee"].copy())`, label: "aucune annulée → table vide", hidden: true }],
  solution: String.raw`import pandas as pd

def commandes_annulees(orders):
    masque = orders["status"] == "annulee"
    return orders[masque]
`,
  indices: ["Le masque : orders[\"status\"] == \"annulee\".", "On passe le masque entre crochets : orders[masque] garde les lignes où il vaut True.", "En une ligne : return orders[orders[\"status\"] == \"annulee\"]."],
  explication: `<ol><li><code>masque = orders["status"] == "annulee"</code> : compare chaque ligne, renvoie une Series de booléens.</li>
<li><code>orders[masque]</code> : garde les lignes à <code>True</code>. Équivalent du <code>WHERE status = 'annulee'</code>.</li></ol>
<p>Plusieurs conditions : <code>(a) &amp; (b)</code> pour ET, <code>(a) | (b)</code> pour OU, <code>~a</code> pour NON, avec des parenthèses autour de chaque condition.</p>`
}));

LISTE.push(P({
  id: "pdb-colonne-calculee", titre: "Ajouter une colonne calculée", datasets: ["orders"],
  notion: "nouvelle colonne, opérations vectorisées, round",
  enonce: `<p>Écrivez <code>avec_ttc(orders)</code> qui renvoie la table avec une colonne en plus, <code>amount_ttc</code> = <code>amount × 1,2</code> arrondi à 2 décimales. Ne modifiez pas le DataFrame reçu : travaillez sur une copie.</p>`,
  starter: String.raw`import pandas as pd

def avec_ttc(orders):
    df = orders.copy()
    return df


avec_ttc(orders)
`,
  fn: "avec_ttc",
  cases: [{ call: `f(orders.copy())`, label: "table orders" }],
  solution: String.raw`import pandas as pd

def avec_ttc(orders):
    df = orders.copy()
    df["amount_ttc"] = (df["amount"] * 1.2).round(2)
    return df
`,
  indices: ["df[\"nouvelle\"] = ... crée une colonne.", "df[\"amount\"] * 1.2 multiplie toute la colonne d'un coup, sans boucle.", ".round(2) arrondit toute la colonne."],
  explication: `<ul><li>Opération <b>vectorisée</b> : <code>df["amount"] * 1.2</code> s'applique à toutes les lignes d'un coup. Pas de boucle <code>for</code> sur les lignes en pandas (c'est lent et c'est un signal négatif en entretien).</li>
<li><code>.copy()</code> : sans copie, on modifierait le DataFrame de l'appelant.</li>
<li>Variante : <code>orders.assign(amount_ttc=lambda d: (d.amount * 1.2).round(2))</code>.</li></ul>`
}));

LISTE.push(P({
  id: "pdb-trier", titre: "Trier et garder les n premiers", datasets: ["orders"],
  notion: "sort_values, head, nlargest",
  enonce: `<p>Écrivez <code>plus_grosses(orders, n=3)</code> : les <code>n</code> commandes au montant le plus élevé, colonnes <code>order_id</code> et <code>amount</code>, de la plus grosse à la plus petite.</p>`,
  starter: String.raw`import pandas as pd

def plus_grosses(orders, n=3):
    pass


plus_grosses(orders)
`,
  fn: "plus_grosses",
  cases: [{ call: `f(orders.copy())`, label: "top 3" }, { call: `f(orders.copy(), n=5)`, label: "top 5" }],
  solution: String.raw`import pandas as pd

def plus_grosses(orders, n=3):
    return orders.sort_values("amount", ascending=False).head(n)[["order_id", "amount"]]
`,
  indices: ["sort_values(\"amount\", ascending=False) trie du plus grand au plus petit.", ".head(n) garde les n premières lignes.", "Terminez par [[\"order_id\", \"amount\"]]."],
  explication: `<p>On <b>enchaîne</b> les méthodes : chaque étape renvoie un nouveau DataFrame. <code>orders.nlargest(n, "amount")</code> fait tri + head en une fois. SQL : <code>ORDER BY amount DESC LIMIT 3</code>.</p>`
}));

LISTE.push(P({
  id: "pdb-compter", titre: "Compter par catégorie", datasets: ["orders"],
  notion: "value_counts, groupby().size()",
  enonce: `<p>Écrivez <code>commandes_par_statut(orders)</code> : une ligne par statut, colonnes <code>status</code> et <code>nb</code> (nombre de commandes), triées par <code>nb</code> décroissant puis <code>status</code>.</p>`,
  starter: String.raw`import pandas as pd

def commandes_par_statut(orders):
    pass


orders["status"].value_counts()
`,
  fn: "commandes_par_statut",
  cases: [{ call: `f(orders.copy())`, label: "table orders" }],
  solution: String.raw`import pandas as pd

def commandes_par_statut(orders):
    res = orders.groupby("status", as_index=False).size().rename(columns={"size": "nb"})
    return res.sort_values(["nb", "status"], ascending=[False, True])
`,
  indices: ["orders[\"status\"].value_counts() compte déjà, mais renvoie une Series.", "orders.groupby(\"status\", as_index=False).size() renvoie un DataFrame avec une colonne size.", "rename(columns={\"size\": \"nb\"}) puis sort_values([\"nb\", \"status\"], ascending=[False, True])."],
  explication: `<ul><li><code>value_counts()</code> : le plus rapide pour <b>regarder</b>. Pour un résultat propre en DataFrame : <code>groupby(..., as_index=False).size()</code>, ou <code>value_counts().reset_index()</code>.</li>
<li>SQL : <code>SELECT status, COUNT(*) AS nb FROM orders GROUP BY status ORDER BY nb DESC, status</code>.</li></ul>`
}));

LISTE.push(P({
  id: "pdb-somme", titre: "Somme par groupe", datasets: ["orders"],
  notion: "groupby, sum, reset_index",
  enonce: `<p>Écrivez <code>ca_par_client(orders)</code> : pour les commandes <b>livrées</b> uniquement, une ligne par client avec <code>customer_id</code> et <code>ca</code> (somme des montants, arrondie à 2), triées par <code>customer_id</code>.</p>`,
  starter: String.raw`import pandas as pd

def ca_par_client(orders):
    pass


ca_par_client(orders)
`,
  fn: "ca_par_client",
  cases: [{ call: `f(orders.copy())`, label: "table orders" }],
  solution: String.raw`import pandas as pd

def ca_par_client(orders):
    livrees = orders[orders["status"] == "livree"]
    res = livrees.groupby("customer_id")["amount"].sum().round(2).reset_index()
    return res.rename(columns={"amount": "ca"})
`,
  indices: ["Filtrez d'abord les livrées.", "livrees.groupby(\"customer_id\")[\"amount\"].sum() : la somme par client (Series dont l'index est customer_id).", ".reset_index() remet customer_id en colonne ; rename(columns={\"amount\": \"ca\"})."],
  explication: `<ol><li><code>groupby("customer_id")</code> : regroupe les lignes par client.</li><li><code>["amount"].sum()</code> : somme de la colonne dans chaque groupe.</li><li><code>reset_index()</code> : la clé de groupe passe de l'index à une colonne normale.</li></ol>
<p>groupby trie par la clé par défaut. SQL : <code>SELECT customer_id, SUM(amount) AS ca FROM orders WHERE status = 'livree' GROUP BY customer_id</code>.</p>`
}));

LISTE.push(P({
  id: "pdb-merge", titre: "Joindre deux tables", datasets: ["orders", "customers"],
  notion: "merge (le JOIN de pandas)",
  enonce: `<p>Écrivez <code>commandes_avec_client(orders, customers)</code> : chaque commande avec le nom et la ville du client. Colonnes <code>order_id</code>, <code>name</code>, <code>city</code>, <code>amount</code>, triées par <code>order_id</code>.</p>`,
  starter: String.raw`import pandas as pd

def commandes_avec_client(orders, customers):
    pass


commandes_avec_client(orders, customers)
`,
  fn: "commandes_avec_client",
  cases: [{ call: `f(orders.copy(), customers.copy())`, label: "tables complètes" }],
  solution: String.raw`import pandas as pd

def commandes_avec_client(orders, customers):
    m = orders.merge(customers, on="customer_id", how="left")
    return m[["order_id", "name", "city", "amount"]].sort_values("order_id")
`,
  indices: ["orders.merge(customers, on=\"customer_id\") joint sur la colonne commune.", "how=\"left\" garde toutes les commandes même sans client (LEFT JOIN).", "Puis sélectionnez les colonnes et triez."],
  explication: `<ul><li><code>merge(autre, on="cle", how="inner" | "left" | "right" | "outer")</code> = les JOIN SQL.</li>
<li>Si les colonnes n'ont pas le même nom : <code>left_on="customer_id", right_on="id"</code>.</li>
<li>Vérifiez le nombre de lignes avant / après : une clé en double à droite <b>multiplie</b> les lignes (comme en SQL).</li></ul>`
}));

LISTE.push(P({
  id: "pdb-dates", titre: "Travailler avec les dates", datasets: ["orders"],
  notion: ".dt, strftime, groupby sur un mois",
  enonce: `<p><code>order_date</code> est une vraie date (<code>datetime64</code>). Écrivez <code>commandes_par_mois(orders)</code> : colonnes <code>mois</code> (texte <code>"YYYY-MM"</code>) et <code>nb</code>, triées par mois.</p>
<p>Essayez : <code>orders["order_date"].dt.month</code>, <code>.dt.year</code>, <code>.dt.strftime("%Y-%m")</code>.</p>`,
  starter: String.raw`import pandas as pd

def commandes_par_mois(orders):
    pass


orders["order_date"].dt.strftime("%Y-%m")
`,
  fn: "commandes_par_mois",
  cases: [{ call: `f(orders.copy())`, label: "table orders" }],
  solution: String.raw`import pandas as pd

def commandes_par_mois(orders):
    mois = orders["order_date"].dt.strftime("%Y-%m")
    return mois.value_counts().sort_index().rename_axis("mois").reset_index(name="nb")
`,
  indices: ["orders[\"order_date\"].dt.strftime(\"%Y-%m\") donne le mois en texte.", "Comptez avec value_counts() ou en mettant cette colonne dans le DataFrame puis groupby(\"mois\").size().", "Triez par mois et nommez les colonnes mois et nb."],
  explication: `<ul><li><code>.dt</code> donne accès aux parties d'une date : <code>.dt.year</code>, <code>.dt.month</code>, <code>.dt.day_name()</code>, <code>.dt.to_period("M")</code>.</li>
<li>Texte → date : <code>pd.to_datetime(df["col"])</code> (à faire dès le chargement d'un CSV ou d'une API).</li>
<li>Autre écriture : <code>df.assign(mois=...).groupby("mois", as_index=False).size().rename(columns={"size": "nb"})</code>.</li></ul>`
}));

LISTE.push(P({
  id: "pdb-manquants", titre: "Valeurs manquantes", datasets: ["inscriptions"],
  notion: "isna, dropna, fillna",
  enonce: `<p>Écrivez <code>nettoyer(inscriptions)</code> :</p>
<ul><li>supprimez les lignes sans <code>email</code> ;</li><li>remplacez un <code>pays</code> manquant par <code>"inconnu"</code> ;</li><li>gardez toutes les colonnes et l'ordre des lignes.</li></ul>
<p>Essayez d'abord <code>inscriptions.isna().sum()</code> : le nombre de valeurs manquantes par colonne.</p>`,
  starter: String.raw`import pandas as pd

def nettoyer(inscriptions):
    pass


inscriptions.isna().sum()
`,
  fn: "nettoyer",
  cases: [{ call: `f(inscriptions.copy())`, label: "table inscriptions" }],
  solution: String.raw`import pandas as pd

def nettoyer(inscriptions):
    df = inscriptions.dropna(subset=["email"]).copy()
    df["pays"] = df["pays"].fillna("inconnu")
    return df
`,
  indices: ["dropna(subset=[\"email\"]) supprime les lignes dont l'email manque (et seulement celles-là).", "df[\"pays\"].fillna(\"inconnu\") remplace les manquants de la colonne.", "Faites .copy() après le dropna avant de modifier une colonne."],
  explication: `<ul><li>pandas note les manquants <code>NaN</code> (nombres) ou <code>None</code>/<code>NaT</code> (dates). <code>isna()</code> les détecte tous.</li>
<li><code>dropna()</code> sans <code>subset</code> supprimerait toute ligne ayant <b>un</b> manquant quelque part : souvent beaucoup trop.</li>
<li>Remplacer ou supprimer est une <b>décision métier</b> : à noter dans la doc du pipeline.</li></ul>`
}));

LISTE.push(P({
  id: "pdb-json-api", titre: "Du JSON d'API au DataFrame",
  notion: "pd.json_normalize",
  setup: String.raw`payload = {"data": [
    {"id": 2, "profil": {"email": "bo@x.fr", "ville": "Paris"}, "actif": False},
    {"id": 1, "profil": {"email": "ana@x.fr", "ville": "Lyon"}, "actif": True},
    {"id": 3, "profil": {"email": "cy@x.fr"}, "actif": True},
]}`,
  enonce: `<p>La variable <code>payload</code> contient une réponse d'API :</p>
<pre>{"data": [{"id": 2, "profil": {"email": "bo@x.fr", "ville": "Paris"}, "actif": false}, ...]}</pre>
<p>Écrivez <code>users_df(payload)</code> : un DataFrame avec les colonnes <code>id</code>, <code>email</code>, <code>ville</code>, <code>actif</code>, trié par <code>id</code>. Essayez d'abord <code>pd.json_normalize(payload["data"])</code>.</p>`,
  starter: String.raw`import pandas as pd

def users_df(payload):
    pass


pd.json_normalize(payload["data"])
`,
  fn: "users_df",
  cases: [{ call: `f(payload)`, label: "3 utilisateurs" }],
  solution: String.raw`import pandas as pd

def users_df(payload):
    df = pd.json_normalize(payload["data"])
    df = df.rename(columns={"profil.email": "email", "profil.ville": "ville"})
    return df[["id", "email", "ville", "actif"]].sort_values("id")
`,
  indices: ["pd.json_normalize(liste_de_dicts) aplatit les dicts imbriqués : profil.email devient une colonne \"profil.email\".", "rename(columns={\"profil.email\": \"email\", \"profil.ville\": \"ville\"}).", "Sélectionnez les 4 colonnes et triez par id."],
  explication: `<ul><li><code>json_normalize</code> : les clés imbriquées deviennent <code>parent.enfant</code>. Une clé absente donne <code>NaN</code> (ici la ville de Cy).</li>
<li>Pour une liste dans chaque élément (lignes de commande) : <code>record_path=</code> et <code>meta=</code> (exo pandas « Normaliser des commandes JSON »).</li>
<li>Combo classique : <code>requests</code> → <code>r.json()</code> → <code>json_normalize</code> → nettoyage → chargement.</li></ul>`
}));

const i = PYEXOS.findIndex(x => x.piste === "pandas");
PYEXOS.splice(i < 0 ? PYEXOS.length : i, 0, ...LISTE);
})();
