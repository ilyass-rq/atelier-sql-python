/* ==========================================================================
   PISTE « PYTHON : BASES » (débutant) : listes, dicts, boucles, fonctions,
   JSON, CSV. Explications ligne par ligne. Ajouter un exo = un bloc à la fin.
   ========================================================================== */
const B = (o) => Object.assign({ piste: "bases", niveau: "Débutant", compare: "exact" }, o);

PYEXOS.push(B({
  id: "b-fstring", titre: "Variables, fonctions et f-strings",
  notion: "def, return, f-string",
  enonce: `<p>Bienvenue ! Chaque exo vous demande d'écrire une <b>fonction</b> : un bloc de code qui reçoit des valeurs (les <i>paramètres</i>) et <b>renvoie</b> un résultat avec <code>return</code>.</p>
<p>Écrivez <code>presenter(nom, age)</code> qui renvoie la phrase <code>"Je m'appelle Ana et j'ai 30 ans."</code> (avec les valeurs reçues).</p>
<pre>presenter("Ana", 30)  →  "Je m'appelle Ana et j'ai 30 ans."</pre>
<p>Astuce : une <b>f-string</b> insère des variables dans un texte : <code>f"Bonjour {nom}"</code>.</p>`,
  starter: String.raw`def presenter(nom, age):
    # remplacez pass par : return f"..."
    pass


# Appuyez sur Exécuter : la dernière ligne s'affiche
presenter("Ana", 30)
`,
  fn: "presenter",
  cases: [
    { call: `f("Ana", 30)`, label: "Ana, 30 ans" },
    { call: `f("Karim", 41)`, label: "Karim, 41 ans" },
    { call: `f("Léa", 1)`, label: "un autre âge", hidden: true },
  ],
  solution: String.raw`def presenter(nom, age):
    return f"Je m'appelle {nom} et j'ai {age} ans."
`,
  indices: [
    "La fonction doit se terminer par return suivi du texte à renvoyer.",
    "Un f devant les guillemets permet d'écrire {nom} et {age} dans le texte.",
    "Le texte contient une apostrophe : entourez-le de guillemets doubles \"...\"."
  ],
  explication: `<h4>Ligne par ligne</h4>
<ol><li><code>def presenter(nom, age):</code> : on <b>définit</b> une fonction nommée <code>presenter</code> avec deux paramètres. Les deux-points et le décalage de 4 espaces en dessous marquent le contenu de la fonction.</li>
<li><code>return f"Je m'appelle {nom} et j'ai {age} ans."</code> : on <b>renvoie</b> le texte. Le <code>f</code> transforme <code>{nom}</code> en la valeur de la variable.</li></ol>
<h4>À retenir</h4><ul><li><code>print()</code> <b>affiche</b>, <code>return</code> <b>renvoie</b> une valeur au code qui a appelé la fonction. Les tests regardent ce qui est renvoyé.</li>
<li>L'indentation (4 espaces) fait partie de la syntaxe Python. Le bouton <b>⇥ Tab</b> de la barre sous l'éditeur en ajoute 4.</li></ul>`
}));

PYEXOS.push(B({
  id: "b-listes", titre: "Listes : minimum, maximum, moyenne",
  notion: "list, len, min, max, sum, round",
  enonce: `<p>Une <b>liste</b> contient plusieurs valeurs : <code>notes = [12, 15, 9]</code>.</p>
<p>Écrivez <code>stats(valeurs)</code> qui renvoie un <b>tuple</b> <code>(minimum, maximum, moyenne)</code>, la moyenne arrondie à 1 décimale. Si la liste est vide, renvoyez <code>None</code>.</p>
<pre>stats([12, 15, 9])  →  (9, 15, 12.0)
stats([])           →  None</pre>`,
  starter: String.raw`def stats(valeurs):
    pass


stats([12, 15, 9])
`,
  fn: "stats",
  cases: [
    { call: `f([12, 15, 9])`, label: "trois notes" },
    { call: `f([])`, label: "liste vide → None" },
    { call: `f([7])`, label: "une seule valeur" },
    { call: `f([10, 11, 11])`, label: "moyenne 10.666… arrondie à 10.7", hidden: true },
  ],
  solution: String.raw`def stats(valeurs):
    if not valeurs:
        return None
    moyenne = sum(valeurs) / len(valeurs)
    return (min(valeurs), max(valeurs), round(moyenne, 1))
`,
  indices: [
    "Commencez par traiter la liste vide : if not valeurs: return None.",
    "Python a déjà min(), max(), sum() et len().",
    "round(x, 1) arrondit à une décimale. Un tuple s'écrit avec des parenthèses : (a, b, c)."
  ],
  explication: `<h4>Ligne par ligne</h4>
<ol><li><code>if not valeurs:</code> : une liste vide est « fausse » en Python, donc <code>not []</code> vaut <code>True</code>.</li>
<li><code>return None</code> : on sort tout de suite. Sans ce test, <code>sum([]) / len([])</code> ferait une division par zéro.</li>
<li><code>moyenne = sum(valeurs) / len(valeurs)</code> : somme divisée par le nombre d'éléments. <code>/</code> donne toujours un nombre à virgule (<code>float</code>).</li>
<li><code>return (min(...), max(...), round(moyenne, 1))</code> : on renvoie trois valeurs groupées dans un tuple.</li></ol>`
}));

PYEXOS.push(B({
  id: "b-conditions", titre: "Boucle et conditions : classer des montants",
  notion: "for, if / elif / else, dict",
  enonce: `<p>Écrivez <code>classer(montants)</code> qui compte combien de montants sont <code>"petit"</code> (moins de 50), <code>"moyen"</code> (de 50 à moins de 200) ou <code>"gros"</code> (200 et plus). Renvoyez un dict avec toujours les trois clés.</p>
<pre>classer([10, 50, 199.99, 200, 3])  →  {"petit": 2, "moyen": 2, "gros": 1}</pre>`,
  starter: String.raw`def classer(montants):
    compte = {"petit": 0, "moyen": 0, "gros": 0}
    for m in montants:
        pass   # à vous : ajoutez 1 dans la bonne case
    return compte


classer([10, 50, 199.99, 200, 3])
`,
  fn: "classer",
  cases: [
    { call: `f([10, 50, 199.99, 200, 3])`, label: "exemple" },
    { call: `f([])`, label: "aucun montant" },
    { call: `f([49.99, 50, 200, 1000])`, label: "valeurs aux limites" },
  ],
  solution: String.raw`def classer(montants):
    compte = {"petit": 0, "moyen": 0, "gros": 0}
    for m in montants:
        if m < 50:
            compte["petit"] += 1
        elif m < 200:
            compte["moyen"] += 1
        else:
            compte["gros"] += 1
    return compte
`,
  indices: [
    "for m in montants: répète le bloc pour chaque montant, m prend chaque valeur à tour de rôle.",
    "if m < 50: … elif m < 200: … else: … (elif = « sinon si »).",
    "compte[\"petit\"] += 1 ajoute 1 à la valeur de la clé \"petit\"."
  ],
  explication: `<h4>Ligne par ligne</h4>
<ol><li><code>compte = {...}</code> : un <b>dictionnaire</b> associe une clé à une valeur. On part de 0 partout pour avoir toujours les trois clés.</li>
<li><code>for m in montants:</code> : boucle sur la liste.</li>
<li><code>if m &lt; 50:</code> / <code>elif m &lt; 200:</code> / <code>else:</code> : Python teste dans l'ordre et s'arrête au premier test vrai. Arrivé au <code>elif</code>, on sait déjà que <code>m &gt;= 50</code>.</li>
<li><code>compte["petit"] += 1</code> : raccourci de <code>compte["petit"] = compte["petit"] + 1</code>.</li></ol>`
}));

PYEXOS.push(B({
  id: "b-compter", titre: "Dictionnaire : compter des statuts",
  notion: "dict, get, Counter",
  enonce: `<p>Écrivez <code>compter(statuts)</code> qui renvoie un dict <code>{statut: nombre d'apparitions}</code>. Seuls les statuts présents apparaissent.</p>
<pre>compter(["paye", "annule", "paye"])  →  {"paye": 2, "annule": 1}</pre>`,
  starter: String.raw`def compter(statuts):
    resultat = {}
    # pour chaque statut : s'il est déjà dans resultat, +1, sinon on le crée à 1
    return resultat


compter(["paye", "annule", "paye"])
`,
  fn: "compter",
  cases: [
    { call: `f(["paye", "annule", "paye"])`, label: "exemple" },
    { call: `f([])`, label: "liste vide → {}" },
    { call: `f(["a"] * 5 + ["b"])`, label: "beaucoup de répétitions" },
  ],
  solution: String.raw`def compter(statuts):
    resultat = {}
    for s in statuts:
        resultat[s] = resultat.get(s, 0) + 1
    return resultat
`,
  indices: [
    "Bouclez sur la liste avec for s in statuts:.",
    "resultat.get(s, 0) renvoie la valeur de la clé s, ou 0 si elle n'existe pas encore.",
    "resultat[s] = resultat.get(s, 0) + 1."
  ],
  explication: `<h4>Ligne par ligne</h4>
<ol><li><code>resultat = {}</code> : dict vide.</li>
<li><code>for s in statuts:</code> : chaque statut à tour de rôle.</li>
<li><code>resultat[s] = resultat.get(s, 0) + 1</code> : <code>get</code> évite l'erreur <code>KeyError</code> quand la clé n'existe pas encore.</li></ol>
<h4>Version pro</h4><p><code>from collections import Counter</code> puis <code>dict(Counter(statuts))</code> fait la même chose. Bon à connaître, mais savoir l'écrire à la main est attendu.</p>`
}));

PYEXOS.push(B({
  id: "b-filtrer", titre: "Liste de dicts : filtrer et extraire",
  notion: "liste de dicts, compréhension de liste, sorted",
  enonce: `<p>Les données d'une API arrivent souvent en <b>liste de dicts</b> (une ligne = un dict) :</p>
<pre>clients = [{"nom": "Ana", "ville": "Lyon"}, {"nom": "Bo", "ville": "Paris"}, ...]</pre>
<p>Écrivez <code>noms_par_ville(clients, ville)</code> qui renvoie la liste des <b>noms</b> des clients de cette ville, triée par ordre alphabétique.</p>`,
  starter: String.raw`def noms_par_ville(clients, ville):
    pass


CLIENTS = [{"nom": "Ana", "ville": "Lyon"}, {"nom": "Bo", "ville": "Paris"}, {"nom": "Al", "ville": "Lyon"}]
noms_par_ville(CLIENTS, "Lyon")
`,
  fn: "noms_par_ville",
  setup: String.raw`CLIENTS = [{"nom": "Ana", "ville": "Lyon"}, {"nom": "Bo", "ville": "Paris"}, {"nom": "Al", "ville": "Lyon"},
           {"nom": "Zoé", "ville": "Nice"}, {"nom": "Cy", "ville": "Lyon"}]`,
  cases: [
    { call: `f(CLIENTS, "Lyon")`, label: "Lyon" },
    { call: `f(CLIENTS, "Paris")`, label: "Paris" },
    { call: `f(CLIENTS, "Brest")`, label: "aucun client → []" },
  ],
  solution: String.raw`def noms_par_ville(clients, ville):
    return sorted(c["nom"] for c in clients if c["ville"] == ville)
`,
  indices: [
    "Version boucle : noms = [], puis for c in clients: if c[\"ville\"] == ville: noms.append(c[\"nom\"]).",
    "sorted(liste) renvoie une nouvelle liste triée.",
    "Version courte : sorted(c[\"nom\"] for c in clients if c[\"ville\"] == ville)."
  ],
  explication: `<h4>La compréhension de liste</h4>
<p><code>[c["nom"] for c in clients if c["ville"] == ville]</code> se lit : « le nom de <i>c</i>, pour chaque <i>c</i> de clients, si sa ville est la bonne ». C'est l'équivalent compact de :</p>
<pre>noms = []
for c in clients:
    if c["ville"] == ville:
        noms.append(c["nom"])</pre>
<p>En SQL ce serait <code>SELECT nom FROM clients WHERE ville = 'Lyon' ORDER BY nom</code> : même logique filtre → sélection → tri.</p>`
}));

PYEXOS.push(B({
  id: "b-json-imbrique", titre: "Lire un JSON imbriqué sans planter",
  notion: "dict imbriqué, get, None",
  enonce: `<p>Une commande reçue d'une API :</p>
<pre>{"id": 1, "client": {"nom": "Ana", "adresse": {"ville": "Lyon", "cp": "69001"}}}</pre>
<p>Écrivez <code>ville_client(commande)</code> qui renvoie la ville, ou <code>None</code> si une des clés manque (<code>client</code>, <code>adresse</code> ou <code>ville</code>) ou vaut <code>None</code>. La fonction ne doit <b>jamais</b> planter.</p>`,
  starter: String.raw`def ville_client(commande):
    pass


ville_client({"id": 1, "client": {"nom": "Ana", "adresse": {"ville": "Lyon"}}})
`,
  fn: "ville_client",
  cases: [
    { call: `f({"id": 1, "client": {"nom": "Ana", "adresse": {"ville": "Lyon", "cp": "69001"}}})`, label: "complète" },
    { call: `f({"id": 2, "client": {"nom": "Bo"}})`, label: "pas d'adresse" },
    { call: `f({"id": 3})`, label: "pas de client" },
    { call: `f({"id": 4, "client": None})`, label: "client à None" },
    { call: `f({"id": 5, "client": {"adresse": {"cp": "75001"}}})`, label: "pas de ville", hidden: true },
  ],
  solution: String.raw`def ville_client(commande):
    client = commande.get("client") or {}
    adresse = client.get("adresse") or {}
    return adresse.get("ville")
`,
  indices: [
    "commande[\"client\"] plante (KeyError) si la clé manque ; commande.get(\"client\") renvoie None.",
    "On ne peut pas faire None.get(...) : remplacez None par un dict vide avec « or {} ».",
    "client = commande.get(\"client\") or {} ; adresse = client.get(\"adresse\") or {} ; return adresse.get(\"ville\")."
  ],
  explication: `<h4>Ligne par ligne</h4>
<ol><li><code>client = commande.get("client") or {}</code> : si la clé manque ou vaut <code>None</code>, <code>or {}</code> donne un dict vide. On peut donc continuer sans planter.</li>
<li><code>adresse = client.get("adresse") or {}</code> : même idée un niveau plus bas.</li>
<li><code>return adresse.get("ville")</code> : <code>get</code> sans valeur par défaut renvoie <code>None</code> si la clé manque.</li></ol>
<p>C'est LE réflexe pour le JSON d'API : les champs optionnels manquent souvent. <code>d["cle"]</code> quand le champ est obligatoire (on veut que ça casse s'il manque), <code>d.get("cle")</code> quand il est optionnel.</p>`
}));

PYEXOS.push(B({
  id: "b-transformer", titre: "Transformer une liste de dicts",
  notion: "boucle, nouveau dict, round",
  enonce: `<p>Écrivez <code>ajouter_ttc(lignes, tva=0.2)</code> : pour chaque ligne <code>{"produit": ..., "ht": ...}</code>, renvoyez un <b>nouveau</b> dict <code>{"produit": ..., "ht": ..., "ttc": ...}</code> avec <code>ttc = ht × (1 + tva)</code> arrondi à 2 décimales. Ne modifiez pas les dicts reçus.</p>
<pre>ajouter_ttc([{"produit": "stylo", "ht": 1.5}])  →  [{"produit": "stylo", "ht": 1.5, "ttc": 1.8}]</pre>`,
  starter: String.raw`def ajouter_ttc(lignes, tva=0.2):
    resultat = []
    for ligne in lignes:
        pass
    return resultat


ajouter_ttc([{"produit": "stylo", "ht": 1.5}])
`,
  fn: "ajouter_ttc",
  setup: String.raw`def sans_modif(f):
    entree = [{"produit": "a", "ht": 10.0}]
    f(entree)
    return entree`,
  cases: [
    { call: `f([{"produit": "stylo", "ht": 1.5}])`, label: "exemple" },
    { call: `f([{"produit": "livre", "ht": 20}, {"produit": "pain", "ht": 1.1}], tva=0.055)`, label: "TVA réduite 5,5 %" },
    { call: `f([])`, label: "liste vide" },
    { call: `sans_modif(f)`, label: "la liste reçue n'est pas modifiée" },
  ],
  solution: String.raw`def ajouter_ttc(lignes, tva=0.2):
    resultat = []
    for ligne in lignes:
        nouvelle = dict(ligne)                       # copie
        nouvelle["ttc"] = round(ligne["ht"] * (1 + tva), 2)
        resultat.append(nouvelle)
    return resultat
`,
  indices: [
    "dict(ligne) crée une copie : modifier la copie ne touche pas l'original.",
    "nouvelle[\"ttc\"] = round(ligne[\"ht\"] * (1 + tva), 2).",
    "resultat.append(nouvelle) ajoute à la fin de la liste."
  ],
  explication: `<h4>Ligne par ligne</h4>
<ol><li><code>tva=0.2</code> dans la signature : <b>valeur par défaut</b>, utilisée si on ne passe pas ce paramètre.</li>
<li><code>nouvelle = dict(ligne)</code> : copie. Écrire <code>nouvelle = ligne</code> ne copierait rien : les deux noms pointeraient vers le même dict.</li>
<li><code>round(..., 2)</code> : arrondi à 2 décimales.</li></ol>
<p>Version courte : <code>[{**l, "ttc": round(l["ht"] * (1 + tva), 2)} for l in lignes]</code> (<code>**l</code> recopie toutes les clés).</p>`
}));

PYEXOS.push(B({
  id: "b-erreurs", titre: "Nettoyer un montant et gérer les erreurs",
  notion: "str : strip, replace ; float ; try / except ; raise",
  enonce: `<p>Les fichiers français écrivent les montants <code>"12,50 €"</code> ou <code>" 1 200,00"</code>. Écrivez <code>convertir(texte)</code> qui renvoie le nombre (<code>float</code>) :</p>
<ul><li>enlevez les espaces et le symbole <code>€</code> ;</li><li>remplacez la virgule par un point ;</li><li>si le texte n'est pas un nombre (<code>"abc"</code>, <code>""</code>), levez <code>ValueError</code> avec un message clair.</li></ul>
<pre>convertir(" 1 200,50 € ")  →  1200.5</pre>`,
  starter: String.raw`def convertir(texte):
    pass


convertir(" 1 200,50 € ")
`,
  fn: "convertir",
  cases: [
    { call: `f(" 1 200,50 € ")`, label: "exemple" },
    { call: `f("12,5")`, label: "virgule" },
    { call: `f("7")`, label: "entier" },
    { call: `f("abc")`, label: "texte → ValueError" },
    { call: `f("")`, label: "vide → ValueError", hidden: true },
  ],
  solution: String.raw`def convertir(texte):
    propre = texte.replace("€", "").replace(" ", "").replace(",", ".")
    try:
        return float(propre)
    except ValueError:
        raise ValueError(f"montant illisible : {texte!r}")
`,
  indices: [
    "texte.replace(\"€\", \"\") enlève le symbole ; enchaînez les replace pour les espaces et la virgule.",
    "float(\"12.5\") convertit le texte en nombre, et lève ValueError si c'est impossible.",
    "try: return float(propre) / except ValueError: raise ValueError(\"message\")."
  ],
  explication: `<h4>Ligne par ligne</h4>
<ol><li><code>texte.replace(a, b)</code> renvoie un <b>nouveau</b> texte (les chaînes ne se modifient pas sur place) : on enchaîne les trois remplacements.</li>
<li><code>try:</code> : on essaie la conversion…</li>
<li><code>except ValueError:</code> : … et si elle échoue, on relance une erreur avec un message qui contient la valeur fautive (<code>!r</code> l'affiche entre guillemets, on voit les espaces).</li></ol>
<p>En data engineering, un bon message d'erreur dit <b>quelle valeur</b> a posé problème : on gagne des heures de débogage.</p>`
}));

PYEXOS.push(B({
  id: "b-csv", titre: "Lire un CSV avec le module csv",
  notion: "csv.DictReader, io.StringIO, int()",
  enonce: `<p>Écrivez <code>lire_csv(texte)</code> qui lit un CSV (en-tête <code>id,nom,age</code>) et renvoie une liste de dicts où <code>id</code> et <code>age</code> sont des <b>entiers</b> (dans un CSV tout est texte). Un âge vide devient <code>None</code>.</p>
<pre>lire_csv("id,nom,age\\n1,Ana,30\\n2,Bo,\\n")
→ [{"id": 1, "nom": "Ana", "age": 30}, {"id": 2, "nom": "Bo", "age": None}]</pre>`,
  starter: String.raw`import csv
import io

def lire_csv(texte):
    lignes = []
    for ligne in csv.DictReader(io.StringIO(texte)):
        print(ligne)        # pour voir ce que donne DictReader
    return lignes


lire_csv("id,nom,age\n1,Ana,30\n2,Bo,\n")
`,
  fn: "lire_csv",
  cases: [
    { call: `f("id,nom,age\\n1,Ana,30\\n2,Bo,\\n")`, label: "exemple" },
    { call: `f("id,nom,age\\n")`, label: "en-tête seul → []" },
    { call: `f('id,nom,age\\n3,"Martin, Paul",52\\n')`, label: "nom avec une virgule (entre guillemets)" },
  ],
  solution: String.raw`import csv
import io

def lire_csv(texte):
    lignes = []
    for ligne in csv.DictReader(io.StringIO(texte)):
        lignes.append({
            "id": int(ligne["id"]),
            "nom": ligne["nom"],
            "age": int(ligne["age"]) if ligne["age"] else None,
        })
    return lignes
`,
  indices: [
    "Exécutez le code de départ : le print montre que chaque ligne est déjà un dict de textes.",
    "int(\"30\") convertit en entier.",
    "Pour l'âge : int(ligne[\"age\"]) if ligne[\"age\"] else None (un texte vide est « faux »)."
  ],
  explication: `<h4>Ligne par ligne</h4>
<ol><li><code>io.StringIO(texte)</code> : fait passer un texte pour un fichier ouvert (dans un vrai script : <code>open("fichier.csv", encoding="utf-8")</code>).</li>
<li><code>csv.DictReader(...)</code> : lit l'en-tête puis donne chaque ligne sous forme de dict. Il gère les guillemets : <code>"Martin, Paul"</code> reste un seul champ (un <code>split(",")</code> le couperait en deux).</li>
<li><code>a if condition else b</code> : expression conditionnelle sur une ligne.</li></ol>`
}));

PYEXOS.push(B({
  id: "b-json", titre: "Lire du JSON et calculer un total",
  notion: "json.loads, boucles imbriquées",
  enonce: `<p>Une API renvoie du <b>texte</b> JSON. <code>json.loads(texte)</code> le transforme en dicts et listes Python.</p>
<p>Écrivez <code>total_panier(json_texte)</code> qui renvoie le total <code>quantite × prix</code> de toutes les lignes, arrondi à 2.</p>
<pre>{"panier": 7, "lignes": [{"sku": "A", "quantite": 2, "prix": 3.5}, {"sku": "B", "quantite": 1, "prix": 10}]}
→ 17.0</pre>`,
  starter: String.raw`import json

def total_panier(json_texte):
    data = json.loads(json_texte)
    pass


total_panier('{"panier": 7, "lignes": [{"sku": "A", "quantite": 2, "prix": 3.5}, {"sku": "B", "quantite": 1, "prix": 10}]}')
`,
  fn: "total_panier",
  cases: [
    { call: `f('{"panier": 7, "lignes": [{"sku": "A", "quantite": 2, "prix": 3.5}, {"sku": "B", "quantite": 1, "prix": 10}]}')`, label: "exemple" },
    { call: `f('{"panier": 8, "lignes": []}')`, label: "panier vide → 0" },
    { call: `f('{"panier": 9, "lignes": [{"sku": "C", "quantite": 3, "prix": 0.1}]}')`, label: "0.1 × 3 arrondi" },
  ],
  solution: String.raw`import json

def total_panier(json_texte):
    data = json.loads(json_texte)
    total = 0
    for ligne in data["lignes"]:
        total += ligne["quantite"] * ligne["prix"]
    return round(total, 2)
`,
  indices: [
    "Après json.loads, data[\"lignes\"] est une liste de dicts.",
    "Une variable total = 0, puis total += quantite * prix dans la boucle.",
    "return round(total, 2)."
  ],
  explication: `<h4>JSON ↔ Python</h4>
<table class="mini"><tr><th>JSON</th><th>Python</th></tr><tr><td>objet <code>{}</code></td><td>dict</td></tr><tr><td>tableau <code>[]</code></td><td>list</td></tr><tr><td><code>true</code> / <code>false</code> / <code>null</code></td><td><code>True</code> / <code>False</code> / <code>None</code></td></tr></table>
<p><code>json.loads</code> (texte → Python) et <code>json.dumps</code> (Python → texte). Avec un fichier : <code>json.load(f)</code> / <code>json.dump(obj, f)</code> (sans « s »).</p>
<p>Pourquoi arrondir : <code>0.1 * 3</code> vaut <code>0.30000000000000004</code> en informatique.</p>`
}));

PYEXOS.push(B({
  id: "b-trier", titre: "Trier sur plusieurs critères",
  notion: "sorted, key=lambda, reverse",
  enonce: `<p>Écrivez <code>trier_produits(produits)</code> : renvoyez la liste triée par <b>prix décroissant</b>, puis par <b>nom croissant</b> si deux prix sont égaux.</p>
<pre>trier_produits([{"nom": "b", "prix": 5}, {"nom": "c", "prix": 9}, {"nom": "a", "prix": 5}])
→ [{"nom": "c", "prix": 9}, {"nom": "a", "prix": 5}, {"nom": "b", "prix": 5}]</pre>`,
  starter: String.raw`def trier_produits(produits):
    pass


trier_produits([{"nom": "b", "prix": 5}, {"nom": "c", "prix": 9}, {"nom": "a", "prix": 5}])
`,
  fn: "trier_produits",
  cases: [
    { call: `f([{"nom": "b", "prix": 5}, {"nom": "c", "prix": 9}, {"nom": "a", "prix": 5}])`, label: "exemple" },
    { call: `f([])`, label: "vide" },
    { call: `f([{"nom": "x", "prix": 1.5}, {"nom": "w", "prix": 1.5}, {"nom": "y", "prix": 20}, {"nom": "a", "prix": 0}])`, label: "plusieurs égalités", hidden: true },
  ],
  solution: String.raw`def trier_produits(produits):
    return sorted(produits, key=lambda p: (-p["prix"], p["nom"]))
`,
  indices: [
    "sorted(liste, key=fonction) trie selon la valeur que renvoie la fonction pour chaque élément.",
    "lambda p: p[\"prix\"] est une petite fonction anonyme qui renvoie le prix.",
    "Pour deux critères, renvoyez un tuple : (-p[\"prix\"], p[\"nom\"]). Le signe moins inverse l'ordre du prix seulement."
  ],
  explication: `<ul><li><code>key=lambda p: (-p["prix"], p["nom"])</code> : Python compare les tuples élément par élément : d'abord <code>-prix</code> (donc prix décroissant), puis le nom en cas d'égalité.</li>
<li><code>reverse=True</code> inverserait <b>tous</b> les critères (le nom aussi) : c'est pourquoi on utilise le signe moins.</li>
<li>C'est l'<code>ORDER BY prix DESC, nom ASC</code> du SQL.</li></ul>`
}));

PYEXOS.push(B({
  id: "b-grouper", titre: "Grouper des lignes par clé",
  notion: "dict de listes, setdefault, defaultdict",
  enonce: `<p>Écrivez <code>par_ville(clients)</code> qui renvoie un dict <code>{ville: [noms triés]}</code>.</p>
<pre>par_ville([{"nom": "Bo", "ville": "Lyon"}, {"nom": "Al", "ville": "Lyon"}, {"nom": "Cy", "ville": "Nice"}])
→ {"Lyon": ["Al", "Bo"], "Nice": ["Cy"]}</pre>`,
  starter: String.raw`def par_ville(clients):
    groupes = {}
    return groupes


par_ville([{"nom": "Bo", "ville": "Lyon"}, {"nom": "Al", "ville": "Lyon"}, {"nom": "Cy", "ville": "Nice"}])
`,
  fn: "par_ville",
  cases: [
    { call: `f([{"nom": "Bo", "ville": "Lyon"}, {"nom": "Al", "ville": "Lyon"}, {"nom": "Cy", "ville": "Nice"}])`, label: "exemple" },
    { call: `f([])`, label: "vide" },
    { call: `f([{"nom": n, "ville": v} for n, v in [("e", "A"), ("d", "B"), ("c", "A"), ("b", "B"), ("a", "C")]])`, label: "trois villes", hidden: true },
  ],
  solution: String.raw`def par_ville(clients):
    groupes = {}
    for c in clients:
        groupes.setdefault(c["ville"], []).append(c["nom"])
    for ville in groupes:
        groupes[ville].sort()
    return groupes
`,
  indices: [
    "Pour chaque client : si sa ville n'est pas encore une clé, créez une liste vide, puis ajoutez le nom.",
    "groupes.setdefault(ville, []) fait les deux : renvoie la liste existante ou en crée une.",
    "À la fin, triez chaque liste avec .sort()."
  ],
  explication: `<h4>Ligne par ligne</h4>
<ol><li><code>groupes.setdefault(c["ville"], [])</code> : renvoie la liste de cette ville, en la créant vide si besoin.</li>
<li><code>.append(c["nom"])</code> : ajoute le nom dans cette liste.</li>
<li><code>groupes[ville].sort()</code> : trie la liste <b>sur place</b> (<code>sorted()</code> en renverrait une nouvelle).</li></ol>
<p>C'est un <code>GROUP BY ville</code> avec <code>ARRAY_AGG(nom ORDER BY nom)</code>. Variante : <code>from collections import defaultdict</code> ; <code>groupes = defaultdict(list)</code>.</p>`
}));
