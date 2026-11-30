/* ==========================================================================
   PISTE PYTHON : exos de live coding Data Engineer (niveau entretien senior)
   Chaque exo : fn (nom de la fonction/classe), cases (appels où f = votre
   fonction ; l'attendu est calculé avec la solution), compare
   (exact | unordered | df | df_unordered), setup (code Python d'aide).
   Ajouter un exo = un bloc en fin de tableau, id stable.
   ========================================================================== */
const PYEXOS = [];

PYEXOS.push({
  id: "py-dedoublonner", piste: "python", titre: "Dédoublonner des événements", niveau: "Facile",
  notion: "dict, tri, clé de dédoublonnage",
  enonce: `<p>Une API envoie des événements en <b>au moins une fois</b> (<i>at-least-once</i>) : le même <code>id</code> peut arriver plusieurs fois, avec des versions différentes.</p>
<p>Écrivez <code>dedoublonner(events)</code> qui garde, pour chaque <code>id</code>, l'événement au <code>ts</code> le plus récent (chaînes ISO, comparables directement). À <code>ts</code> égal, gardez celui qui arrive <b>en dernier</b> dans la liste. Renvoyez la liste triée par <code>id</code>.</p>
<pre>dedoublonner([
  {"id": 2, "ts": "2026-10-01T10:00", "statut": "cree"},
  {"id": 1, "ts": "2026-10-01T09:00", "statut": "cree"},
  {"id": 2, "ts": "2026-10-01T11:00", "statut": "paye"},
])
→ [{"id": 1, "ts": "2026-10-01T09:00", "statut": "cree"},
   {"id": 2, "ts": "2026-10-01T11:00", "statut": "paye"}]</pre>`,
  starter: String.raw`def dedoublonner(events: list[dict]) -> list[dict]:
    # votre code ici
    pass


# Essai rapide (Exécuter affiche la valeur de la dernière ligne)
dedoublonner([
    {"id": 2, "ts": "2026-10-01T10:00", "statut": "cree"},
    {"id": 1, "ts": "2026-10-01T09:00", "statut": "cree"},
    {"id": 2, "ts": "2026-10-01T11:00", "statut": "paye"},
])
`,
  fn: "dedoublonner", compare: "exact",
  cases: [
    { call: `f([{"id": 2, "ts": "2026-10-01T10:00", "statut": "cree"}, {"id": 1, "ts": "2026-10-01T09:00", "statut": "cree"}, {"id": 2, "ts": "2026-10-01T11:00", "statut": "paye"}])`, label: "exemple de l'énoncé" },
    { call: `f([])`, label: "liste vide" },
    { call: `f([{"id": 7, "ts": "2026-10-02", "v": 1}, {"id": 7, "ts": "2026-10-02", "v": 2}])`, label: "même ts : le dernier arrivé gagne" },
    { call: `f([{"id": 3, "ts": "2026-10-05", "v": "c"}, {"id": 3, "ts": "2026-10-01", "v": "a"}, {"id": 1, "ts": "2026-09-01", "v": "x"}, {"id": 3, "ts": "2026-10-03", "v": "b"}])`, label: "version récente arrivée en premier", hidden: true },
  ],
  solution: String.raw`def dedoublonner(events: list[dict]) -> list[dict]:
    dernier = {}
    for e in events:
        k = e["id"]
        # >= : à ts égal, l'événement arrivé après remplace le précédent
        if k not in dernier or e["ts"] >= dernier[k]["ts"]:
            dernier[k] = e
    return [dernier[k] for k in sorted(dernier)]
`,
  indices: [
    "Un dict id → meilleur événement vu jusqu'ici suffit : un seul passage, O(n).",
    "Comparez avec >= (et pas >) pour qu'à ts égal le dernier arrivé gagne.",
    "Pour trier par id : sorted(d) donne les clés triées, puis [d[k] for k in …]."
  ],
  explication: `<h4>Ce que l'examinateur regarde</h4>
<ul><li><b>Un seul passage</b> avec un dict : O(n) en temps, O(nombre d'id) en mémoire. Trier toute la liste puis dédoublonner marche aussi (O(n log n)) mais il faut alors un tri <b>stable</b> sur (id, ts) et garder le dernier.</li>
<li>La règle de départage est explicite : <code>&gt;=</code> fait gagner le dernier arrivé. C'est exactement le <code>ROW_NUMBER() OVER (PARTITION BY id ORDER BY ts DESC, ordre_arrivee DESC) = 1</code> du SQL.</li>
<li>On ne modifie pas la liste d'entrée.</li></ul>
<h4>Pour aller plus loin (question fréquente)</h4>
<p>« Et si le flux ne tient pas en mémoire ? » : on dédoublonne par partition (hash de l'id), ou on délègue au moteur (<code>MERGE</code> sur la clé, <code>QUALIFY</code>, état Kafka Streams / Spark <code>dropDuplicatesWithinWatermark</code>).</p>`
});

PYEXOS.push({
  id: "py-logs", piste: "python", titre: "Analyser des logs d'accès", niveau: "Moyen",
  notion: "parsing, robustesse, agrégation",
  enonce: `<p>Chaque ligne de log a la forme <code>horodatage méthode chemin statut latence</code>, par exemple :</p>
<pre>2026-10-01T10:00:01Z GET /api/orders?page=2 200 123ms</pre>
<p>Écrivez <code>stats_endpoints(lignes)</code> qui renvoie un dict <code>{chemin: {"hits": n, "erreurs": n, "latence_moy": x}}</code> :</p>
<ul><li>le chemin est pris <b>sans</b> la query string (<code>/api/orders?page=2</code> → <code>/api/orders</code>) ;</li>
<li><code>erreurs</code> compte les statuts ≥ 500 ;</li>
<li><code>latence_moy</code> = moyenne des latences en ms, arrondie à 1 décimale ;</li>
<li>les lignes <b>malformées</b> sont ignorées : nombre de champs différent de 5, statut non entier, latence qui ne finit pas par <code>ms</code> ou n'est pas un nombre, lignes vides.</li></ul>`,
  starter: String.raw`def stats_endpoints(lignes: list[str]) -> dict:
    pass


stats_endpoints([
    "2026-10-01T10:00:01Z GET /api/orders?page=2 200 123ms",
    "2026-10-01T10:00:02Z GET /api/orders 503 900ms",
    "ligne cassée",
])
`,
  fn: "stats_endpoints", compare: "exact",
  setup: String.raw`LOGS = [
    "2026-10-01T10:00:01Z GET /api/orders?page=2 200 123ms",
    "2026-10-01T10:00:02Z GET /api/orders 503 900ms",
    "2026-10-01T10:00:03Z POST /api/orders 201 40ms",
    "2026-10-01T10:00:04Z GET /health 200 2ms",
    "",
    "2026-10-01T10:00:05Z GET /api/users 500 abc",
    "2026-10-01T10:00:06Z GET /api/users 2OO 10ms",
    "2026-10-01T10:00:07Z GET /api/users 404 15ms",
    "2026-10-01T10:00:08Z GET /api/users?id=3&x=1 502 85ms",
    "truncated GET /api",
    "2026-10-01T10:00:09Z GET /health 200 3ms extra",
    "2026-10-01T10:00:10Z GET /health 200 4",
]`,
  cases: [
    { call: `f(["2026-10-01T10:00:01Z GET /api/orders?page=2 200 123ms", "2026-10-01T10:00:02Z GET /api/orders 503 900ms", "ligne cassée"])`, label: "exemple" },
    { call: `f(LOGS)`, label: "logs réels avec lignes malformées" },
    { call: `f([])`, label: "aucune ligne" },
    { call: `f(["  2026-10-01T10:00:01Z   GET /a 200 1ms  ", "2026-10-01T10:00:01Z GET /a 200 2ms"])`, label: "espaces en trop", hidden: true },
  ],
  solution: String.raw`def stats_endpoints(lignes: list[str]) -> dict:
    acc = {}
    for ligne in lignes:
        parts = ligne.split()          # split() sans argument : gère les espaces multiples
        if len(parts) != 5:
            continue
        _, _, chemin, statut, latence = parts
        if not statut.isdigit() or not latence.endswith("ms"):
            continue
        try:
            ms = float(latence[:-2])
        except ValueError:
            continue
        chemin = chemin.split("?", 1)[0]
        s = acc.setdefault(chemin, {"hits": 0, "erreurs": 0, "_total": 0.0})
        s["hits"] += 1
        s["erreurs"] += int(statut) >= 500
        s["_total"] += ms
    return {c: {"hits": s["hits"], "erreurs": s["erreurs"], "latence_moy": round(s["_total"] / s["hits"], 1)}
            for c, s in acc.items()}
`,
  indices: [
    "line.split() sans argument découpe sur n'importe quel blanc et ignore ceux du début et de la fin.",
    "Validez chaque champ avant de l'utiliser : statut.isdigit(), latence.endswith('ms'), float() dans un try.",
    "Gardez une somme et un compteur par chemin, et ne calculez la moyenne qu'à la fin."
  ],
  explication: `<h4>Les points qui font la différence</h4>
<ul><li><b>Valider avant d'agréger</b> : une ligne pourrie ne doit jamais faire planter le job. En production on les compte et on les envoie dans une <i>dead letter queue</i> plutôt que de les jeter en silence.</li>
<li><code>split()</code> sans séparateur gère les espaces multiples ; <code>split("?", 1)[0]</code> enlève la query string.</li>
<li><code>"2OO".isdigit()</code> est faux (lettre O) : la ligne est rejetée.</li>
<li>Moyenne = somme / compteur calculée à la fin : on ne stocke pas toutes les latences (mémoire O(nombre de chemins)). Pour un p95 il faudrait un histogramme ou un sketch (t-digest).</li></ul>
<h4>Variante avec une regex</h4>
<pre>import re
RX = re.compile(r"^\\S+ [A-Z]+ (\\S+) (\\d{3}) (\\d+(?:\\.\\d+)?)ms$")</pre>
<p>Plus stricte (méthode en majuscules, statut à 3 chiffres) : à proposer si on vous demande de durcir la validation.</p>`
});

PYEXOS.push({
  id: "py-aplatir", piste: "python", titre: "Aplatir un JSON imbriqué", niveau: "Moyen",
  notion: "récursion, dict, list",
  enonce: `<p>Pour charger un document JSON dans une table, on l'aplatit : chaque feuille devient une colonne dont le nom est le chemin des clés.</p>
<p>Écrivez <code>aplatir(obj, sep=".")</code> :</p>
<ul><li>les dicts imbriqués donnent des clés jointes par <code>sep</code> : <code>{"a": {"b": 1}}</code> → <code>{"a.b": 1}</code> ;</li>
<li>les listes sont indexées : <code>{"t": [10, 20]}</code> → <code>{"t.0": 10, "t.1": 20}</code> ;</li>
<li>un dict ou une liste <b>vide</b> est gardé tel quel comme valeur : <code>{"x": {}}</code> → <code>{"x": {}}</code> ;</li>
<li><code>None</code>, nombres, chaînes, booléens sont des feuilles.</li></ul>
<pre>aplatir({"id": 1, "client": {"nom": "Ana", "tags": ["vip", {"k": 2}]}})
→ {"id": 1, "client.nom": "Ana", "client.tags.0": "vip", "client.tags.1.k": 2}</pre>`,
  starter: String.raw`def aplatir(obj: dict, sep: str = ".") -> dict:
    pass


aplatir({"id": 1, "client": {"nom": "Ana", "tags": ["vip", {"k": 2}]}})
`,
  fn: "aplatir", compare: "exact",
  cases: [
    { call: `f({"id": 1, "client": {"nom": "Ana", "tags": ["vip", {"k": 2}]}})`, label: "exemple" },
    { call: `f({"a": {"b": {"c": None}}, "d": True}, sep="__")`, label: "séparateur personnalisé, None et booléen" },
    { call: `f({"x": {}, "y": [], "z": [[1, 2], []]})`, label: "conteneurs vides" },
    { call: `f({})`, label: "dict vide" },
    { call: `f({"commande": {"lignes": [{"sku": "A", "q": 1}, {"sku": "B", "q": 3}], "total": 9.5}})`, label: "liste de dicts", hidden: true },
  ],
  solution: String.raw`def aplatir(obj: dict, sep: str = ".") -> dict:
    out = {}

    def visite(valeur, chemin):
        if isinstance(valeur, dict) and valeur:
            for k, v in valeur.items():
                visite(v, f"{chemin}{sep}{k}" if chemin else str(k))
        elif isinstance(valeur, list) and valeur:
            for i, v in enumerate(valeur):
                visite(v, f"{chemin}{sep}{i}" if chemin else str(i))
        else:
            out[chemin] = valeur          # feuille, ou conteneur vide

    for k, v in obj.items():
        visite(v, str(k))
    return out
`,
  indices: [
    "Une fonction interne visite(valeur, chemin) qui s'appelle elle-même sur chaque enfant.",
    "Trois cas : dict non vide, liste non vide, sinon c'est une feuille (y compris {} et []).",
    "Le chemin de l'enfant = chemin + sep + clé (ou index)."
  ],
  explication: `<h4>À retenir</h4>
<ul><li>La récursion suit la forme du document ; la condition <code>and valeur</code> traite les conteneurs vides comme des feuilles (sinon ils disparaîtraient).</li>
<li>Limite : Python s'arrête vers 1000 niveaux de récursion. Pour un JSON très profond, on passe à une pile explicite (<code>stack = [(obj, "")]</code>).</li>
<li>C'est ce que font <code>pandas.json_normalize</code> (pour les dicts, pas les listes), <code>FLATTEN</code> en Snowflake (une ligne par élément de liste) ou <code>explode</code> en Spark. En entretien, dites quand vous préférez <b>une ligne par élément</b> (listes de longueur variable) plutôt qu'une colonne par index.</li></ul>`
});

PYEXOS.push({
  id: "py-lots", piste: "python", titre: "Découper un flux en lots", niveau: "Facile",
  notion: "générateur, itertools, paresse",
  enonce: `<p>Pour envoyer des lignes à une API ou à un <code>INSERT</code> par paquets, on découpe le flux en lots de <code>taille</code> éléments.</p>
<p>Écrivez le <b>générateur</b> <code>par_lots(iterable, taille)</code> qui produit des listes de <code>taille</code> éléments (le dernier lot peut être plus petit). Si <code>taille &lt; 1</code>, levez <code>ValueError</code> <b>dès l'appel</b> (avant toute lecture).</p>
<p>Il doit être <b>paresseux</b> : l'entrée peut être un flux infini (curseur de base, fichier énorme). Un test lui donne un flux qui casse si on le lit en entier.</p>
<pre>list(par_lots(range(7), 3)) → [[0, 1, 2], [3, 4, 5], [6]]</pre>`,
  starter: String.raw`def par_lots(iterable, taille: int):
    pass


list(par_lots(range(7), 3))
`,
  fn: "par_lots", compare: "exact",
  setup: String.raw`from itertools import count, islice
def flux_garde(limite):
    """Flux infini qui lève une erreur si on en lit plus de 'limite' éléments."""
    for i in count():
        if i >= limite:
            raise RuntimeError("le flux a été lu en entier : la fonction n'est pas paresseuse")
        yield i
def premiers_lots(g, n):
    return [lot for lot in islice(g, n)]`,
  cases: [
    { call: `list(f(range(7), 3))`, label: "range(7) par 3" },
    { call: `list(f([], 4))`, label: "flux vide" },
    { call: `list(f("abcdef", 2))`, label: "chaîne par 2" },
    { call: `f([1, 2], 0)`, label: "taille 0 → ValueError dès l'appel" },
    { call: `premiers_lots(f(flux_garde(10), 3), 2)`, label: "flux infini : 2 premiers lots sans tout lire" },
    { call: `list(f(iter(range(5)), 5))`, label: "un seul lot complet", hidden: true },
  ],
  solution: String.raw`from itertools import islice

def par_lots(iterable, taille: int):
    if taille < 1:
        raise ValueError("taille doit être >= 1")
    return _lots(iter(iterable), taille)

def _lots(it, taille):
    while True:
        lot = list(islice(it, taille))
        if not lot:
            return
        yield lot
`,
  indices: [
    "iter(iterable) une seule fois, puis islice(it, taille) prend les taille éléments suivants.",
    "Arrêtez-vous quand islice renvoie une liste vide.",
    "Le test ValueError appelle f([1, 2], 0) sans lire le générateur : la vérification doit avoir lieu avant le premier yield (fonction normale qui renvoie un générateur interne)."
  ],
  explication: `<h4>Le piège du ValueError</h4>
<p>Dans une fonction qui contient <code>yield</code>, <b>rien ne s'exécute</b> avant le premier <code>next()</code>. Un <code>raise</code> en tête du générateur ne part donc pas à l'appel. D'où la forme en deux fonctions : la fonction publique valide tout de suite et renvoie le générateur interne.</p>
<h4>Pourquoi islice</h4>
<ul><li>Mémoire O(taille) quel que soit le volume : c'est le principe du <i>streaming</i> (curseur <code>fetchmany</code>, lecture de fichier ligne à ligne).</li>
<li>Depuis Python 3.12 : <code>itertools.batched(iterable, n)</code> fait la même chose (tuples). Le citer montre que vous suivez le langage.</li></ul>`
});

PYEXOS.push({
  id: "py-intervalles", piste: "python", titre: "Fusionner des créneaux", niveau: "Moyen",
  notion: "tri, balayage",
  enonce: `<p>Des jobs occupent un entrepôt de calcul sur des créneaux <code>(debut, fin)</code> en minutes. On veut les périodes réellement occupées.</p>
<p>Écrivez <code>fusionner(creneaux)</code> qui fusionne les créneaux qui se chevauchent <b>ou se touchent</b> (<code>fin == debut</code> du suivant) et renvoie une liste de tuples triée.</p>
<pre>fusionner([(30, 45), (0, 10), (5, 20), (20, 25)]) → [(0, 25), (30, 45)]</pre>`,
  starter: String.raw`def fusionner(creneaux: list[tuple[int, int]]) -> list[tuple[int, int]]:
    pass


fusionner([(30, 45), (0, 10), (5, 20), (20, 25)])
`,
  fn: "fusionner", compare: "exact",
  cases: [
    { call: `f([(30, 45), (0, 10), (5, 20), (20, 25)])`, label: "exemple" },
    { call: `f([])`, label: "vide" },
    { call: `f([(1, 10), (2, 3), (4, 5)])`, label: "créneaux inclus dans un grand" },
    { call: `f([(5, 6), (1, 2), (3, 4)])`, label: "aucun chevauchement" },
    { call: `f([(0, 5), (5, 5), (5, 8), (9, 9)])`, label: "créneaux de durée nulle", hidden: true },
  ],
  solution: String.raw`def fusionner(creneaux: list[tuple[int, int]]) -> list[tuple[int, int]]:
    res = []
    for debut, fin in sorted(creneaux):
        if res and debut <= res[-1][1]:            # chevauche ou touche le dernier
            res[-1] = (res[-1][0], max(res[-1][1], fin))
        else:
            res.append((debut, fin))
    return res
`,
  indices: [
    "Triez par début : ensuite un créneau ne peut fusionner qu'avec le dernier créneau fusionné.",
    "Condition de fusion : debut <= fin du dernier (<= car « se touchent » compte).",
    "La nouvelle fin est max(fin du dernier, fin) : un petit créneau peut être inclus dans un grand."
  ],
  explication: `<h4>Complexité</h4><p>O(n log n) pour le tri, puis un balayage O(n). C'est l'optimum pour une entrée non triée.</p>
<h4>Erreurs classiques</h4><ul><li>Oublier le <code>max</code> : <code>(1,10)</code> puis <code>(2,3)</code> donnerait <code>(1,3)</code>.</li><li>Utiliser <code>&lt;</code> au lieu de <code>&lt;=</code> (l'énoncé dit que les créneaux qui se touchent fusionnent).</li></ul>
<h4>Le même problème en SQL</h4><p>C'est un <i>gaps and islands</i> : <code>MAX(fin) OVER (ORDER BY debut ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING)</code>, un drapeau « nouveau groupe » si <code>debut &gt;</code> ce max, puis une somme cumulée du drapeau.</p>`
});

PYEXOS.push({
  id: "py-sessions", piste: "python", titre: "Sessioniser des clics", niveau: "Difficile",
  notion: "groupement, tri, gaps and islands",
  enonce: `<p>On reçoit des clics <code>(user, ts)</code> (ts en secondes), <b>dans le désordre</b>. Une session se termine quand un utilisateur reste inactif <b>strictement plus</b> de <code>gap</code> secondes (30 min par défaut).</p>
<p>Écrivez <code>sessions(clics, gap=1800)</code> qui renvoie une liste de tuples <code>(user, debut, fin, nb_clics)</code> triée par <code>user</code> puis <code>debut</code>.</p>
<pre>sessions([("u1", 0), ("u2", 50), ("u1", 1800), ("u1", 4000)])
→ [("u1", 0, 1800, 2), ("u1", 4000, 4000, 1), ("u2", 50, 50, 1)]</pre>`,
  starter: String.raw`def sessions(clics: list[tuple[str, int]], gap: int = 1800) -> list[tuple]:
    pass


sessions([("u1", 0), ("u2", 50), ("u1", 1800), ("u1", 4000)])
`,
  fn: "sessions", compare: "exact",
  cases: [
    { call: `f([("u1", 0), ("u2", 50), ("u1", 1800), ("u1", 4000)])`, label: "exemple (1800 s pile : même session)" },
    { call: `f([])`, label: "aucun clic" },
    { call: `f([("a", 100), ("a", 50), ("a", 10), ("a", 200)], gap=60)`, label: "désordre, gap de 60 s" },
    { call: `f([("b", 0), ("a", 0), ("b", 0), ("a", 1801)])`, label: "clics simultanés, 1801 s : nouvelle session" },
    { call: `f([("z", 5), ("y", 7), ("z", 6), ("y", 9000), ("y", 9100), ("z", 9000)], gap=100)`, label: "plusieurs utilisateurs mélangés", hidden: true },
  ],
  solution: String.raw`from collections import defaultdict

def sessions(clics: list[tuple[str, int]], gap: int = 1800) -> list[tuple]:
    par_user = defaultdict(list)
    for user, ts in clics:
        par_user[user].append(ts)
    res = []
    for user in sorted(par_user):
        tss = sorted(par_user[user])
        debut = fin = tss[0]
        n = 1
        for ts in tss[1:]:
            if ts - fin > gap:                  # inactivité strictement > gap : on ferme
                res.append((user, debut, fin, n))
                debut, n = ts, 0
            fin = ts
            n += 1
        res.append((user, debut, fin, n))
    return res
`,
  indices: [
    "Regroupez les ts par utilisateur (defaultdict(list)), puis triez chaque liste.",
    "Parcourez les ts triés en gardant debut, fin et le compteur de la session courante.",
    "Si ts - fin > gap, on enregistre la session courante et on en ouvre une nouvelle. N'oubliez pas d'enregistrer la dernière."
  ],
  explication: `<h4>Ce qu'on attend d'un senior</h4>
<ul><li>Énoncer la règle : l'écart se mesure avec le <b>clic précédent</b>, pas avec le début de session (sinon c'est une fenêtre fixe, pas une session).</li>
<li>Complexité O(n log n) (tris par utilisateur). Si les clics arrivent déjà triés par (user, ts), un seul passage O(n) suffit.</li>
<li>Le cas « oublier d'enregistrer la dernière session » est l'erreur n°1.</li></ul>
<h4>Les équivalents</h4>
<ul><li>SQL : <code>LAG(ts) OVER (PARTITION BY user ORDER BY ts)</code>, drapeau <code>ts - prev &gt; 1800</code>, <code>SUM(drapeau) OVER (...)</code> = numéro de session.</li>
<li>pandas : <code>df.sort_values(["user","ts"]).groupby("user").ts.diff().gt(1800).cumsum()</code> (voir l'exo pandas).</li>
<li>Spark Structured Streaming : <code>session_window(ts, "30 minutes")</code>.</li></ul>`
});

PYEXOS.push({
  id: "py-topk", piste: "python", titre: "Top k produits par chiffre d'affaires", niveau: "Moyen",
  notion: "Counter, heapq, départage",
  enonce: `<p>À partir d'une liste de ventes <code>{"produit": str, "montant": float}</code>, renvoyez les <code>k</code> produits au plus gros total, sous forme de tuples <code>(produit, total)</code> :</p>
<ul><li>triés par total décroissant, puis par nom de produit croissant en cas d'égalité ;</li><li>total arrondi à 2 décimales ;</li><li>si <code>k</code> dépasse le nombre de produits, renvoyez-les tous.</li></ul>
<pre>top_k([{"produit": "b", "montant": 5}, {"produit": "a", "montant": 3}, {"produit": "a", "montant": 2}], 1)
→ [("a", 5.0)]   # égalité a/b à 5 : "a" passe avant</pre>`,
  starter: String.raw`def top_k(ventes: list[dict], k: int) -> list[tuple[str, float]]:
    pass


top_k([{"produit": "b", "montant": 5}, {"produit": "a", "montant": 3}, {"produit": "a", "montant": 2}], 1)
`,
  fn: "top_k", compare: "exact",
  setup: String.raw`VENTES = [{"produit": p, "montant": m} for p, m in [
    ("clavier", 49.9), ("souris", 19.9), ("ecran", 189.0), ("souris", 19.9), ("clavier", 49.9),
    ("cable", 9.99), ("ecran", 0.0), ("hub", 99.8), ("cable", 9.99), ("dock", 99.8), ("casque", 0.1), ("casque", 0.2)]]`,
  cases: [
    { call: `f([{"produit": "b", "montant": 5}, {"produit": "a", "montant": 3}, {"produit": "a", "montant": 2}], 1)`, label: "exemple : départage par nom" },
    { call: `f(VENTES, 3)`, label: "top 3 avec égalité hub / dock / clavier" },
    { call: `f(VENTES, 50)`, label: "k plus grand que le nombre de produits" },
    { call: `f([], 2)`, label: "aucune vente" },
    { call: `f(VENTES, 0)`, label: "k = 0", hidden: true },
  ],
  solution: String.raw`from collections import defaultdict
import heapq

def top_k(ventes: list[dict], k: int) -> list[tuple[str, float]]:
    totaux = defaultdict(float)
    for v in ventes:
        totaux[v["produit"]] += v["montant"]
    arrondis = [(p, round(t, 2)) for p, t in totaux.items()]
    # nsmallest sur (-total, nom) : total décroissant puis nom croissant, en O(n log k)
    return heapq.nsmallest(k, arrondis, key=lambda x: (-x[1], x[0])) if k > 0 else []
`,
  indices: [
    "Agrégez d'abord : un dict (ou Counter) produit → total.",
    "Clé de tri (-total, produit) : décroissant sur le total, croissant sur le nom.",
    "heapq.nsmallest(k, items, key=...) donne le top k en O(n log k) ; sorted(...)[:k] est aussi accepté."
  ],
  explication: `<h4>Points d'attention</h4>
<ul><li><b>Arrondir avant de comparer</b> : <code>0.1 + 0.2 = 0.30000000000000004</code>. Sur de l'argent en vrai, on travaille en centimes entiers ou en <code>Decimal</code>.</li>
<li><code>heapq.nsmallest</code> / <code>nlargest</code> : O(n log k), utile quand k ≪ n. Pour k proche de n, <code>sorted</code> est plus simple et aussi rapide.</li>
<li>Le départage explicite rend le résultat <b>déterministe</b> : indispensable pour des tests et pour un pipeline rejouable.</li></ul>
<p>En SQL : <code>ORDER BY total DESC, produit LIMIT k</code> ; en Spark, un top k global se fait sans tri complet avec <code>orderBy().limit()</code> (Spark optimise en <i>TakeOrderedAndProject</i>).</p>`
});

PYEXOS.push({
  id: "py-cdc", piste: "python", titre: "Comparer deux extractions (CDC)", niveau: "Difficile",
  notion: "ensembles, dict par clé, change data capture",
  enonce: `<p>Une source ne fournit pas de journal des changements : on reçoit chaque jour une extraction complète. Pour charger seulement le delta, on compare l'extraction d'hier (<code>avant</code>) et celle d'aujourd'hui (<code>apres</code>), deux listes de dicts identifiés par la clé <code>cle</code>.</p>
<p>Écrivez <code>diff(avant, apres, cle="id")</code> qui renvoie <code>{"inserts": [...], "updates": [...], "deletes": [...]}</code>, chaque liste contenant les <b>valeurs de clé triées</b> :</p>
<ul><li>insert : clé absente d'<code>avant</code> ;</li><li>delete : clé absente d'<code>apres</code> ;</li><li>update : clé présente des deux côtés mais au moins une colonne différente (une colonne ajoutée ou retirée compte comme différente).</li></ul>`,
  starter: String.raw`def diff(avant: list[dict], apres: list[dict], cle: str = "id") -> dict:
    pass


diff([{"id": 1, "ville": "Lyon"}, {"id": 2, "ville": "Lille"}],
     [{"id": 1, "ville": "Paris"}, {"id": 3, "ville": "Nice"}])
`,
  fn: "diff", compare: "exact",
  cases: [
    { call: `f([{"id": 1, "ville": "Lyon"}, {"id": 2, "ville": "Lille"}], [{"id": 1, "ville": "Paris"}, {"id": 3, "ville": "Nice"}])`, label: "un de chaque" },
    { call: `f([], [{"id": 5, "x": 1}, {"id": 4, "x": 2}])`, label: "premier chargement" },
    { call: `f([{"id": 1, "a": 1, "b": None}], [{"id": 1, "a": 1}])`, label: "colonne retirée = update" },
    { call: `f([{"code": "B", "v": 1}, {"code": "A", "v": 2}], [{"code": "A", "v": 2}, {"code": "B", "v": 1}], cle="code")`, label: "aucun changement, ordre différent, autre clé" },
    { call: `f([{"id": i, "v": i % 3} for i in range(1, 8)], [{"id": i, "v": (i % 3) if i != 4 else 99} for i in range(3, 11)])`, label: "volume moyen", hidden: true },
  ],
  solution: String.raw`def diff(avant: list[dict], apres: list[dict], cle: str = "id") -> dict:
    a = {r[cle]: r for r in avant}
    b = {r[cle]: r for r in apres}
    communs = a.keys() & b.keys()
    return {
        "inserts": sorted(b.keys() - a.keys()),
        "updates": sorted(k for k in communs if a[k] != b[k]),   # dict == dict compare clés ET valeurs
        "deletes": sorted(a.keys() - b.keys()),
    }
`,
  indices: [
    "Indexez chaque extraction par la clé : {r[cle]: r for r in liste}.",
    "Les vues .keys() se comportent comme des ensembles : -, & donnent inserts, deletes et communs.",
    "Pour les updates, comparer deux dicts avec != regarde à la fois les clés et les valeurs."
  ],
  explication: `<h4>Ce qu'il faut savoir dire</h4>
<ul><li>Complexité O(n + m) avec des dicts, au lieu de O(n × m) avec deux boucles imbriquées : c'est LE point attendu.</li>
<li>À grande échelle, on ne compare pas les lignes colonne par colonne : on calcule un <b>hash de ligne</b> (<code>md5</code> des colonnes concaténées, <code>HASH(*)</code> en Snowflake, <code>dbt_utils.generate_surrogate_key</code>) et on compare les hashs.</li>
<li>En SQL c'est un <code>FULL OUTER JOIN</code> sur la clé ; en entrepôt on applique le delta avec un <code>MERGE</code>.</li>
<li>Limite de l'approche « snapshot complet » : on rate les changements intermédiaires (deux updates dans la journée). Le vrai CDC lit le journal de la base (Debezium, Snowflake Streams, Fivetran).</li></ul>`
});

PYEXOS.push({
  id: "py-scd2", piste: "python", titre: "Appliquer une dimension SCD type 2", niveau: "Difficile",
  notion: "historisation, SCD2, modélisation",
  enonce: `<p>La dimension client garde l'historique (SCD type 2). Chaque ligne : <code>{"id", "nom", "ville", "valid_from", "valid_to", "is_current"}</code> ; la version courante a <code>valid_to = None</code> et <code>is_current = True</code>.</p>
<p>Écrivez <code>appliquer_scd2(dim, snapshot, date)</code> qui intègre l'extraction du jour <code>snapshot</code> (lignes <code>{"id", "nom", "ville"}</code>) et renvoie la <b>nouvelle dimension complète</b> :</p>
<ul><li>id nouveau → nouvelle ligne <code>valid_from = date</code>, <code>valid_to = None</code>, <code>is_current = True</code> ;</li>
<li>id existant avec <code>nom</code> ou <code>ville</code> changé → la version courante est fermée (<code>valid_to = date</code>, <code>is_current = False</code>) et une nouvelle version est ouverte ;</li>
<li>id courant absent du snapshot → version courante fermée (suppression logique), sans nouvelle version ;</li>
<li>rien n'a changé → rien ne bouge ; les lignes historiques (déjà fermées) ne sont jamais modifiées.</li></ul>
<p>Renvoyez les lignes triées par <code>(id, valid_from)</code>. Ne modifiez pas les dicts reçus.</p>`,
  starter: String.raw`def appliquer_scd2(dim: list[dict], snapshot: list[dict], date: str) -> list[dict]:
    pass


dim = [{"id": 1, "nom": "Ana", "ville": "Lyon", "valid_from": "2026-01-01", "valid_to": None, "is_current": True}]
appliquer_scd2(dim, [{"id": 1, "nom": "Ana", "ville": "Paris"}, {"id": 2, "nom": "Bo", "ville": "Nice"}], "2026-10-01")
`,
  fn: "appliquer_scd2", compare: "exact",
  setup: String.raw`import copy
DIM = [
    {"id": 1, "nom": "Ana", "ville": "Lyon",  "valid_from": "2025-01-01", "valid_to": "2026-03-01", "is_current": False},
    {"id": 1, "nom": "Ana", "ville": "Paris", "valid_from": "2026-03-01", "valid_to": None, "is_current": True},
    {"id": 2, "nom": "Bo",  "ville": "Nice",  "valid_from": "2025-06-01", "valid_to": None, "is_current": True},
    {"id": 3, "nom": "Cy",  "ville": "Metz",  "valid_from": "2025-06-01", "valid_to": None, "is_current": True},
    {"id": 4, "nom": "Di",  "ville": "Pau",   "valid_from": "2025-02-01", "valid_to": "2025-09-01", "is_current": False},
]
SNAP = [
    {"id": 2, "nom": "Bo", "ville": "Nice"},
    {"id": 1, "nom": "Ana", "ville": "Lille"},
    {"id": 5, "nom": "Eve", "ville": "Caen"},
    {"id": 4, "nom": "Di", "ville": "Pau"},
]
def sans_mutation(f, dim, snap, date):
    d0, s0 = copy.deepcopy(dim), copy.deepcopy(snap)
    f(dim, snap, date)
    return dim == d0 and snap == s0`,
  cases: [
    { call: `f([{"id": 1, "nom": "Ana", "ville": "Lyon", "valid_from": "2026-01-01", "valid_to": None, "is_current": True}], [{"id": 1, "nom": "Ana", "ville": "Paris"}, {"id": 2, "nom": "Bo", "ville": "Nice"}], "2026-10-01")`, label: "exemple : un changement, un nouveau" },
    { call: `f(copy.deepcopy(DIM), copy.deepcopy(SNAP), "2026-10-01")`, label: "historique, suppression (id 3), retour d'un id fermé (id 4)" },
    { call: `f([], [{"id": 9, "nom": "Zo", "ville": "Albi"}], "2026-10-01")`, label: "dimension vide" },
    { call: `sans_mutation(f, copy.deepcopy(DIM), copy.deepcopy(SNAP), "2026-10-01")`, label: "les entrées ne sont pas modifiées" },
    { call: `f(f(copy.deepcopy(DIM), copy.deepcopy(SNAP), "2026-10-01"), copy.deepcopy(SNAP), "2026-10-02")`, label: "rejouer le même snapshot : idempotent", hidden: true },
  ],
  solution: String.raw`ATTRS = ("nom", "ville")

def appliquer_scd2(dim: list[dict], snapshot: list[dict], date: str) -> list[dict]:
    res = [dict(r) for r in dim]                 # copies : on ne touche pas aux entrées
    courant = {r["id"]: r for r in res if r["is_current"]}
    vus = set()
    for s in snapshot:
        k = s["id"]
        vus.add(k)
        c = courant.get(k)
        if c is not None and all(c[a] == s[a] for a in ATTRS):
            continue                              # inchangé
        if c is not None:                         # changement : on ferme
            c["valid_to"], c["is_current"] = date, False
        res.append({"id": k, **{a: s[a] for a in ATTRS},
                    "valid_from": date, "valid_to": None, "is_current": True})
    for k, c in courant.items():
        if k not in vus:                          # disparu de la source : suppression logique
            c["valid_to"], c["is_current"] = date, False
    return sorted(res, key=lambda r: (r["id"], r["valid_from"]))
`,
  indices: [
    "Copiez les lignes (dict(r)) puis indexez les versions courantes par id.",
    "Pour chaque ligne du snapshot : inchangée → rien ; sinon fermez la version courante si elle existe et ajoutez une nouvelle version.",
    "Après la boucle, fermez les versions courantes dont l'id n'est pas dans le snapshot. Un id dont toutes les versions sont fermées (id 4) revient comme un nouveau."
  ],
  explication: `<h4>Pourquoi c'est une question de senior</h4>
<ul><li>Il faut connaître les types de SCD : type 1 (on écrase), type 2 (on historise avec <code>valid_from</code>/<code>valid_to</code>), type 3 (colonne « valeur précédente »).</li>
<li><b>Idempotence</b> : rejouer le même snapshot ne doit rien changer (dernier test). C'est ce qui rend un backfill sûr.</li>
<li>Choix à justifier : intervalle semi-ouvert <code>[valid_from, valid_to)</code> pour que les jointures « à date » ne tombent jamais sur deux versions ; <code>valid_to = NULL</code> ou <code>'9999-12-31'</code> pour la courante.</li></ul>
<h4>En vrai</h4>
<ul><li>dbt : <code>snapshot</code> avec <code>strategy='check'</code> (colonnes comparées) ou <code>'timestamp'</code> (colonne <code>updated_at</code>), option <code>invalidate_hard_deletes</code> pour les suppressions.</li>
<li>Snowflake / Delta : un <code>MERGE</code> qui ferme les versions + un <code>INSERT</code> des nouvelles (ou le MERGE avec une source « doublée » par UNION ALL).</li></ul>`
});

PYEXOS.push({
  id: "py-dag", piste: "python", titre: "Ordre d'exécution d'un DAG", niveau: "Difficile",
  notion: "graphe, tri topologique, détection de cycle",
  enonce: `<p>C'est ce que fait un orchestrateur (Airflow, dbt) : à partir des dépendances, trouver un ordre d'exécution valide.</p>
<p><code>deps[t]</code> est la liste des tâches qui doivent finir <b>avant</b> <code>t</code>. Une tâche peut n'apparaître que comme dépendance. Écrivez <code>ordre_execution(deps)</code> qui renvoie la liste des tâches dans un ordre valide ; parmi les tâches prêtes au même moment, prenez toujours la plus petite par <b>ordre alphabétique</b> (résultat unique). S'il y a un cycle, levez <code>ValueError</code>.</p>
<pre>ordre_execution({"transform": ["extract"], "load": ["transform"], "report": ["load", "extract"]})
→ ["extract", "transform", "load", "report"]</pre>`,
  starter: String.raw`def ordre_execution(deps: dict[str, list[str]]) -> list[str]:
    pass


ordre_execution({"transform": ["extract"], "load": ["transform"], "report": ["load", "extract"]})
`,
  fn: "ordre_execution", compare: "exact",
  cases: [
    { call: `f({"transform": ["extract"], "load": ["transform"], "report": ["load", "extract"]})`, label: "exemple" },
    { call: `f({"d": ["b", "c"], "b": ["a"], "c": ["a"], "e": []})`, label: "losange + tâche isolée" },
    { call: `f({"a": ["b"], "b": ["c"], "c": ["a"]})`, label: "cycle → ValueError" },
    { call: `f({})`, label: "vide" },
    { call: `f({"stg_orders": ["raw_orders"], "stg_customers": ["raw_customers"], "fct_orders": ["stg_orders", "stg_customers"], "dim_customers": ["stg_customers"], "mart": ["fct_orders", "dim_customers"]})`, label: "projet dbt", hidden: true },
    { call: `f({"x": ["x"]})`, label: "auto-dépendance → ValueError", hidden: true },
  ],
  solution: String.raw`import heapq
from collections import defaultdict

def ordre_execution(deps: dict[str, list[str]]) -> list[str]:
    taches = set(deps) | {d for ds in deps.values() for d in ds}
    restantes = {t: len(set(deps.get(t, []))) for t in taches}   # degré entrant
    enfants = defaultdict(list)
    for t, ds in deps.items():
        for d in set(ds):
            enfants[d].append(t)
    prets = [t for t, n in restantes.items() if n == 0]
    heapq.heapify(prets)
    ordre = []
    while prets:
        t = heapq.heappop(prets)
        ordre.append(t)
        for e in enfants[t]:
            restantes[e] -= 1
            if restantes[e] == 0:
                heapq.heappush(prets, e)
    if len(ordre) != len(taches):
        raise ValueError("cycle détecté")
    return ordre
`,
  indices: [
    "Algorithme de Kahn : comptez pour chaque tâche le nombre de dépendances non encore exécutées.",
    "Les tâches à 0 sont prêtes. Un tas (heapq) donne toujours la plus petite par ordre alphabétique.",
    "Quand on exécute t, on décrémente ses enfants. Si à la fin on n'a pas tout exécuté, il reste un cycle."
  ],
  explication: `<h4>À savoir expliquer</h4>
<ul><li><b>Kahn</b> en O(V + E) (+ log V pour le tas). Alternative : DFS avec trois couleurs (blanc/gris/noir), un nœud gris revisité = cycle.</li>
<li>Pensez aux tâches qui n'apparaissent que comme dépendances (<code>raw_orders</code>) et aux doublons dans une liste (<code>set(ds)</code>).</li>
<li>Airflow refuse un DAG cyclique au parsing (<i>AirflowDagCycleException</i>) ; dbt construit ce graphe à partir des <code>ref()</code>. Les tâches d'un même « niveau » peuvent tourner <b>en parallèle</b> : c'est ce que font les workers / threads dbt.</li>
<li>En Python ≥ 3.9, <code>graphlib.TopologicalSorter</code> existe dans la bibliothèque standard : bon à citer.</li></ul>`
});

PYEXOS.push({
  id: "py-retry", piste: "python", titre: "Décorateur retry avec backoff", niveau: "Moyen",
  notion: "décorateur, closures, exceptions",
  enonce: `<p>Les appels réseau échouent parfois. Écrivez un <b>décorateur paramétré</b> <code>retry(max_essais=3, exceptions=(Exception,), base=1.0, dormir=time.sleep)</code> :</p>
<ul><li>la fonction décorée est appelée au plus <code>max_essais</code> fois ;</li>
<li>seules les <code>exceptions</code> listées déclenchent un nouvel essai ; les autres remontent tout de suite ;</li>
<li>entre deux essais on attend <code>base × 2^(n-1)</code> secondes (n = numéro de l'échec : 1, 2…) en appelant <code>dormir(delai)</code> (les tests remplacent <code>time.sleep</code>) ;</li>
<li>après le dernier échec, la <b>dernière exception</b> est relancée ;</li>
<li>la fonction décorée garde son <code>__name__</code> et sa docstring.</li></ul>
<pre>@retry(max_essais=4, exceptions=(ConnectionError,), base=0.5)
def charger(page): ...</pre>`,
  starter: String.raw`import time

def retry(max_essais=3, exceptions=(Exception,), base=1.0, dormir=time.sleep):
    pass
`,
  fn: "retry", compare: "exact",
  setup: String.raw`class Instable:
    def __init__(self, n_echecs, exc=ConnectionError):
        self.n, self.appels, self.exc = n_echecs, 0, exc
    def __call__(self, x):
        self.appels += 1
        if self.appels <= self.n:
            raise self.exc("panne %d" % self.appels)
        return x * 2
def scenario(f, n_echecs, max_essais, exc=ConnectionError, exceptions=(ConnectionError,)):
    attentes = []
    fn = Instable(n_echecs, exc)
    g = f(max_essais=max_essais, exceptions=exceptions, base=0.5, dormir=attentes.append)(fn)
    try:
        r = g(21)
    except Exception as e:
        r = "lève %s: %s" % (type(e).__name__, e)
    return (r, fn.appels, attentes)
def identite(f):
    @f(max_essais=2, dormir=lambda s: None)
    def charger_table():
        "Charge la table."
        return 1
    return (charger_table.__name__, charger_table.__doc__, charger_table())`,
  cases: [
    { call: `scenario(f, 0, 3)`, label: "réussit du premier coup : aucune attente" },
    { call: `scenario(f, 2, 3)`, label: "2 échecs puis succès : attentes 0.5 puis 1.0" },
    { call: `scenario(f, 3, 3)`, label: "3 échecs sur 3 essais : relance la dernière exception" },
    { call: `scenario(f, 1, 3, exc=ValueError)`, label: "exception non listée : pas de nouvel essai" },
    { call: `identite(f)`, label: "__name__ et docstring conservés (functools.wraps)" },
    { call: `scenario(f, 4, 5, exceptions=(OSError,))`, label: "ConnectionError hérite d'OSError", hidden: true },
  ],
  solution: String.raw`import functools
import time

def retry(max_essais=3, exceptions=(Exception,), base=1.0, dormir=time.sleep):
    def decorateur(fn):
        @functools.wraps(fn)
        def enveloppe(*args, **kwargs):
            for essai in range(1, max_essais + 1):
                try:
                    return fn(*args, **kwargs)
                except exceptions:
                    if essai == max_essais:
                        raise                      # relance la dernière exception, trace intacte
                    dormir(base * 2 ** (essai - 1))
        return enveloppe
    return decorateur
`,
  indices: [
    "Trois niveaux : retry(...) renvoie decorateur(fn), qui renvoie enveloppe(*args, **kwargs).",
    "Dans une boucle for essai in range(1, max_essais + 1), try: return fn(...) except exceptions: ...",
    "Au dernier essai, un simple raise relance l'exception en cours. Et @functools.wraps(fn) sur l'enveloppe."
  ],
  explication: `<h4>Les détails qui comptent</h4>
<ul><li><code>except exceptions:</code> accepte un tuple de classes et attrape aussi les sous-classes (<code>ConnectionError</code> est un <code>OSError</code>).</li>
<li><code>raise</code> seul garde la trace d'origine (mieux que <code>raise e</code>).</li>
<li><code>functools.wraps</code> : sans lui, les logs, Airflow ou pytest voient « enveloppe » au lieu du vrai nom.</li>
<li>Injecter <code>dormir</code> rend le code testable sans attendre vraiment.</li></ul>
<h4>En production</h4>
<p>On ajoute du <b>jitter</b> (aléa sur le délai) pour éviter que 100 workers réessaient au même instant, un délai maximum, et on ne réessaie que les erreurs <b>transitoires</b> (timeout, 429, 503), jamais un 400. Bibliothèques : <code>tenacity</code>, <code>backoff</code>. Dans Airflow : <code>retries</code>, <code>retry_delay</code>, <code>retry_exponential_backoff=True</code>. Et l'appel réessayé doit être <b>idempotent</b>.</p>`
});

PYEXOS.push({
  id: "py-lru", piste: "python", titre: "Cache LRU", niveau: "Moyen",
  notion: "classes, OrderedDict, complexité O(1)",
  enonce: `<p>Écrivez une classe <code>LRUCache(capacite)</code> avec :</p>
<ul><li><code>get(cle)</code> : la valeur, ou <code>-1</code> si absente ; un accès rend la clé « récemment utilisée » ;</li>
<li><code>put(cle, valeur)</code> : ajoute ou met à jour (une mise à jour rend aussi la clé récente) ; si on dépasse <code>capacite</code>, on retire la clé <b>la moins récemment utilisée</b>.</li></ul>
<p>Les deux opérations doivent être en O(1).</p>
<pre>c = LRUCache(2); c.put(1, "a"); c.put(2, "b"); c.get(1)  # "a"
c.put(3, "c")   # retire 2
c.get(2)        # -1</pre>`,
  starter: String.raw`class LRUCache:
    def __init__(self, capacite: int):
        pass

    def get(self, cle):
        pass

    def put(self, cle, valeur) -> None:
        pass


c = LRUCache(2); c.put(1, "a"); c.put(2, "b"); c.get(1); c.put(3, "c")
c.get(2)
`,
  fn: "LRUCache", compare: "exact",
  setup: String.raw`def jouer(C, capacite, ops):
    c, out = C(capacite), []
    for op in ops:
        if op[0] == "put":
            c.put(op[1], op[2]); out.append(None)
        else:
            out.append(c.get(op[1]))
    return out`,
  cases: [
    { call: `jouer(f, 2, [("put", 1, "a"), ("put", 2, "b"), ("get", 1), ("put", 3, "c"), ("get", 2), ("get", 3), ("get", 1)])`, label: "exemple" },
    { call: `jouer(f, 2, [("put", 1, 1), ("put", 2, 2), ("put", 1, 10), ("put", 3, 3), ("get", 2), ("get", 1)])`, label: "une mise à jour rend la clé récente" },
    { call: `jouer(f, 1, [("put", "x", 1), ("put", "y", 2), ("get", "x"), ("get", "y")])`, label: "capacité 1" },
    { call: `jouer(f, 3, [("get", 9), ("put", 1, 1), ("put", 2, 2), ("put", 3, 3), ("get", 1), ("put", 4, 4), ("get", 2), ("get", 3), ("get", 4), ("get", 1)])`, label: "séquence longue", hidden: true },
  ],
  solution: String.raw`from collections import OrderedDict

class LRUCache:
    def __init__(self, capacite: int):
        self.capacite = capacite
        self.d = OrderedDict()               # du moins récent au plus récent

    def get(self, cle):
        if cle not in self.d:
            return -1
        self.d.move_to_end(cle)              # O(1)
        return self.d[cle]

    def put(self, cle, valeur) -> None:
        self.d[cle] = valeur
        self.d.move_to_end(cle)
        if len(self.d) > self.capacite:
            self.d.popitem(last=False)       # retire le plus ancien, O(1)
`,
  indices: [
    "collections.OrderedDict garde l'ordre d'insertion et sait déplacer une clé à la fin en O(1).",
    "get et put appellent move_to_end(cle) : la fin = le plus récent.",
    "popitem(last=False) retire le premier élément = le moins récent."
  ],
  explication: `<h4>Ce qu'on attend</h4>
<ul><li>OrderedDict = table de hachage + liste doublement chaînée : c'est la réponse « classique » attendue. Si on vous interdit OrderedDict, implémentez la liste chaînée à la main avec des nœuds sentinelles.</li>
<li>Une liste Python + <code>remove()</code> serait O(n) par opération : à éviter.</li>
<li>Dans la bibliothèque standard : <code>functools.lru_cache</code> (pour mémoïser une fonction pure, par exemple un appel à un référentiel).</li></ul>`
});

PYEXOS.push({
  id: "py-schema", piste: "python", titre: "Valider des enregistrements", niveau: "Moyen",
  notion: "qualité de données, types, isinstance",
  enonce: `<p>Avant de charger des lignes, on les valide contre un schéma <code>{colonne: {"type": "int" | "float" | "str" | "date", "requis": bool}}</code>.</p>
<p>Écrivez <code>valider(records, schema)</code> qui renvoie un tuple <code>(valides, erreurs)</code> :</p>
<ul><li><code>erreurs</code> : liste de tuples <code>(index_ligne, colonne, raison)</code>, triée par index puis par ordre des colonnes du schéma ;</li>
<li>raison <code>"manquant"</code> : colonne requise absente ou <code>None</code> (une colonne non requise absente ou <code>None</code> est acceptée) ;</li>
<li>raison <code>"type"</code> : valeur présente du mauvais type. <code>bool</code> n'est <b>pas</b> un int ; un int est accepté pour <code>"float"</code> ; <code>"date"</code> = chaîne <code>YYYY-MM-DD</code> qui est une vraie date ;</li>
<li><code>valides</code> : les lignes sans aucune erreur, dans l'ordre d'origine. Les colonnes inconnues du schéma sont ignorées.</li></ul>`,
  starter: String.raw`def valider(records: list[dict], schema: dict) -> tuple[list[dict], list[tuple]]:
    pass


SCHEMA = {"id": {"type": "int", "requis": True}, "montant": {"type": "float", "requis": True},
          "date": {"type": "date", "requis": False}}
valider([{"id": 1, "montant": 9.5, "date": "2026-02-30"}, {"id": True, "montant": 3}], SCHEMA)
`,
  fn: "valider", compare: "exact",
  setup: String.raw`SCHEMA = {"id": {"type": "int", "requis": True}, "client": {"type": "str", "requis": True},
          "montant": {"type": "float", "requis": True}, "date": {"type": "date", "requis": False}}
LIGNES = [
    {"id": 1, "client": "ana", "montant": 10, "date": "2026-10-01"},
    {"id": "2", "client": "bo", "montant": 5.5},
    {"id": 3, "client": None, "montant": 1.0, "date": None},
    {"id": 4, "client": "cy", "montant": True, "date": "2026-13-01"},
    {"id": 5, "client": "di", "montant": 2.5, "date": "01/10/2026", "extra": "ignoré"},
    {"id": 6, "client": "ed", "montant": 0.0, "date": "2024-02-29"},
    {"client": "fa"},
]`,
  cases: [
    { call: `f([{"id": 1, "montant": 9.5, "date": "2026-02-30"}, {"id": True, "montant": 3}], {"id": {"type": "int", "requis": True}, "montant": {"type": "float", "requis": True}, "date": {"type": "date", "requis": False}})`, label: "exemple : date impossible, bool refusé" },
    { call: `f(LIGNES, SCHEMA)`, label: "lot mélangé" },
    { call: `f([], SCHEMA)`, label: "aucune ligne" },
    { call: `f([{"id": 7, "client": "", "montant": -1}], SCHEMA)`, label: "chaîne vide et négatif : valides", hidden: true },
  ],
  solution: String.raw`import datetime

def _type_ok(v, t):
    if t == "int":
        return isinstance(v, int) and not isinstance(v, bool)
    if t == "float":
        return isinstance(v, (int, float)) and not isinstance(v, bool)
    if t == "str":
        return isinstance(v, str)
    if t == "date":
        if not isinstance(v, str) or len(v) != 10:
            return False
        try:
            datetime.date.fromisoformat(v)
            return True
        except ValueError:
            return False
    raise ValueError(f"type inconnu : {t}")

def valider(records: list[dict], schema: dict) -> tuple[list[dict], list[tuple]]:
    valides, erreurs = [], []
    for i, r in enumerate(records):
        errs = []
        for col, regle in schema.items():
            v = r.get(col)
            if v is None:
                if regle.get("requis"):
                    errs.append((i, col, "manquant"))
            elif not _type_ok(v, regle["type"]):
                errs.append((i, col, "type"))
        if errs:
            erreurs.extend(errs)
        else:
            valides.append(r)
    return valides, erreurs
`,
  indices: [
    "r.get(col) renvoie None si la colonne est absente : absent et None se traitent pareil.",
    "isinstance(True, int) est vrai en Python ! Il faut exclure bool explicitement.",
    "Pour la date : datetime.date.fromisoformat(v) dans un try / except ValueError (et vérifiez la longueur 10)."
  ],
  explication: `<h4>Les pièges Python</h4>
<ul><li><code>bool</code> hérite de <code>int</code> : <code>isinstance(True, int)</code> est <code>True</code>. Classique en entretien.</li>
<li><code>"2026-02-30"</code> a le bon format mais n'est pas une date : seule une vraie conversion le détecte. <code>"2024-02-29"</code> est valide (année bissextile).</li>
<li>Depuis Python 3.11, <code>fromisoformat</code> accepte aussi <code>"20261001"</code> : d'où le contrôle de longueur.</li></ul>
<h4>En production</h4>
<p>On ne réinvente pas tout : <b>pydantic</b> (modèles typés), <b>pandera</b> / <b>Great Expectations</b> (DataFrames), tests dbt (<code>not_null</code>, <code>accepted_values</code>, contrats de modèle). Les lignes rejetées vont dans une table de quarantaine avec la raison, et on alerte au-delà d'un seuil.</p>`
});

PYEXOS.push({
  id: "py-csv", piste: "python", titre: "Agréger un CSV sans pandas", niveau: "Moyen",
  notion: "module csv, nettoyage, agrégation",
  enonce: `<p>Un fichier CSV (texte complet dans <code>texte</code>) a l'en-tête <code>order_id,date,client,pays,montant</code>. Les noms de client peuvent contenir des virgules (champ entre guillemets).</p>
<p>Écrivez <code>ca_par_pays_mois(texte)</code> qui renvoie un dict <code>{(pays, "YYYY-MM"): total}</code> :</p>
<ul><li><code>pays</code> normalisé : espaces retirés et en majuscules (<code>" fr"</code> → <code>"FR"</code>) ;</li>
<li><code>montant</code> peut utiliser une virgule décimale (<code>"12,50"</code>) ; une ligne au montant vide ou illisible est ignorée ;</li>
<li>total arrondi à 2 décimales.</li></ul>`,
  starter: String.raw`def ca_par_pays_mois(texte: str) -> dict:
    pass


CSV = """order_id,date,client,pays,montant
1,2026-01-05,"Dupont, Jean",FR,12.50
2,2026-01-20,Ana, fr ,"7,50"
"""
ca_par_pays_mois(CSV)
`,
  fn: "ca_par_pays_mois", compare: "exact",
  setup: String.raw`CSV = '''order_id,date,client,pays,montant
1,2026-01-05,"Dupont, Jean",FR,12.50
2,2026-01-20,Ana, fr ,"7,50"
3,2026-02-01,"Société ""Alpha""",BE,100
4,2026-02-03,Bo,BE,
5,2026-02-03,Cy,FR,abc
6,2026-02-28,Di,fr,0.1
7,2026-02-28,Ed,FR,0.2
'''`,
  cases: [
    { call: `f(CSV)`, label: "fichier d'exemple" },
    { call: `f("order_id,date,client,pays,montant\\n")`, label: "en-tête seul" },
    { call: `f("order_id,date,client,pays,montant\\n9,2026-12-31,\\"X, Y, Z\\",de,\\"1 000,5\\"\\n10,2027-01-01,W,DE,3\\n")`, label: "plusieurs virgules dans un champ, montant avec espace", hidden: true },
  ],
  solution: String.raw`import csv
import io

def ca_par_pays_mois(texte: str) -> dict:
    totaux = {}
    for ligne in csv.DictReader(io.StringIO(texte)):
        brut = (ligne.get("montant") or "").strip().replace(" ", "").replace(",", ".")
        try:
            montant = float(brut)
        except ValueError:
            continue                              # vide ou illisible : ignoré
        cle = (ligne["pays"].strip().upper(), ligne["date"][:7])
        totaux[cle] = totaux.get(cle, 0.0) + montant
    return {k: round(v, 2) for k, v in totaux.items()}
`,
  indices: [
    "Ne découpez pas avec split(',') : csv.DictReader(io.StringIO(texte)) gère les guillemets et les guillemets doublés.",
    "Nettoyez le montant (strip, enlever les espaces, virgule → point) puis float() dans un try.",
    "La clé du mois est date[:7] ; arrondissez seulement à la fin."
  ],
  explication: `<h4>Pourquoi ce n'est pas trivial</h4>
<ul><li><code>split(",")</code> casse sur <code>"Dupont, Jean"</code> : le module <code>csv</code> applique la RFC 4180 (guillemets, <code>""</code> pour un guillemet dans un champ, retours à la ligne dans un champ).</li>
<li>Formats européens : virgule décimale, espace des milliers. On normalise <b>une fois</b>, en entrée.</li>
<li>Arrondir à la fin : <code>0.1 + 0.2</code> doit donner 0.3 après arrondi, pas avant.</li></ul>
<h4>À l'échelle</h4>
<p>Pour un fichier de 50 Go : lecture en flux ligne à ligne (c'est déjà le cas ici avec un fichier ouvert au lieu de <code>StringIO</code>), ou <code>pandas.read_csv(chunksize=...)</code>, DuckDB / Polars en lecture paresseuse, ou un <code>COPY INTO</code> Snowflake avec <code>FIELD_OPTIONALLY_ENCLOSED_BY='"'</code>.</p>`
});

PYEXOS.push({
  id: "py-pagination", piste: "python", titre: "Ingérer une API paginée", niveau: "Moyen",
  notion: "boucle d'ingestion, curseur, garde-fous",
  enonce: `<p>Une API renvoie ses résultats page par page. <code>fetch_page(curseur)</code> renvoie <code>{"items": [...], "next": curseur_suivant_ou_None}</code> ; le premier appel se fait avec <code>None</code>.</p>
<p>Écrivez <code>tout_recuperer(fetch_page)</code> qui renvoie la liste de tous les items :</p>
<ul><li>dans l'ordre de réception, en <b>dédoublonnant</b> sur <code>item["id"]</code> (on garde la première occurrence : la pagination par offset fait parfois apparaître deux fois le même item) ;</li>
<li>arrêt quand <code>next</code> vaut <code>None</code> ;</li>
<li>garde-fou : si l'API renvoie un curseur <b>déjà vu</b>, levez <code>RuntimeError</code> au lieu de boucler à l'infini.</li></ul>`,
  starter: String.raw`def tout_recuperer(fetch_page) -> list[dict]:
    pass


PAGES = {None: {"items": [{"id": 1}, {"id": 2}], "next": "p2"},
         "p2": {"items": [{"id": 2}, {"id": 3}], "next": None}}
tout_recuperer(lambda c: PAGES[c])
`,
  fn: "tout_recuperer", compare: "exact",
  setup: String.raw`class FausseAPI:
    def __init__(self, pages):
        self.pages, self.appels = pages, []
    def __call__(self, curseur):
        self.appels.append(curseur)
        if len(self.appels) > 50:
            raise RuntimeError("trop d'appels : boucle infinie ?")
        return self.pages[curseur]
def avec_appels(f, pages):
    api = FausseAPI(pages)
    return (f(api), api.appels)
P1 = {None: {"items": [{"id": 1, "v": "a"}, {"id": 2, "v": "b"}], "next": "c2"},
      "c2": {"items": [{"id": 2, "v": "b-bis"}, {"id": 3, "v": "c"}], "next": "c3"},
      "c3": {"items": [], "next": "c4"},
      "c4": {"items": [{"id": 4, "v": "d"}], "next": None}}
BOUCLE = {None: {"items": [{"id": 1}], "next": "a"}, "a": {"items": [{"id": 2}], "next": "b"}, "b": {"items": [], "next": "a"}}`,
  cases: [
    { call: `f(lambda c: {None: {"items": [{"id": 1}, {"id": 2}], "next": "p2"}, "p2": {"items": [{"id": 2}, {"id": 3}], "next": None}}[c])`, label: "exemple" },
    { call: `avec_appels(f, P1)`, label: "page vide au milieu (on continue), doublon, appels effectués" },
    { call: `avec_appels(f, {None: {"items": [], "next": None}})`, label: "aucun résultat" },
    { call: `f(FausseAPI(BOUCLE))`, label: "curseur qui revient → RuntimeError" },
  ],
  solution: String.raw`def tout_recuperer(fetch_page) -> list[dict]:
    items, ids_vus, curseurs_vus = [], set(), set()
    curseur = None
    while True:
        page = fetch_page(curseur)
        for it in page["items"]:
            if it["id"] not in ids_vus:
                ids_vus.add(it["id"])
                items.append(it)
        curseur = page.get("next")
        if curseur is None:
            return items
        if curseur in curseurs_vus:
            raise RuntimeError(f"curseur déjà vu : {curseur!r}")
        curseurs_vus.add(curseur)
`,
  indices: [
    "Boucle while True : on appelle fetch_page(curseur), on traite les items, puis curseur = page['next'].",
    "Une page vide ne veut pas dire « fini » : seul next = None arrête.",
    "Deux ensembles : les id déjà gardés, et les curseurs déjà demandés."
  ],
  explication: `<h4>Ce qu'un senior ajoute à l'oral</h4>
<ul><li><b>Pagination par curseur</b> plutôt que par offset quand on peut : l'offset décale si des lignes sont insérées pendant la lecture (doublons ou trous).</li>
<li>Garde-fous : curseur déjà vu, nombre maximal de pages, timeout, retry avec backoff sur 429/5xx (voir l'exo retry), respect du <code>Retry-After</code>.</li>
<li><b>Reprise</b> : sauvegarder le dernier curseur (ou un <i>high watermark</i> <code>updated_at</code>) pour repartir de là au prochain run au lieu de tout relire.</li>
<li>Écrire en flux (par lots, voir « Découper un flux en lots ») plutôt que tout garder en mémoire, puis un <code>MERGE</code> sur l'id en aval pour rester idempotent.</li></ul>`
});
