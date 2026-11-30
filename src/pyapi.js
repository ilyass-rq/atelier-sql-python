/* ==========================================================================
   PISTE « EXTRACTION D'API » : du premier GET au mini-pipeline E-T-L.
   Le réseau n'existe pas dans la page : `api` imite la bibliothèque requests
   (api.get(url, params=...) → réponse avec .status_code, .json(), .headers,
   .raise_for_status()). Le code écrit ici marche tel quel avec requests.
   ========================================================================== */
const API_SETUP = String.raw`import json as _json, copy as _copy
class HTTPError(Exception):
    pass
class Reponse:
    def __init__(self, status_code, data=None, headers=None, url=""):
        self.status_code, self._data, self.headers, self.url = status_code, data, dict(headers or {}), url
        self.ok = 200 <= status_code < 300
    def json(self):
        if self._data is None:
            raise ValueError("la réponse ne contient pas de JSON")
        return _copy.deepcopy(self._data)
    @property
    def text(self):
        return _json.dumps(self._data, ensure_ascii=False)
    def raise_for_status(self):
        if self.status_code >= 400:
            raise HTTPError("%d Error pour l'url %s" % (self.status_code, self.url))
    def __repr__(self):
        return "<Response [%d]>" % self.status_code
class FausseAPI:
    """Imite requests : api.get(url, params=None, headers=None, timeout=None)."""
    def __init__(self, routeur):
        self.routeur, self.appels = routeur, []
    def get(self, url, params=None, headers=None, timeout=None):
        params = dict(params or {})
        self.appels.append((url, params))
        if len(self.appels) > 100:
            raise RuntimeError("plus de 100 appels : boucle infinie ?")
        r = self.routeur(url, params, len(self.appels))
        if isinstance(r, Reponse):
            r.url = r.url or url
            return r
        status, data = r[0], r[1]
        return Reponse(status, data, r[2] if len(r) > 2 else None, url)
BASE = "https://api.exemple.fr"
`;
const A = (o) => Object.assign({ piste: "api", compare: "exact" }, o, { setup: API_SETUP + "\n" + (o.setup || "") });

PYEXOS.push(A({
  id: "api-premier-get", titre: "Premier appel GET", niveau: "Débutant",
  notion: "requests.get, status_code, .json()",
  enonce: `<p>Avec la bibliothèque <code>requests</code>, on récupère des données d'une API ainsi :</p>
<pre>import requests
r = requests.get("https://api.exemple.fr/users")
r.status_code   # 200 si tout va bien
r.json()        # le corps de la réponse, transformé en dict / list</pre>
<p>Ici, pas de réseau : la fonction reçoit un objet <code>api</code> qui se comporte comme <code>requests</code> (<code>api.get(...)</code>).</p>
<p>L'URL <code>BASE + "/users"</code> renvoie <code>{"data": [{"id": 1, "nom": "Ana"}, ...], "total": 3}</code>. Écrivez <code>nb_utilisateurs(api)</code> qui renvoie le <b>nombre d'éléments</b> de la liste <code>data</code>.</p>`,
  starter: String.raw`def nb_utilisateurs(api):
    r = api.get(BASE + "/users")
    print(r.status_code)
    print(r.json())
    # à vous : renvoyez le nombre d'utilisateurs


nb_utilisateurs(api_demo())
`,
  setup: String.raw`def api_demo(n=3):
    users = [{"id": i, "nom": "user%d" % i} for i in range(1, n + 1)]
    def routeur(url, params, n_appel):
        if url == BASE + "/users":
            return (200, {"data": users, "total": len(users)})
        return (404, {"erreur": "introuvable"})
    return FausseAPI(routeur)`,
  fn: "nb_utilisateurs",
  cases: [
    { call: `f(api_demo(3))`, label: "3 utilisateurs" },
    { call: `f(api_demo(0))`, label: "aucun utilisateur → 0" },
    { call: `f(api_demo(42))`, label: "42 utilisateurs", hidden: true },
  ],
  solution: String.raw`def nb_utilisateurs(api):
    r = api.get(BASE + "/users")
    donnees = r.json()
    return len(donnees["data"])
`,
  indices: [
    "Exécutez d'abord le code de départ pour voir ce que contient r.json().",
    "r.json() est un dict : r.json()[\"data\"] est la liste des utilisateurs.",
    "len(liste) donne le nombre d'éléments."
  ],
  explication: `<h4>Ligne par ligne</h4>
<ol><li><code>r = api.get(BASE + "/users")</code> : on envoie une requête GET ; <code>r</code> est la <b>réponse</b>.</li>
<li><code>donnees = r.json()</code> : le corps de la réponse (texte JSON) converti en dict Python.</li>
<li><code>len(donnees["data"])</code> : on compte les éléments. On n'utilise pas <code>total</code> : en vrai, un champ <code>total</code> peut être faux ou absent, on compte ce qu'on a reçu.</li></ol>
<p>Avec le vrai <code>requests</code>, ajoutez toujours un <code>timeout=10</code> : sans lui, un serveur muet bloque le script pour toujours.</p>`
}));

PYEXOS.push(A({
  id: "api-champs", titre: "Garder seulement les champs utiles", niveau: "Débutant",
  notion: "parcourir une réponse, champs imbriqués, filtre",
  enonce: `<p><code>BASE + "/users"</code> renvoie :</p>
<pre>{"data": [{"id": 1, "actif": true, "profil": {"email": "ana@x.fr", "ville": "Lyon"}}, ...]}</pre>
<p>Écrivez <code>emails_actifs(api)</code> qui renvoie la liste triée des emails des utilisateurs <b>actifs</b>. Certains utilisateurs n'ont pas d'email dans leur profil : ignorez-les.</p>`,
  starter: String.raw`def emails_actifs(api):
    users = api.get(BASE + "/users").json()["data"]
    pass


emails_actifs(api_users())
`,
  setup: String.raw`USERS = [
    {"id": 1, "actif": True, "profil": {"email": "ana@x.fr", "ville": "Lyon"}},
    {"id": 2, "actif": False, "profil": {"email": "bo@x.fr"}},
    {"id": 3, "actif": True, "profil": {"ville": "Nice"}},
    {"id": 4, "actif": True, "profil": {"email": "al@x.fr"}},
]
def api_users(users=USERS):
    return FausseAPI(lambda url, p, n: (200, {"data": users}) if url == BASE + "/users" else (404, None))`,
  fn: "emails_actifs",
  cases: [
    { call: `f(api_users())`, label: "4 utilisateurs (un inactif, un sans email)" },
    { call: `f(api_users([]))`, label: "aucun utilisateur" },
  ],
  solution: String.raw`def emails_actifs(api):
    users = api.get(BASE + "/users").json()["data"]
    emails = []
    for u in users:
        email = u.get("profil", {}).get("email")
        if u["actif"] and email:
            emails.append(email)
    return sorted(emails)
`,
  indices: [
    "Bouclez sur users ; chaque u est un dict.",
    "u.get(\"profil\", {}).get(\"email\") renvoie None si l'email manque, sans planter.",
    "Gardez l'email si u[\"actif\"] est vrai et que l'email existe, puis triez."
  ],
  explication: `<h4>Ligne par ligne</h4>
<ol><li><code>api.get(...).json()["data"]</code> : on enchaîne appel, conversion, puis on prend la liste.</li>
<li><code>u.get("profil", {}).get("email")</code> : lecture prudente d'un champ imbriqué optionnel.</li>
<li><code>if u["actif"] and email:</code> : <code>actif</code> est toujours présent (on accepte de planter sinon) ; <code>email</code> vaut <code>None</code> s'il manque.</li></ol>
<p>Garder seulement les champs utiles dès l'extraction réduit le volume et protège des changements de l'API sur les champs qu'on n'utilise pas.</p>`
}));

PYEXOS.push(A({
  id: "api-statuts", titre: "Codes HTTP : 200, 404, 500", niveau: "Moyen",
  notion: "status_code, raise_for_status, exceptions",
  enonce: `<p>Une API ne répond pas toujours 200. Écrivez <code>recuperer(api, url)</code> :</p>
<ul><li>200 → renvoyez le JSON (<code>r.json()</code>) ;</li><li>404 → renvoyez <code>None</code> (la ressource n'existe pas, ce n'est pas une panne) ;</li><li>tout autre code d'erreur → appelez <code>r.raise_for_status()</code>, qui lève <code>HTTPError</code>.</li></ul>
<p>Rappel des familles : <b>2xx</b> succès, <b>4xx</b> erreur du client (mauvaise requête, 401 non authentifié, 403 interdit, 404 introuvable, 429 trop de requêtes), <b>5xx</b> erreur du serveur.</p>`,
  starter: String.raw`def recuperer(api, url):
    r = api.get(url)
    pass


recuperer(api_codes(), BASE + "/absent")
`,
  setup: String.raw`def api_codes():
    def routeur(url, p, n):
        if url.endswith("/ok"): return (200, {"id": 7, "ok": True})
        if url.endswith("/absent"): return (404, {"erreur": "introuvable"})
        if url.endswith("/interdit"): return (403, {"erreur": "token invalide"})
        return (500, {"erreur": "panne"})
    return FausseAPI(routeur)
def erreur(f, url):
    try:
        f(api_codes(), url)
        return "aucune exception"
    except HTTPError as e:
        return "HTTPError"
    except Exception as e:
        return "autre exception : " + type(e).__name__`,
  fn: "recuperer",
  cases: [
    { call: `f(api_codes(), BASE + "/ok")`, label: "200 → JSON" },
    { call: `f(api_codes(), BASE + "/absent")`, label: "404 → None" },
    { call: `erreur(f, BASE + "/panne")`, label: "500 → HTTPError" },
    { call: `erreur(f, BASE + "/interdit")`, label: "403 → HTTPError" },
  ],
  solution: String.raw`def recuperer(api, url):
    r = api.get(url)
    if r.status_code == 404:
        return None
    r.raise_for_status()      # lève HTTPError pour tout code >= 400
    return r.json()
`,
  indices: [
    "Testez d'abord le cas particulier : if r.status_code == 404: return None.",
    "r.raise_for_status() ne fait rien si le code est bon, et lève une exception sinon.",
    "Après raise_for_status(), il ne reste que les succès : return r.json()."
  ],
  explication: `<h4>Ligne par ligne</h4>
<ol><li><code>if r.status_code == 404: return None</code> : on traite d'abord le cas « normal » d'absence.</li>
<li><code>r.raise_for_status()</code> : transforme un code d'erreur en exception. Un pipeline ne doit <b>jamais</b> continuer en silence avec une réponse d'erreur (sinon on charge du vide et personne ne le voit).</li>
<li><code>return r.json()</code>.</li></ol>
<p>Avec le vrai <code>requests</code>, l'exception est <code>requests.exceptions.HTTPError</code>. Les 5xx et 429 sont souvent temporaires : on les réessaie (exo « Limite de débit »). Les 4xx (sauf 429) ne servent à rien de réessayer : il faut corriger la requête ou le token.</p>`
}));

PYEXOS.push(A({
  id: "api-params", titre: "Paramètres de requête", niveau: "Débutant",
  notion: "params=, query string",
  enonce: `<p>On filtre souvent côté API avec des paramètres : <code>/orders?since=2026-10-01&amp;status=paid</code>. Avec requests, on ne construit pas l'URL à la main, on passe un dict : <code>api.get(url, params={"since": "2026-10-01", "status": "paid"})</code>.</p>
<p>Écrivez <code>commandes_payees_depuis(api, date)</code> qui appelle <code>BASE + "/orders"</code> avec les paramètres <code>since</code> = date et <code>status</code> = <code>"paid"</code>, et renvoie la liste des <code>id</code> reçus (dans l'ordre reçu). La réponse : <code>{"orders": [{"id": ..., ...}, ...]}</code>.</p>`,
  starter: String.raw`def commandes_payees_depuis(api, date):
    pass


commandes_payees_depuis(api_orders(), "2026-10-02")
`,
  setup: String.raw`ORDERS = [{"id": 1, "date": "2026-10-01", "status": "paid"}, {"id": 2, "date": "2026-10-02", "status": "refunded"},
          {"id": 3, "date": "2026-10-03", "status": "paid"}, {"id": 4, "date": "2026-10-05", "status": "paid"}]
def api_orders():
    def routeur(url, p, n):
        if url != BASE + "/orders": return (404, None)
        res = [o for o in ORDERS if o["date"] >= p.get("since", "") and o["status"] == p.get("status", o["status"])]
        return (200, {"orders": res})
    return FausseAPI(routeur)
def avec_appels(f, date):
    api = api_orders()
    return (f(api, date), api.appels)`,
  fn: "commandes_payees_depuis",
  cases: [
    { call: `f(api_orders(), "2026-10-02")`, label: "depuis le 2 octobre" },
    { call: `avec_appels(f, "2026-10-01")`, label: "les paramètres envoyés sont les bons" },
    { call: `f(api_orders(), "2027-01-01")`, label: "rien après 2027", hidden: true },
  ],
  solution: String.raw`def commandes_payees_depuis(api, date):
    r = api.get(BASE + "/orders", params={"since": date, "status": "paid"})
    r.raise_for_status()
    return [o["id"] for o in r.json()["orders"]]
`,
  indices: [
    "api.get(BASE + \"/orders\", params={...}).",
    "Le dict de paramètres : {\"since\": date, \"status\": \"paid\"}.",
    "[o[\"id\"] for o in r.json()[\"orders\"]] extrait les id."
  ],
  explication: `<ul><li><code>params=</code> encode correctement les caractères spéciaux (espaces, <code>&amp;</code>, accents) : ne concaténez jamais une URL à la main avec des valeurs.</li>
<li>Filtrer <b>côté API</b> (paramètres) plutôt que tout télécharger puis filtrer en Python : moins de volume, moins d'appels, et c'est la base de l'extraction incrémentale.</li>
<li>Le <code>raise_for_status()</code> reste un bon réflexe même quand on « sait » que ça marche.</li></ul>`
}));

PYEXOS.push(A({
  id: "api-pages", titre: "Pagination par numéro de page", niveau: "Moyen",
  notion: "boucle while, page / total_pages",
  enonce: `<p>L'API renvoie au plus 2 commandes par appel. <code>api.get(BASE + "/orders", params={"page": n})</code> répond :</p>
<pre>{"data": [...], "page": 1, "total_pages": 3}</pre>
<p>Écrivez <code>toutes_les_commandes(api)</code> qui récupère <b>toutes</b> les pages (en commençant à 1) et renvoie la liste complète des commandes, dans l'ordre. Faites exactement un appel par page.</p>`,
  starter: String.raw`def toutes_les_commandes(api):
    commandes = []
    page = 1
    # tant qu'il reste des pages : appeler, ajouter, passer à la suivante
    return commandes


toutes_les_commandes(api_pages(5))
`,
  setup: String.raw`def api_pages(n_commandes, par_page=2):
    data = [{"id": i} for i in range(1, n_commandes + 1)]
    total = max(1, -(-n_commandes // par_page))
    def routeur(url, p, n):
        page = int(p.get("page", 1))
        if page < 1 or page > total: return (400, {"erreur": "page hors limites"})
        return (200, {"data": data[(page - 1) * par_page: page * par_page], "page": page, "total_pages": total})
    return FausseAPI(routeur)
def avec_appels(f, n):
    api = api_pages(n)
    return (f(api), len(api.appels))`,
  fn: "toutes_les_commandes",
  cases: [
    { call: `f(api_pages(5))`, label: "5 commandes sur 3 pages" },
    { call: `avec_appels(f, 6)`, label: "6 commandes : exactement 3 appels" },
    { call: `f(api_pages(0))`, label: "aucune commande (1 page vide)" },
  ],
  solution: String.raw`def toutes_les_commandes(api):
    commandes = []
    page = 1
    while True:
        r = api.get(BASE + "/orders", params={"page": page})
        r.raise_for_status()
        corps = r.json()
        commandes.extend(corps["data"])
        if page >= corps["total_pages"]:
            return commandes
        page += 1
`,
  indices: [
    "Une boucle while True: avec un return quand on a lu la dernière page.",
    "commandes.extend(liste) ajoute tous les éléments d'une liste (append ajouterait la liste entière comme un seul élément).",
    "On s'arrête quand page >= total_pages, sinon page += 1."
  ],
  explication: `<h4>Ligne par ligne</h4>
<ol><li><code>while True:</code> : on ne connaît le nombre de pages qu'après le premier appel.</li>
<li><code>commandes.extend(corps["data"])</code> : ajoute les éléments de la page.</li>
<li><code>if page &gt;= corps["total_pages"]: return commandes</code> : condition de sortie, lue dans la réponse.</li>
<li><code>page += 1</code> : page suivante.</li></ol>
<p>Défaut de la pagination par numéro : si des lignes sont ajoutées pendant la lecture, tout se décale (doublons ou trous). D'où la pagination par <b>curseur</b> (exo suivant) et le dédoublonnage sur l'id.</p>`
}));

PYEXOS.push(A({
  id: "api-next", titre: "Pagination par lien « next »", niveau: "Moyen",
  notion: "curseur, URL suivante, while",
  enonce: `<p>Beaucoup d'API (GitHub, Stripe, HubSpot…) donnent directement l'adresse de la page suivante :</p>
<pre>{"results": [...], "next": "https://api.exemple.fr/events?cursor=abc"}   # "next": null à la fin</pre>
<p>Écrivez <code>tous_les_evenements(api)</code> : partez de <code>BASE + "/events"</code>, suivez <code>next</code> jusqu'à <code>None</code> et renvoyez tous les <code>results</code> dans l'ordre. Une page peut être vide sans être la dernière.</p>`,
  starter: String.raw`def tous_les_evenements(api):
    url = BASE + "/events"
    evenements = []
    return evenements


tous_les_evenements(api_curseur())
`,
  setup: String.raw`def api_curseur(pages=None):
    pages = pages if pages is not None else [[{"id": "e1"}, {"id": "e2"}], [], [{"id": "e3"}]]
    def routeur(url, p, n):
        i = 0 if url == BASE + "/events" else int(url.split("cursor=")[1])
        nxt = BASE + "/events?cursor=%d" % (i + 1) if i + 1 < len(pages) else None
        return (200, {"results": pages[i], "next": nxt})
    return FausseAPI(routeur)`,
  fn: "tous_les_evenements",
  cases: [
    { call: `f(api_curseur())`, label: "3 pages dont une vide au milieu" },
    { call: `f(api_curseur([[]]))`, label: "une seule page vide" },
    { call: `f(api_curseur([[{"id": i}] for i in range(7)]))`, label: "7 pages", hidden: true },
  ],
  solution: String.raw`def tous_les_evenements(api):
    url = BASE + "/events"
    evenements = []
    while url is not None:
        r = api.get(url)
        r.raise_for_status()
        corps = r.json()
        evenements.extend(corps["results"])
        url = corps["next"]
    return evenements
`,
  indices: [
    "while url is not None: … et à la fin de chaque tour, url = corps[\"next\"].",
    "Une page vide ne veut pas dire que c'est fini : seul next = None arrête.",
    "evenements.extend(corps[\"results\"])."
  ],
  explication: `<ul><li>La boucle s'arrête d'elle-même quand <code>next</code> vaut <code>None</code> (le <code>null</code> du JSON).</li>
<li>Garde-fou de production : retenir les curseurs déjà vus pour ne pas boucler si l'API renvoie deux fois le même (voir l'exo « Ingérer une API paginée » de la piste entretien).</li>
<li>On peut aussi en faire un <b>générateur</b> (<code>yield from corps["results"]</code>) pour traiter les pages au fil de l'eau sans tout garder en mémoire.</li></ul>`
}));

PYEXOS.push(A({
  id: "api-429", titre: "Limite de débit (429) et pannes temporaires", niveau: "Moyen",
  notion: "429, Retry-After, backoff, réessais",
  enonce: `<p>Écrivez <code>get_patient(api, url, dormir, max_essais=4)</code> qui renvoie le JSON d'une réponse 200 en gérant les erreurs temporaires :</p>
<ul><li><b>429</b> (trop de requêtes) : attendez le nombre de secondes indiqué dans l'en-tête <code>Retry-After</code> (<code>r.headers["Retry-After"]</code>, un texte) puis réessayez ;</li>
<li><b>5xx</b> : attendez <code>2 ** (n - 1)</code> secondes (n = numéro de l'essai raté : 1, 2, 4…) puis réessayez ;</li>
<li>autre erreur (4xx) : <code>r.raise_for_status()</code> tout de suite, sans réessayer ;</li>
<li>après <code>max_essais</code> appels ratés : levez <code>RuntimeError</code>.</li></ul>
<p>Pour attendre, appelez <code>dormir(secondes)</code> (dans un vrai script : <code>time.sleep</code>). Les tests vérifient les attentes demandées.</p>`,
  starter: String.raw`def get_patient(api, url, dormir, max_essais=4):
    for essai in range(1, max_essais + 1):
        r = api.get(url)
        # à vous
    raise RuntimeError("abandon")
`,
  setup: String.raw`def api_sequence(codes):
    def routeur(url, p, n):
        code = codes[min(n, len(codes)) - 1]
        if code == 429: return (429, {"erreur": "lent"}, {"Retry-After": "3"})
        if code == 200: return (200, {"ok": True, "essai": n})
        return (code, {"erreur": code})
    return FausseAPI(routeur)
def scenario(f, codes, max_essais=4):
    attentes = []
    api = api_sequence(codes)
    try:
        r = f(api, BASE + "/x", attentes.append, max_essais=max_essais)
    except Exception as e:
        r = "lève " + type(e).__name__
    return (r, len(api.appels), attentes)`,
  fn: "get_patient",
  cases: [
    { call: `scenario(f, [200])`, label: "succès direct" },
    { call: `scenario(f, [429, 200])`, label: "429 : attendre Retry-After (3 s)" },
    { call: `scenario(f, [503, 502, 200])`, label: "5xx : attendre 1 s puis 2 s" },
    { call: `scenario(f, [404])`, label: "404 : pas de réessai, HTTPError" },
    { call: `scenario(f, [500, 500, 500, 500])`, label: "4 échecs : RuntimeError" },
    { call: `scenario(f, [429, 500, 429, 200], max_essais=5)`, label: "mélange", hidden: true },
  ],
  solution: String.raw`def get_patient(api, url, dormir, max_essais=4):
    for essai in range(1, max_essais + 1):
        r = api.get(url)
        if r.status_code == 200:
            return r.json()
        if r.status_code == 429:
            attente = int(r.headers.get("Retry-After", "1"))
        elif r.status_code >= 500:
            attente = 2 ** (essai - 1)
        else:
            r.raise_for_status()           # 4xx : erreur définitive
        if essai < max_essais:
            dormir(attente)
    raise RuntimeError(f"échec après {max_essais} essais : {url}")
`,
  indices: [
    "Dans la boucle : si 200 → return r.json().",
    "Calculez l'attente selon le code : int(r.headers[\"Retry-After\"]) pour 429, 2 ** (essai - 1) pour 5xx, sinon r.raise_for_status().",
    "N'attendez pas après le dernier essai (if essai < max_essais: dormir(attente)), puis levez RuntimeError après la boucle."
  ],
  explication: `<h4>Ligne par ligne</h4>
<ol><li><code>for essai in range(1, max_essais + 1)</code> : essais numérotés à partir de 1.</li>
<li>200 → on renvoie, la boucle s'arrête.</li>
<li>429 → l'API dit elle-même combien attendre : on respecte <code>Retry-After</code> (texte → <code>int</code>).</li>
<li>5xx → <b>backoff exponentiel</b> : 1, 2, 4 s… pour laisser le serveur respirer.</li>
<li>4xx → <code>raise_for_status()</code> : réessayer un 401 ou un 404 ne sert à rien.</li>
<li>Après la boucle : abandon explicite avec un message clair.</li></ol>
<p>En production on ajoute un peu d'aléa (<i>jitter</i>) et on utilise souvent <code>tenacity</code> ou <code>urllib3.Retry</code> monté sur une <code>requests.Session</code>.</p>`
}));

PYEXOS.push(A({
  id: "api-aplatir", titre: "Préparer les lignes à charger", niveau: "Moyen",
  notion: "transformation, types, dates ISO",
  enonce: `<p>Pour charger une réponse dans une table SQL, il faut des lignes <b>plates</b> et <b>typées</b>. Réponse reçue :</p>
<pre>{"data": [{"id": "17", "client": {"nom": "Ana", "ville": "Lyon"},
           "montant": "12.50", "cree_le": "2026-10-01T10:15:00Z", "tags": ["web", "promo"]}]}</pre>
<p>Écrivez <code>vers_lignes(payload)</code> qui renvoie une liste de dicts <code>{"id": int, "client_nom": str, "client_ville": str ou None, "montant": float, "jour": "YYYY-MM-DD", "nb_tags": int}</code>, triée par <code>id</code>. <code>tags</code> peut manquer (0 tag) ; <code>ville</code> peut manquer (<code>None</code>).</p>`,
  starter: String.raw`def vers_lignes(payload):
    lignes = []
    return lignes


vers_lignes({"data": [{"id": "17", "client": {"nom": "Ana", "ville": "Lyon"}, "montant": "12.50", "cree_le": "2026-10-01T10:15:00Z", "tags": ["web", "promo"]}]})
`,
  setup: String.raw`PAYLOAD = {"data": [
    {"id": "17", "client": {"nom": "Ana", "ville": "Lyon"}, "montant": "12.50", "cree_le": "2026-10-01T10:15:00Z", "tags": ["web", "promo"]},
    {"id": "3", "client": {"nom": "Bo"}, "montant": "7", "cree_le": "2026-09-30T23:59:59Z"},
    {"id": "8", "client": {"nom": "Cy", "ville": "Nice"}, "montant": "0.10", "cree_le": "2026-10-02T00:00:00Z", "tags": []},
]}`,
  fn: "vers_lignes",
  cases: [
    { call: `f({"data": [{"id": "17", "client": {"nom": "Ana", "ville": "Lyon"}, "montant": "12.50", "cree_le": "2026-10-01T10:15:00Z", "tags": ["web", "promo"]}]})`, label: "exemple" },
    { call: `f(PAYLOAD)`, label: "trois commandes, champs optionnels absents" },
    { call: `f({"data": []})`, label: "réponse vide" },
  ],
  solution: String.raw`def vers_lignes(payload):
    lignes = []
    for o in payload["data"]:
        client = o.get("client") or {}
        lignes.append({
            "id": int(o["id"]),
            "client_nom": client.get("nom"),
            "client_ville": client.get("ville"),
            "montant": float(o["montant"]),
            "jour": o["cree_le"][:10],
            "nb_tags": len(o.get("tags") or []),
        })
    return sorted(lignes, key=lambda l: l["id"])
`,
  indices: [
    "Une boucle sur payload[\"data\"], et pour chaque commande on construit un nouveau dict.",
    "int(o[\"id\"]) et float(o[\"montant\"]) : l'API envoie des textes. Le jour : o[\"cree_le\"][:10] (les 10 premiers caractères).",
    "len(o.get(\"tags\") or []) pour compter les tags même s'ils manquent ; triez avec sorted(..., key=lambda l: l[\"id\"])."
  ],
  explication: `<ul><li>Typage explicite à l'entrée (<code>int</code>, <code>float</code>) : sinon on trie <code>"17"</code> avant <code>"3"</code> (ordre alphabétique des textes).</li>
<li><code>[:10]</code> sur une date ISO 8601 donne le jour. Attention au fuseau : <code>Z</code> = UTC ; « le jour » en heure de Paris peut être différent (23:59 UTC le 30/09 = 01:59 le 01/10 à Paris). En entretien, dites-le.</li>
<li>Pour de l'argent, on préfère <code>Decimal</code> ou des centimes entiers au <code>float</code>.</li>
<li>Autre stratégie courante (ELT) : charger le JSON brut tel quel (colonne VARIANT en Snowflake) puis aplatir en SQL avec dbt. Les deux se défendent.</li></ul>`
}));

PYEXOS.push(A({
  id: "api-incremental", titre: "Extraction incrémentale (high watermark)", niveau: "Difficile",
  notion: "updated_since, watermark, idempotence",
  enonce: `<p>Plutôt que tout relire chaque nuit, on ne demande que ce qui a changé depuis le dernier passage : le <b>watermark</b> (la plus grande valeur de <code>updated_at</code> déjà chargée).</p>
<p>Écrivez <code>extraire_depuis(api, watermark)</code> qui appelle <code>BASE + "/customers"</code> avec <code>params={"updated_since": watermark}</code> (l'API renvoie les lignes avec <code>updated_at &gt;= updated_since</code>, en suivant <code>next</code> comme dans l'exo précédent), et renvoie <code>(lignes, nouveau_watermark)</code> :</p>
<ul><li><code>lignes</code> : les clients reçus, <b>dédoublonnés</b> par <code>id</code> en gardant la version au <code>updated_at</code> le plus récent, triés par <code>id</code> ;</li>
<li><code>nouveau_watermark</code> : le plus grand <code>updated_at</code> reçu, ou l'ancien si rien n'est arrivé.</li></ul>
<p>Les pages suivantes s'obtiennent avec <code>api.get(url_next)</code> (sans params : le curseur est déjà dans l'URL).</p>`,
  starter: String.raw`def extraire_depuis(api, watermark):
    pass


extraire_depuis(api_clients(), "2026-10-02T00:00:00")
`,
  setup: String.raw`CLIENTS = [
    {"id": 1, "nom": "Ana", "updated_at": "2026-10-01T08:00:00"},
    {"id": 2, "nom": "Bo", "updated_at": "2026-10-02T09:00:00"},
    {"id": 1, "nom": "Ana B.", "updated_at": "2026-10-03T10:00:00"},
    {"id": 3, "nom": "Cy", "updated_at": "2026-10-03T11:00:00"},
    {"id": 2, "nom": "Bo L.", "updated_at": "2026-10-04T07:30:00"},
]
def api_clients(par_page=2):
    def routeur(url, p, n):
        if "cursor=" in url:
            depuis, i = url.split("since=")[1].split("&")[0], int(url.split("cursor=")[1])
        else:
            depuis, i = p.get("updated_since", ""), 0
        res = [c for c in CLIENTS if c["updated_at"] >= depuis]
        page = res[i * par_page:(i + 1) * par_page]
        nxt = BASE + "/customers?since=%s&cursor=%d" % (depuis, i + 1) if (i + 1) * par_page < len(res) else None
        return (200, {"results": page, "next": nxt})
    return FausseAPI(routeur)`,
  fn: "extraire_depuis",
  cases: [
    { call: `f(api_clients(), "2026-10-02T00:00:00")`, label: "depuis le 2 octobre (doublon id 2 sur deux pages)" },
    { call: `f(api_clients(), "2026-10-05T00:00:00")`, label: "rien de nouveau : watermark inchangé" },
    { call: `f(api_clients(), "")`, label: "premier chargement complet", hidden: true },
  ],
  solution: String.raw`def extraire_depuis(api, watermark):
    par_id = {}
    r = api.get(BASE + "/customers", params={"updated_since": watermark})
    while True:
        r.raise_for_status()
        corps = r.json()
        for c in corps["results"]:
            ancien = par_id.get(c["id"])
            if ancien is None or c["updated_at"] > ancien["updated_at"]:
                par_id[c["id"]] = c
        if corps["next"] is None:
            break
        r = api.get(corps["next"])
    lignes = [par_id[k] for k in sorted(par_id)]
    nouveau = max([c["updated_at"] for c in lignes], default=watermark)
    return lignes, nouveau
`,
  indices: [
    "Combinez la pagination par next et un dict id → version la plus récente.",
    "Les dates ISO au même format se comparent comme des textes : \"2026-10-04T07:30:00\" > \"2026-10-03T10:00:00\".",
    "max(liste, default=watermark) renvoie l'ancien watermark si la liste est vide."
  ],
  explication: `<h4>Ce qu'il faut retenir</h4>
<ul><li>Le watermark est <b>sauvegardé</b> après un chargement réussi (table de contrôle, variable Airflow, état du connecteur), jamais avant : si le chargement plante, on recommence au même point.</li>
<li>On demande <code>&gt;=</code> (et pas <code>&gt;</code>) pour ne pas rater des lignes ayant exactement la même date que le watermark ; les doublons qui en résultent sont absorbés par le dédoublonnage et un <code>MERGE</code> sur l'id : le chargement est <b>idempotent</b>.</li>
<li>Limites : les suppressions ne remontent pas (pas de ligne à « mettre à jour ») et il faut que la source mette bien à jour <code>updated_at</code>. Sinon : CDC par journal, ou snapshot complet périodique.</li></ul>`
}));

PYEXOS.push(A({
  id: "api-pipeline", titre: "Mini-pipeline : extraire, transformer, charger", niveau: "Difficile",
  notion: "E-T-L, sqlite3, upsert, idempotence",
  enonce: `<p>On assemble tout. Écrivez <code>pipeline(api, conn)</code> :</p>
<ol><li><b>Extraire</b> : tous les produits de <code>BASE + "/products"</code> (pagination par <code>next</code>, réponse <code>{"results": [...], "next": ...}</code>) ;</li>
<li><b>Transformer</b> : chaque produit <code>{"sku": "a-1", "nom": " Stylo ", "prix": "1,50"}</code> devient <code>(sku en majuscules, nom sans espaces autour, prix en float)</code> ; ignorez les produits sans <code>sku</code> ;</li>
<li><b>Charger</b> dans la table SQLite <code>produits(sku TEXT PRIMARY KEY, nom TEXT, prix REAL)</code> (créez-la si elle n'existe pas) en <b>upsert</b> : un sku déjà présent est mis à jour, pas dupliqué ;</li>
<li>renvoyer le nombre de lignes de la table.</li></ol>
<p><code>conn</code> est une connexion <code>sqlite3</code> (même API que les connecteurs Postgres / Snowflake : <code>conn.execute</code>, <code>conn.executemany</code>, <code>conn.commit()</code>). Lancer le pipeline deux fois ne doit rien dupliquer.</p>`,
  starter: String.raw`import sqlite3

def pipeline(api, conn):
    # 1. extraire   2. transformer   3. charger   4. compter
    pass


conn = sqlite3.connect(":memory:")
pipeline(api_produits(), conn)
`,
  setup: String.raw`import sqlite3
P1 = [[{"sku": "a-1", "nom": " Stylo ", "prix": "1,50"}, {"sku": "b-2", "nom": "Cahier", "prix": "3"}],
      [{"nom": "Sans sku", "prix": "9"}, {"sku": "A-1", "nom": "Stylo bleu", "prix": "1,60"}],
      [{"sku": "c-3", "nom": "Gomme ", "prix": "0,80"}]]
def api_produits(pages=P1):
    def routeur(url, p, n):
        i = int(url.split("page=")[1]) if "page=" in url else 0
        nxt = BASE + "/products?page=%d" % (i + 1) if i + 1 < len(pages) else None
        return (200, {"results": pages[i], "next": nxt})
    return FausseAPI(routeur)
def contenu(f, nb_runs=1, pages=P1):
    conn = sqlite3.connect(":memory:")
    n = None
    for _ in range(nb_runs):
        n = f(api_produits(pages), conn)
    lignes = conn.execute("SELECT sku, nom, prix FROM produits ORDER BY sku").fetchall()
    return (n, lignes)`,
  fn: "pipeline",
  cases: [
    { call: `contenu(f)`, label: "un passage : 3 produits (A-1 mis à jour par la 2e page)" },
    { call: `contenu(f, nb_runs=2)`, label: "deux passages : toujours 3 lignes (idempotent)" },
    { call: `contenu(f, pages=[[]])`, label: "aucun produit : table créée, vide" },
  ],
  solution: String.raw`import sqlite3

def extraire(api):
    url, produits = BASE + "/products", []
    while url:
        r = api.get(url)
        r.raise_for_status()
        corps = r.json()
        produits.extend(corps["results"])
        url = corps["next"]
    return produits

def transformer(produits):
    lignes = []
    for p in produits:
        if not p.get("sku"):
            continue
        lignes.append((p["sku"].upper(), p["nom"].strip(), float(p["prix"].replace(",", "."))))
    return lignes

def charger(conn, lignes):
    conn.execute("CREATE TABLE IF NOT EXISTS produits (sku TEXT PRIMARY KEY, nom TEXT, prix REAL)")
    conn.executemany(
        "INSERT INTO produits (sku, nom, prix) VALUES (?, ?, ?) "
        "ON CONFLICT(sku) DO UPDATE SET nom = excluded.nom, prix = excluded.prix",
        lignes)
    conn.commit()

def pipeline(api, conn):
    charger(conn, transformer(extraire(api)))
    return conn.execute("SELECT COUNT(*) FROM produits").fetchone()[0]
`,
  indices: [
    "Découpez en trois petites fonctions : extraire(api), transformer(produits), charger(conn, lignes).",
    "CREATE TABLE IF NOT EXISTS ... puis conn.executemany(\"INSERT ... VALUES (?, ?, ?) ON CONFLICT(sku) DO UPDATE SET nom = excluded.nom, prix = excluded.prix\", lignes).",
    "Les ? sont des paramètres : ne collez jamais les valeurs dans le texte SQL. Terminez par conn.commit() puis SELECT COUNT(*)."
  ],
  explication: `<h4>Pourquoi ce découpage</h4>
<ul><li><b>extraire / transformer / charger</b> séparés = chaque étape se teste seule, et dans Airflow chacune peut devenir une tâche.</li>
<li><b>Upsert</b> (<code>ON CONFLICT … DO UPDATE</code> en SQLite / PostgreSQL, <code>MERGE</code> en Snowflake) : relancer le pipeline ne duplique rien. C'est l'<b>idempotence</b>, la propriété n°1 qu'on attend d'un pipeline (reprises, backfills).</li>
<li><b>Requêtes paramétrées</b> (<code>?</code> ou <code>%s</code>) : protège des injections SQL et des problèmes de guillemets (<code>L'Oréal</code>).</li>
<li><code>executemany</code> envoie le lot d'un coup ; sur Snowflake on chargerait plutôt un fichier (stage + <code>COPY INTO</code>) puis un <code>MERGE</code>.</li></ul>
<p>Prochaine étape naturelle : ce pipeline orchestré par Airflow, avec la transformation SQL faite par dbt (pistes à venir).</p>`
}));
