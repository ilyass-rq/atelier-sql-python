/* ==========================================================================
   PISTE « PYTHON : BOUCLES ET FONCTIONS » (v53, 20/11) : ce qu'ilyass a vu le
   20/11 sur son script fetch_meteo.py, au format qui lui donne les réflexes :
   règle courte + exemple chiffré, puis un exo qu'il écrit seul, difficulté
   croissante, tests automatiques, indices progressifs, solution seulement
   après tous les indices (solApres).
   Exos « variable » : fn = "_v" (lit une variable du code) ; exos « print » :
   fn = "_sortie" (lignes affichées, print enregistré par le setup).
   Ajouter un exo = un BF({...}) dans la liste, id stable.
   ========================================================================== */
(() => {
const VILLES = `villes = [
    {"nom": "Paris", "lat": 48.85, "lon": 2.34},
    {"nom": "Lyon", "lat": 45.76, "lon": 4.84},
    {"nom": "Marseille", "lat": 43.30, "lon": 5.37},
]
`;
const S_VAR = String.raw`def _v(nom):
    g = globals()
    if nom not in g:
        return "(pas de variable « " + nom + " » dans ton code)"
    return g[nom]
`;
const S_PRINT = String.raw`import builtins as _b
_lignes = []
def print(*args, sep=" ", end="\n", **kw):
    _lignes.append(sep.join(str(a) for a in args))
    _b.print(*args, sep=sep, end=end, **kw)
def _sortie():
    return _lignes
`;
const S_CON = String.raw`class _Con:
    def __init__(self):
        self.lignes = []
    def execute(self, sql, params=()):
        if not isinstance(params, (list, tuple)):
            raise TypeError("execute(sql, params) : params doit être UNE liste, par exemple [a, b, c]")
        n = sql.count("?")
        if n != len(params):
            raise ValueError(str(n) + " « ? » dans la requête mais " + str(len(params)) + " valeur(s) dans la liste")
        if "insert into villes" not in " ".join(sql.lower().split()):
            raise ValueError("la requête doit commencer par INSERT INTO villes")
        self.lignes.append(list(params))
        return self
con = _Con()
def _inseres():
    return con.lignes
`;
const BF = (o) => Object.assign({ piste: "boucles", niveau: "Débutant", compare: "exact", solApres: true }, o);
const V = (nom, label) => ({ call: `f("${nom}")`, label: label || `la variable ${nom}`, montre: "" });
const LISTE = [];

LISTE.push(BF({
  id: "bf-liste-ou-dict", titre: "Liste [ ] ou dict { } ?",
  notion: "list, dict",
  enonce: `<p><b>Règle.</b> <code>[ ]</code> = <b>liste</b> : des valeurs rangées <b>par position</b>. <code>{ }</code> = <b>dict</b> : des valeurs rangées <b>par étiquette</b> (<code>"clé": valeur</code>).</p>
<pre>notes = [12, 15, 9]                  # liste : 3 valeurs
eleve = {"nom": "Ana", "note": 15}   # dict : 2 étiquettes</pre>
<p><b>À toi.</b> Crée :</p>
<ul><li><code>paris</code> : un <b>dict</b> avec les étiquettes <code>"nom"</code> (<code>"Paris"</code>), <code>"lat"</code> (<code>48.85</code>), <code>"lon"</code> (<code>2.34</code>).</li>
<li><code>noms</code> : une <b>liste</b> avec <code>"Paris"</code>, <code>"Lyon"</code>, <code>"Marseille"</code>, dans cet ordre.</li></ul>`,
  starter: String.raw`paris = {}
noms = []

paris
`,
  fn: "_v", setup: S_VAR, aecrire: "les variables <code>paris</code> et <code>noms</code>",
  cases: [V("paris", "paris est un dict avec nom, lat, lon"), V("noms", "noms est une liste de 3 noms")],
  solution: String.raw`paris = {"nom": "Paris", "lat": 48.85, "lon": 2.34}
noms = ["Paris", "Lyon", "Marseille"]
`,
  indices: [
    "Dans un dict, chaque élément s'écrit \"étiquette\": valeur, et les éléments sont séparés par des virgules.",
    "Les textes ont des guillemets (\"Paris\"), les nombres non (48.85).",
    "Dans une liste, pas d'étiquette : juste les valeurs séparées par des virgules, entre crochets."
  ],
  explication: `<h4>À retenir</h4><ul><li><code>[ ]</code> : liste, on lit par position. <code>{ }</code> : dict, on lit par étiquette.</li>
<li>Une ville a plusieurs infos qui ont un <b>nom</b> (nom, lat, lon) : c'est un dict. Plusieurs villes <b>à la suite</b> : c'est une liste.</li></ul>`
}));

LISTE.push(BF({
  id: "bf-lire", titre: "Lire : par position ou par étiquette",
  notion: "liste[i], dict[\"clé\"]",
  enonce: `<p><b>Règle.</b> Liste → <b>position</b> entre crochets, en comptant <b>à partir de 0</b>. Dict → <b>étiquette entre guillemets</b> entre crochets. Dans les deux cas : crochets <code>[ ]</code>, jamais de parenthèses.</p>
<pre>notes = [12, 15, 9]
notes[0]        → 12
notes[1]        → 15
eleve = {"nom": "Ana", "note": 15}
eleve["note"]   → 15</pre>
<p><b>À toi.</b> <code>paris</code> et <code>noms</code> sont déjà chargés :</p>
<pre>paris = {"nom": "Paris", "lat": 48.85, "lon": 2.34}
noms = ["Paris", "Lyon", "Marseille"]</pre>
<p>Crée <code>lat_paris</code> (la latitude lue dans <code>paris</code>) et <code>deuxieme</code> (le 2e nom de <code>noms</code>). Lis-les, ne les recopie pas.</p>`,
  starter: String.raw`lat_paris = 0
deuxieme = ""

lat_paris
`,
  fn: "_v", aecrire: "les variables <code>lat_paris</code> et <code>deuxieme</code>",
  setup: S_VAR + `paris = {"nom": "Paris", "lat": 48.85, "lon": 2.34}\nnoms = ["Paris", "Lyon", "Marseille"]\n`,
  cases: [V("lat_paris", "lat_paris vaut la latitude de Paris"), V("deuxieme", "deuxieme vaut le 2e nom")],
  solution: String.raw`lat_paris = paris["lat"]
deuxieme = noms[1]
`,
  indices: [
    "paris est un dict : on lit avec l'étiquette entre guillemets, dans des crochets.",
    "noms est une liste : la position du 2e élément n'est pas 2, on compte à partir de 0.",
    "paris[0] donne une KeyError (pas d'étiquette 0 dans un dict) ; noms(1) donne « not callable » (parenthèses au lieu de crochets)."
  ],
  explication: `<h4>À retenir</h4><ul><li><code>paris["lat"]</code> : étiquette. <code>noms[1]</code> : position (0 = premier).</li>
<li><code>KeyError</code> = étiquette qui n'existe pas dans le dict. <code>IndexError</code> = position trop grande dans la liste.</li></ul>`
}));

LISTE.push(BF({
  id: "bf-villes", titre: "Une liste de dicts : villes",
  notion: "liste de dicts, virgules",
  enonce: `<p><b>Règle.</b> Une liste de dicts = des <code>{ }</code> rangés dans des <code>[ ]</code>, <b>séparés par une virgule</b>. Une ligne par dict, une virgule à la fin de chaque ligne : on n'en oublie aucune.</p>
<pre>eleves = [
    {"nom": "Ana", "note": 15},
    {"nom": "Bo", "note": 12},
]
eleves[1]["nom"]   → "Bo"</pre>
<p><b>À toi.</b> Complète <code>villes</code> avec Lyon (45.76, 4.84) et Marseille (43.30, 5.37), mêmes étiquettes que Paris.</p>`,
  starter: String.raw`villes = [
    {"nom": "Paris", "lat": 48.85, "lon": 2.34}
]

villes
`,
  fn: "_v", setup: S_VAR, aecrire: "la variable <code>villes</code>",
  cases: [V("villes", "villes = Paris, Lyon, Marseille")],
  solution: VILLES,
  indices: [
    "Il faut 3 dicts dans la liste, dans l'ordre Paris, Lyon, Marseille.",
    "Entre deux dicts il faut une virgule : la ligne de Paris doit finir par },",
    "« SyntaxError: invalid syntax. Perhaps you forgot a comma? » = virgule manquante entre deux éléments."
  ],
  explication: `<h4>À retenir</h4><ul><li><code>villes</code> est une liste : <code>villes[0]</code> est le dict de Paris, <code>villes[0]["lat"]</code> vaut 48.85.</li>
<li>La virgule après le dernier élément est permise : la mettre partout évite les oublis.</li></ul>`
}));

LISTE.push(BF({
  id: "bf-for", titre: "for v in villes : afficher chaque nom",
  notion: "for, print",
  enonce: `<p><b>Règle.</b> <code>for v in villes:</code> donne à <code>v</code> chaque élément, l'un après l'autre. Ici chaque <code>v</code> est un dict, donc on lit <code>v["nom"]</code>. Le nom <code>v</code> est libre (<code>ville</code>, <code>x</code>…). Ce qui se répète est décalé de 4 espaces sous le <code>for</code>.</p>
<pre>for e in [{"nom": "Ana"}, {"nom": "Bo"}]:
    print(e["nom"])
# affiche :
# Ana
# Bo</pre>
<p><b>À toi.</b> <code>villes</code> est déjà chargée (Paris, Lyon, Marseille). Affiche le nom de chaque ville, un par ligne.</p>`,
  starter: String.raw`villes
`,
  fn: "_sortie", setup: S_PRINT + VILLES, aecrire: "une boucle qui affiche les noms",
  attenduTxt: "La correction compare les lignes affichées par <code>print</code> à celles attendues.",
  cases: [{ call: "f()", label: "affiche Paris, Lyon, Marseille (3 lignes)", montre: "" }],
  solution: String.raw`for v in villes:
    print(v["nom"])
`,
  indices: [
    "La première ligne est for ... in villes: (avec les deux-points à la fin).",
    "La ligne du print est décalée de 4 espaces sous le for (bouton ⇥ Tab).",
    "print prend des parenthèses ; le nom se lit avec des crochets : v[\"nom\"]."
  ],
  explication: `<h4>À retenir</h4><ul><li>Au 1er tour <code>v</code> = le dict de Paris, au 2e celui de Lyon, au 3e celui de Marseille.</li>
<li><code>print(...)</code> : parenthèses (on appelle une fonction). <code>v["nom"]</code> : crochets (on lit dans un dict).</li></ul>`
}));

LISTE.push(BF({
  id: "bf-indentation", titre: "Indentation : dans la boucle ou après ?",
  notion: "indentation = bloc",
  enonce: `<p><b>Règle.</b> Décalé de 4 espaces sous le <code>for</code> = <b>dans</b> la boucle (répété à chaque tour). Revenu au bord gauche = <b>après</b> la boucle (une seule fois, à la fin).</p>
<pre>for n in [1, 2, 3]:
    print(n)       # 3 fois
print("fini")      # 1 fois
# 1
# 2
# 3
# fini</pre>
<p><b>À toi.</b> Ce code est mal décalé. Répare-le pour afficher le nom et la latitude de chaque ville, puis <code>Terminé</code> <b>une seule fois</b> :</p>
<pre>Paris 48.85
Lyon 45.76
Marseille 43.3
Terminé</pre>`,
  starter: String.raw`for ville in villes:
print(ville["nom"], ville["lat"])
    print("Terminé")
`,
  fn: "_sortie", setup: S_PRINT + VILLES, aecrire: "le code réparé",
  attenduTxt: "La correction compare les lignes affichées par <code>print</code> à celles attendues.",
  cases: [{ call: "f()", label: "3 villes puis Terminé une seule fois", montre: "" }],
  solution: String.raw`for ville in villes:
    print(ville["nom"], ville["lat"])
print("Terminé")
`,
  indices: [
    "« IndentationError: expected an indented block » : après les deux-points du for, la ligne suivante doit être décalée.",
    "Quelle ligne doit se répéter 3 fois ? Celle-là va dans la boucle, décalée de 4 espaces.",
    "Terminé ne doit sortir qu'une fois : sa ligne revient tout à gauche, au même niveau que le for."
  ],
  explication: `<h4>À retenir</h4><ul><li>En Python, le décalage <b>est</b> la syntaxe : c'est lui qui dit ce qui appartient à la boucle.</li>
<li>Si un message sort 3 fois au lieu d'une : il est décalé alors qu'il ne devrait pas l'être.</li></ul>`
}));

LISTE.push(BF({
  id: "bf-params-paris", titre: "Construire le dict params de Paris",
  notion: "dict construit à partir d'un autre",
  enonce: `<p><b>Règle.</b> Les valeurs d'un nouveau dict peuvent venir d'un autre dict : à droite des deux-points, on <b>lit</b> la valeur au lieu de l'écrire en dur.</p>
<pre>eleve = {"nom": "Ana", "note": 15}
bulletin = {"eleve": eleve["nom"], "note_sur_20": eleve["note"]}
# → {"eleve": "Ana", "note_sur_20": 15}</pre>
<p><b>À toi.</b> <code>paris = {"nom": "Paris", "lat": 48.85, "lon": 2.34}</code> est chargé. Crée <code>params</code>, le dict qu'on enverrait à Open-Meteo :</p>
<pre>{"latitude": 48.85, "longitude": 2.34, "daily": "temperature_2m_max"}</pre>
<p>48.85 et 2.34 doivent être <b>lus</b> dans <code>paris</code>.</p>`,
  starter: String.raw`params = {}

params
`,
  fn: "_v", aecrire: "la variable <code>params</code>",
  setup: S_VAR + `paris = {"nom": "Paris", "lat": 48.85, "lon": 2.34}\n`,
  cases: [V("params", "params a latitude, longitude, daily")],
  solution: String.raw`params = {
    "latitude": paris["lat"],
    "longitude": paris["lon"],
    "daily": "temperature_2m_max",
}
`,
  indices: [
    "3 étiquettes : \"latitude\", \"longitude\", \"daily\". Attention : ce ne sont pas les mêmes noms que dans paris (lat, lon).",
    "Pour la valeur de \"latitude\", lis la latitude dans paris avec des crochets.",
    "\"daily\" a une valeur en dur : le texte \"temperature_2m_max\", entre guillemets."
  ],
  explication: `<h4>À retenir</h4><ul><li>Les étiquettes de <code>params</code> sont celles que l'API attend ; les valeurs viennent de tes données.</li>
<li>C'est exactement ce que <code>requests.get(url, params=params)</code> transforme en <code>?latitude=48.85&amp;longitude=2.34&amp;daily=...</code>.</li></ul>`
}));

LISTE.push(BF({
  id: "bf-params-boucle", titre: "Un params par ville, dans une boucle", niveau: "Facile",
  notion: "liste vide + append dans un for",
  enonce: `<p><b>Règle.</b> Pour remplir une liste avec une boucle : liste vide <b>avant</b> le <code>for</code>, <code>.append(...)</code> <b>dans</b> le <code>for</code>.</p>
<pre>doubles = []
for n in [1, 2, 3]:
    doubles.append(n * 2)
doubles   → [2, 4, 6]</pre>
<p><b>À toi.</b> <code>villes</code> est chargée. Remplis <code>tous</code> avec un dict params par ville (même forme que l'exo précédent, lu dans <code>v</code>) :</p>
<pre>[{"latitude": 48.85, "longitude": 2.34, "daily": "temperature_2m_max"},
 {"latitude": 45.76, "longitude": 4.84, "daily": "temperature_2m_max"},
 {"latitude": 43.3, "longitude": 5.37, "daily": "temperature_2m_max"}]</pre>`,
  starter: String.raw`tous = []

tous
`,
  fn: "_v", setup: S_VAR + VILLES, aecrire: "la variable <code>tous</code>",
  cases: [V("tous", "tous = 3 dicts params, dans l'ordre des villes")],
  solution: String.raw`tous = []
for v in villes:
    params = {"latitude": v["lat"], "longitude": v["lon"], "daily": "temperature_2m_max"}
    tous.append(params)
`,
  indices: [
    "Garde tous = [] au-dessus, puis écris for v in villes: en dessous.",
    "Dans la boucle (décalé) : construis params en lisant v[\"lat\"] et v[\"lon\"].",
    "Toujours dans la boucle : tous.append(params). Si tu n'as qu'un seul dict à la fin, ton append est hors de la boucle."
  ],
  explication: `<h4>À retenir</h4><ul><li><code>tous = []</code> dans la boucle la viderait à chaque tour : elle va <b>avant</b>.</li>
<li><code>append</code> décalé = un ajout par tour. Pas décalé = un seul ajout, avec la dernière ville.</li></ul>`
}));

LISTE.push(BF({
  id: "bf-sql-params", titre: "Paramètres SQL ? : une seule liste", niveau: "Facile",
  notion: "execute(sql, [a, b, c])",
  enonce: `<p><b>Règle.</b> <code>con.execute(sql, params)</code> prend <b>2 choses</b> : la requête, puis <b>UNE liste</b> avec une valeur par <code>?</code>, dans l'ordre. Jamais les valeurs à la suite.</p>
<pre>con.execute("INSERT INTO notes VALUES (?, ?)", ["Ana", 15])      # juste
con.execute("INSERT INTO notes VALUES (?, ?)", "Ana", 15)        # TypeError</pre>
<p><b>À toi.</b> <code>villes</code> et <code>con</code> (une connexion d'essai, qui vérifie comme sqlite3 ou DuckDB) sont chargés. Ce code plante : répare-le pour insérer les 3 villes (nom, lat, lon).</p>`,
  starter: String.raw`for v in villes:
    con.execute("INSERT INTO villes VALUES (?, ?, ?)", v["nom"], v["lat"], v["lon"])
`,
  fn: "_inseres", setup: S_CON + VILLES, aecrire: "la boucle d'insertion réparée",
  attenduTxt: "La correction regarde les lignes reçues par <code>con.execute</code> : <code>[nom, lat, lon]</code> pour chaque ville, dans l'ordre.",
  cases: [{ call: "f()", label: "3 lignes insérées : [nom, lat, lon]", montre: "" }],
  solution: String.raw`for v in villes:
    con.execute("INSERT INTO villes VALUES (?, ?, ?)", [v["nom"], v["lat"], v["lon"]])
`,
  indices: [
    "« execute() takes from 2 to 3 positional arguments but 5 were given » : tu donnes 5 choses au lieu de 2 (avec self).",
    "Les 3 valeurs doivent être regroupées en une seule chose.",
    "Une seule chose qui contient plusieurs valeurs dans l'ordre : une liste, avec des crochets autour."
  ],
  explication: `<h4>À retenir</h4><ul><li>3 <code>?</code> → une liste de 3 valeurs. Même règle avec sqlite3, DuckDB et le connecteur Snowflake (<code>%s</code> au lieu de <code>?</code>).</li>
<li>Les <code>?</code> protègent des injections SQL : ne jamais coller les valeurs dans la chaîne avec une f-string.</li></ul>`
}));

LISTE.push(BF({
  id: "bf-def-double", titre: "Ma première fonction : double(x)",
  notion: "def, return",
  enonce: `<p><b>Règle.</b> <code>def nom(param):</code> crée une fonction. Le corps est décalé de 4 espaces. <code>return</code> <b>renvoie</b> le résultat à celui qui appelle.</p>
<pre>def triple(x):
    return x * 3

triple(4)    → 12
triple(10)   → 30</pre>
<p><b>À toi.</b> Écris <code>double(x)</code> qui renvoie <code>x</code> multiplié par 2.</p>`,
  starter: String.raw`def double(x):
    pass


double(4)
`,
  fn: "double",
  cases: [{ call: "f(4)", label: "double(4) → 8" }, { call: "f(0)", label: "double(0) → 0" }, { call: "f(2.5)", label: "un nombre à virgule", hidden: true }],
  solution: String.raw`def double(x):
    return x * 2
`,
  indices: [
    "Remplace pass par une ligne qui commence par return.",
    "Après return, écris le calcul avec x (le paramètre), pas un nombre en dur.",
    "Le signe de la multiplication est *."
  ],
  explication: `<h4>À retenir</h4><ul><li><code>x</code> prend la valeur donnée à l'appel : dans <code>double(4)</code>, <code>x</code> vaut 4.</li>
<li>Sans <code>return</code>, la fonction renvoie <code>None</code>.</li></ul>`
}));

LISTE.push(BF({
  id: "bf-def-saluer", titre: "return, pas print : saluer(nom)",
  notion: "return vs print",
  enonce: `<p><b>Règle.</b> <code>print</code> <b>affiche</b> à l'écran, puis la valeur est perdue. <code>return</code> <b>renvoie</b> la valeur : on peut la garder dans une variable et s'en resservir.</p>
<pre>def avec_print(x):
    print(x * 3)
def avec_return(x):
    return x * 3

a = avec_print(4)    # affiche 12, mais a vaut None
b = avec_return(4)   # n'affiche rien, b vaut 12</pre>
<p><b>À toi.</b> Cette fonction affiche au lieu de renvoyer. Répare-la : <code>saluer("Paris")</code> doit <b>renvoyer</b> <code>"Bonjour Paris"</code>.</p>`,
  starter: String.raw`def saluer(nom):
    print("Bonjour " + nom)


saluer("Paris")
`,
  fn: "saluer",
  cases: [{ call: `f("Paris")`, label: `saluer("Paris") → "Bonjour Paris"` }, { call: `f("Lyon")`, label: `saluer("Lyon") → "Bonjour Lyon"` }, { call: `f("Marseille")`, label: "une autre ville", hidden: true }],
  solution: String.raw`def saluer(nom):
    return "Bonjour " + nom
`,
  indices: [
    "Les tests disent « None » : ta fonction ne renvoie rien, elle ne fait qu'afficher.",
    "Remplace print(...) par return, en gardant le texte construit.",
    "Il y a un espace après Bonjour, dans les guillemets."
  ],
  explication: `<h4>À retenir</h4><ul><li>Les tests (et ton pipeline) utilisent ce qui est <b>renvoyé</b>. <code>print</code> sert à regarder, <code>return</code> sert à transmettre.</li>
<li>Version f-string : <code>return f"Bonjour {nom}"</code>.</li></ul>`
}));

LISTE.push(BF({
  id: "bf-def-params", titre: "recuperer_params(fiche) renvoie le dict", niveau: "Facile",
  notion: "fonction qui reçoit un dict et renvoie un dict",
  enonce: `<p><b>Règle.</b> Le paramètre est une <b>boîte</b> : on travaille avec son nom (<code>fiche</code>), jamais avec une variable de dehors (<code>paris</code>, <code>v</code>). La même fonction marche alors pour toutes les villes.</p>
<pre>def note_de(eleve):
    return eleve["note"]

note_de({"nom": "Ana", "note": 15})   → 15
note_de({"nom": "Bo", "note": 12})    → 12</pre>
<p><b>À toi.</b> Écris <code>recuperer_params(fiche)</code> qui renvoie le dict params de la ville reçue :</p>
<pre>recuperer_params({"nom": "Lyon", "lat": 45.76, "lon": 4.84})
→ {"latitude": 45.76, "longitude": 4.84, "daily": "temperature_2m_max"}</pre>
<p><code>villes</code> est chargée pour tes essais.</p>`,
  starter: String.raw`def recuperer_params(fiche):
    pass


recuperer_params(villes[0])
`,
  fn: "recuperer_params", setup: VILLES,
  cases: [
    { call: `f({"nom": "Paris", "lat": 48.85, "lon": 2.34})`, label: "Paris" },
    { call: `f({"nom": "Lyon", "lat": 45.76, "lon": 4.84})`, label: "Lyon" },
    { call: `f({"nom": "Marseille", "lat": 43.30, "lon": 5.37})`, label: "Marseille", hidden: true },
  ],
  solution: String.raw`def recuperer_params(fiche):
    params = {
        "latitude": fiche["lat"],
        "longitude": fiche["lon"],
        "daily": "temperature_2m_max",
    }
    return params
`,
  indices: [
    "Dans la fonction, construis le même dict que dans l'exo « params de Paris », mais en lisant dans fiche.",
    "fiche[\"lat\"] et fiche[\"lon\"] : pas v, pas paris (ils n'existent pas, ou ne sont pas la bonne ville).",
    "La dernière ligne de la fonction est return suivi du dict."
  ],
  explication: `<h4>À retenir</h4><ul><li>Dans <code>recuperer_params(villes[1])</code>, <code>fiche</code> devient le dict de Lyon le temps de l'appel.</li>
<li>Une fonction qui lit seulement ses paramètres se teste seule, sans réseau : c'est pour ça qu'on la sort du script.</li></ul>`
}));

LISTE.push(BF({
  id: "bf-def-tous", titre: "Une fonction qui en appelle une autre", niveau: "Facile",
  notion: "boucle + appel de fonction + return d'une liste",
  enonce: `<p><b>Règle.</b> Une fonction peut appeler une autre fonction, et une boucle dans une fonction marche comme ailleurs. Le <code>return</code> va <b>après</b> la boucle (au niveau du <code>for</code>), sinon la fonction s'arrête au 1er tour.</p>
<pre>def doubles(nombres):
    res = []
    for n in nombres:
        res.append(double(n))
    return res

doubles([1, 2, 3])   → [2, 4, 6]</pre>
<p><b>À toi.</b> Réécris <code>recuperer_params(fiche)</code> (exo précédent), puis écris <code>tous_les_params(liste)</code> qui renvoie la liste des params de chaque ville, en <b>appelant</b> <code>recuperer_params</code>.</p>`,
  starter: String.raw`def recuperer_params(fiche):
    pass


def tous_les_params(liste):
    pass


tous_les_params(villes)
`,
  fn: "tous_les_params", setup: VILLES,
  cases: [
    { call: "f(villes)", label: "les 3 villes" },
    { call: "f([])", label: "liste vide → []" },
    { call: `f([{"nom": "Nice", "lat": 43.70, "lon": 7.27}])`, label: "une seule ville", hidden: true },
  ],
  solution: String.raw`def recuperer_params(fiche):
    return {"latitude": fiche["lat"], "longitude": fiche["lon"], "daily": "temperature_2m_max"}


def tous_les_params(liste):
    res = []
    for fiche in liste:
        res.append(recuperer_params(fiche))
    return res
`,
  indices: [
    "Même structure que doubles dans l'exemple : liste vide, for, append, return.",
    "La boucle parcourt liste (le paramètre), pas villes : un test envoie d'autres villes.",
    "Si tu n'as qu'un dict dans le résultat, ton return est décalé dans la boucle : remonte-le au niveau du for."
  ],
  explication: `<h4>À retenir</h4><ul><li>Chaque fonction fait une seule chose : <code>recuperer_params</code> pour une ville, <code>tous_les_params</code> pour toute la liste.</li>
<li>Version courte (plus tard) : <code>return [recuperer_params(f) for f in liste]</code>.</li></ul>`
}));

LISTE.push(BF({
  id: "bf-def-plus-chaud", titre: "Lire une réponse Open-Meteo : le jour le plus chaud", niveau: "Facile",
  notion: "dict imbriqué, max, index",
  enonce: `<p><b>Règle.</b> Une réponse d'API est un dict dans un dict : on enchaîne les crochets. Pour trouver la <b>position</b> du maximum : <code>liste.index(max(liste))</code>, puis on lit la même position dans l'autre liste.</p>
<pre>notes = [12, 18, 9]
max(notes)                 → 18
notes.index(max(notes))    → 1
noms = ["Ana", "Bo", "Cy"]
noms[1]                    → "Bo"</pre>
<p><b>À toi.</b> <code>reponse</code> (faux appel, pas de réseau) est chargée :</p>
<pre>reponse = {"latitude": 48.85, "longitude": 2.34, "daily": {
    "time": ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19"],
    "temperature_2m_max": [11.2, 13.8, 9.5, 12.1]}}</pre>
<p>Écris <code>jour_le_plus_chaud(data)</code> qui renvoie la date où <code>temperature_2m_max</code> est la plus haute (ici <code>"2026-11-17"</code>). À égalité, le premier jour.</p>`,
  starter: String.raw`def jour_le_plus_chaud(data):
    pass


reponse["daily"]
`,
  fn: "jour_le_plus_chaud",
  setup: `reponse = {"latitude": 48.85, "longitude": 2.34, "daily": {\n    "time": ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19"],\n    "temperature_2m_max": [11.2, 13.8, 9.5, 12.1]}}\n`,
  cases: [
    { call: "f(reponse)", label: "Paris → 2026-11-17" },
    { call: `f({"daily": {"time": ["2026-11-20", "2026-11-21", "2026-11-22"], "temperature_2m_max": [17.0, 15.5, 16.9]}})`, label: "Marseille : le 1er jour" },
    { call: `f({"daily": {"time": ["2026-11-20", "2026-11-21", "2026-11-22"], "temperature_2m_max": [8.0, 10.4, 10.4]}})`, label: "égalité : le premier des deux", hidden: true },
  ],
  solution: String.raw`def jour_le_plus_chaud(data):
    temps = data["daily"]["temperature_2m_max"]
    jours = data["daily"]["time"]
    i = temps.index(max(temps))
    return jours[i]
`,
  indices: [
    "Commence par ranger les deux listes dans des variables : data[\"daily\"][\"temperature_2m_max\"] et data[\"daily\"][\"time\"].",
    "max(temps) donne 13.8, pas sa position. temps.index(...) donne la position d'une valeur.",
    "Avec la position i, lis la date à la même position dans la liste des jours."
  ],
  explication: `<h4>À retenir</h4><ul><li><code>data["daily"]["time"]</code> : on ouvre <code>daily</code>, puis <code>time</code> dedans.</li>
<li><code>.index()</code> renvoie la <b>première</b> position : l'égalité est réglée toute seule.</li>
<li>Autre façon : <code>for jour, t in zip(jours, temps):</code> (tu l'as déjà vu dans ton script).</li></ul>`
}));

PYEXOS.push(...LISTE);
})();
