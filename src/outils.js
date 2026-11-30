/* ==========================================================================
   v42 : BOÎTE À OUTILS (piste « SQL : réflexes »)
   - table daily_revenue ajoutée au dataset bac (CA par jour, avec des jours manquants)
   - OUTILS : une fiche par fonction / patron : signal dans l'énoncé, patron à copier,
     exemple lancé sur la base, variantes (ids d'exos, nouveaux ou existants)
   - GUIDE : « si l'énoncé dit… → outil »
   - nouveaux défis chronométrés (variantes), champ outil = clé de OUTILS
   Concaténé après reflexes.js.
   ========================================================================== */
DATASETS.bac.sql += `
CREATE TABLE daily_revenue (
  day      DATE PRIMARY KEY,
  revenue  NUMERIC(10,2) NOT NULL
);
INSERT INTO daily_revenue VALUES
 ('2026-03-01',120.00),('2026-03-02',80.00),('2026-03-03',150.00),('2026-03-04',90.00),
 ('2026-03-06',200.00),('2026-03-07',60.00),('2026-03-08',110.00),
 ('2026-03-11',130.00),('2026-03-12',70.00),('2026-03-13',160.00),('2026-03-14',100.00);
`;
BAC_PIEGES.push("daily_revenue : il manque le 5, le 9 et le 10 mars. « 3 lignes précédentes » ≠ « 3 jours précédents ».");

const OUTILS = [
  { k: "rn", nom: "ROW_NUMBER", signal: ["numéroter", "la 2e, la Nème…", "une seule ligne par…", "exactement N"],
    quand: "Donner un numéro unique 1, 2, 3… dans chaque groupe, même en cas d'égalité.",
    patron: "ROW_NUMBER() OVER (PARTITION BY <groupe> ORDER BY <tri> DESC, <id>) AS rn",
    piege: "Toujours une colonne unique en dernier dans ORDER BY, sinon l'ordre des ex aequo est au hasard.",
    exemple: "SELECT customer_id, order_id, order_date,\n       ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date) AS rn\nFROM orders\nWHERE customer_id IS NOT NULL\nORDER BY customer_id, rn;",
    variantes: ["cours-1-row-number", "defi-rn-montant", "cours-2-partition"] },
  { k: "rank", nom: "RANK / DENSE_RANK", signal: ["classement", "ex aequo inclus", "les N meilleurs prix", "le 2e plus grand"],
    quand: "Classer avec égalités. RANK saute après une égalité (1, 1, 3), DENSE_RANK non (1, 1, 2).",
    patron: "DENSE_RANK() OVER (PARTITION BY <groupe> ORDER BY <valeur> DESC) AS drk",
    piege: "« Le 2e salaire » = DENSE_RANK = 2. Avec RANK, s'il y a deux 1ers, il n'y a pas de 2.",
    exemple: "SELECT category, name, price,\n       RANK()       OVER (PARTITION BY category ORDER BY price DESC) AS rk,\n       DENSE_RANK() OVER (PARTITION BY category ORDER BY price DESC) AS drk\nFROM products\nORDER BY category, price DESC;",
    variantes: ["defi-trois-rangs", "defi-deuxieme-prix", "defi-top3-prix"] },
  { k: "topn", nom: "Top N par groupe", signal: ["les 3 premiers par…", "le plus … de chaque", "le dernier / le premier de chaque"],
    quand: "Garder les N premières lignes de chaque groupe : fenêtre dans une CTE, filtre dehors.",
    patron: "WITH t AS (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY <groupe> ORDER BY <tri> DESC) AS rn\n  FROM <table>\n)\nSELECT * FROM t WHERE rn <= 3;\n-- Snowflake : … QUALIFY ROW_NUMBER() OVER (…) <= 3",
    piege: "WHERE rn <= 3 dans la même requête que la fenêtre : refusé. CTE ou QUALIFY.",
    exemple: "WITH t AS (\n  SELECT category, name, price,\n         ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, product_id) AS rn\n  FROM products\n)\nSELECT * FROM t WHERE rn <= 2;",
    variantes: ["defi-top3-strict", "defi-derniere-commande", "defi-top2-pays", "cours-4-filtrer-fenetre"] },
  { k: "dedup", nom: "Dédoublonner", signal: ["doublons", "une ligne par clé", "dernière version", "première occurrence"],
    quand: "Garder une seule ligne par clé, choisie par un tri (la plus récente, la première…).",
    patron: "QUALIFY ROW_NUMBER() OVER (PARTITION BY <clé> ORDER BY <horodatage> DESC) = 1",
    piege: "DISTINCT ne retire que les lignes 100 % identiques. MIN/MAX ne gardent pas les autres colonnes de la même ligne.",
    exemple: "SELECT order_id, status, loaded_at,\n       ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY loaded_at DESC) AS rn\nFROM orders_raw\nORDER BY order_id, rn;",
    variantes: ["defi-dedoublonner", "defi-premiere-connexion"] },
  { k: "lag", nom: "LAG", signal: ["précédent", "écart avec la fois d'avant", "évolution", "depuis la dernière", "augmente / baisse"],
    quand: "Lire une valeur de la ligne d'avant dans le groupe. LAG(x, 2) = deux lignes avant.",
    patron: "LAG(<valeur>) OVER (PARTITION BY <groupe> ORDER BY <date>) AS precedent",
    piege: "Sans PARTITION BY, la ligne d'avant peut être celle d'un autre client. NULL sur la 1re ligne de chaque groupe.",
    exemple: "SELECT customer_id, order_date, amount,\n       LAG(amount) OVER (PARTITION BY customer_id ORDER BY order_date) AS precedent\nFROM orders\nWHERE customer_id IS NOT NULL\nORDER BY customer_id, order_date;",
    variantes: ["defi-ecart-jours", "defi-lag-veille", "defi-lag-hausse"] },
  { k: "lead", nom: "LEAD", signal: ["suivant", "prochaine", "jusqu'à la prochaine", "date de fin = début suivant"],
    quand: "Lire une valeur de la ligne d'après. Sert aussi à fabriquer une date de fin (valid_to).",
    patron: "LEAD(<valeur>) OVER (PARTITION BY <groupe> ORDER BY <date>) AS suivant",
    piege: "NULL sur la dernière ligne de chaque groupe : c'est normal (la version en cours).",
    exemple: "SELECT customer_id, order_date,\n       LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS suivante\nFROM orders\nWHERE customer_id IS NOT NULL\nORDER BY customer_id, order_date;",
    variantes: ["defi-lead-suivante", "defi-trous"] },
  { k: "firstlast", nom: "FIRST_VALUE / LAST_VALUE", signal: ["la première … sur chaque ligne", "comparé au premier", "valeur de départ / d'arrivée"],
    quand: "Répéter sur chaque ligne la valeur de la 1re (ou dernière) ligne du groupe.",
    patron: "FIRST_VALUE(<x>) OVER (PARTITION BY <g> ORDER BY <d>)\nLAST_VALUE(<x>)  OVER (PARTITION BY <g> ORDER BY <d>\n                       ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)",
    piege: "LAST_VALUE sans frame s'arrête à la ligne courante : il renvoie la ligne elle-même. Ou bien FIRST_VALUE avec ORDER BY … DESC.",
    exemple: "SELECT customer_id, order_date, amount,\n       FIRST_VALUE(amount) OVER (PARTITION BY customer_id ORDER BY order_date) AS premier,\n       LAST_VALUE(amount)  OVER (PARTITION BY customer_id ORDER BY order_date) AS dernier_FAUX\nFROM orders\nWHERE customer_id IS NOT NULL\nORDER BY customer_id, order_date;",
    variantes: ["defi-first-value", "defi-last-value"] },
  { k: "ntile", nom: "NTILE", signal: ["quartiles", "déciles", "répartir en N groupes égaux", "top 25 %"],
    quand: "Découper les lignes triées en N paquets de même taille (1 = premier paquet).",
    patron: "NTILE(4) OVER (ORDER BY <valeur> DESC) AS quartile",
    piege: "Paquets de même nombre de lignes, pas de même valeur : deux prix égaux peuvent tomber dans deux quartiles.",
    exemple: "SELECT name, price,\n       NTILE(3) OVER (ORDER BY price DESC, product_id) AS tiers\nFROM products\nORDER BY price DESC;",
    variantes: ["defi-ntile"] },
  { k: "cumul", nom: "Cumul (SUM OVER ORDER BY)", signal: ["cumul", "running total", "à date", "depuis le début"],
    quand: "Additionner les lignes depuis le début du groupe jusqu'à la ligne courante.",
    patron: "SUM(<valeur>) OVER (PARTITION BY <groupe> ORDER BY <date>) AS cumul",
    piege: "Ex aequo sur la date : par défaut (RANGE) ils sont additionnés ensemble. Pour ligne par ligne : ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW.",
    exemple: "SELECT day, revenue,\n       SUM(revenue) OVER (ORDER BY day) AS cumul\nFROM daily_revenue;",
    variantes: ["defi-cumul", "defi-cumul-jour", "defi-cumul-global"] },
  { k: "total", nom: "% du total, moyenne du groupe", signal: ["part de", "% du total", "comparé à la moyenne", "au-dessus de la moyenne de son…"],
    quand: "Mettre le total (ou la moyenne) du groupe sur chaque ligne, sans perdre le détail.",
    patron: "<x> / SUM(<x>) OVER (PARTITION BY <groupe>)   -- OVER () = toute la table",
    piege: "Pas d'ORDER BY dans le OVER, sinon c'est un cumul. Diviser avec 100.0 pour éviter la division entière.",
    exemple: "SELECT category, name, price,\n       ROUND(AVG(price) OVER (PARTITION BY category), 2) AS moyenne_cat,\n       ROUND(100.0 * price / SUM(price) OVER (), 1) AS pct_du_total\nFROM products;",
    variantes: ["defi-part-pays", "defi-part-categorie", "defi-au-dessus-moyenne", "cours-3-sum-over"] },
  { k: "mm", nom: "Moyenne mobile, frames ROWS", signal: ["moyenne mobile", "glissante", "les 3 dernières", "fenêtre de N lignes"],
    quand: "Calculer sur une fenêtre qui glisse : N lignes avant jusqu'à la ligne courante.",
    patron: "AVG(<x>) OVER (ORDER BY <date> ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)",
    piege: "ROWS compte des lignes, pas des jours : s'il manque des jours, « 3 lignes » couvre plus de 3 jours. En PostgreSQL : RANGE BETWEEN INTERVAL '2 days' PRECEDING AND CURRENT ROW.",
    exemple: "SELECT day, revenue,\n       ROUND(AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS mm3\nFROM daily_revenue;",
    variantes: ["defi-mm3", "defi-somme-2"] },
  { k: "periode", nom: "Comparer à la période précédente", signal: ["vs mois précédent", "croissance %", "MoM / YoY", "évolution mensuelle"],
    quand: "Agréger par période dans une CTE, puis LAG sur le résultat agrégé.",
    patron: "WITH m AS (\n  SELECT DATE_TRUNC('month', d) AS mois, SUM(x) AS ca FROM … GROUP BY 1\n)\nSELECT mois, ca, LAG(ca) OVER (ORDER BY mois) AS ca_prec,\n       ROUND(100.0 * (ca - LAG(ca) OVER (ORDER BY mois)) / LAG(ca) OVER (ORDER BY mois), 1) AS evol_pct\nFROM m;",
    piege: "Le mois sans l'année mélange janvier 2025 et janvier 2026. Un mois sans vente n'existe pas dans la CTE : LAG saute au mois d'avant.",
    exemple: "WITH m AS (\n  SELECT strftime('%Y-%m', order_date) AS mois, SUM(amount) AS ca\n  FROM orders WHERE status = 'paid'\n  GROUP BY 1\n)\nSELECT mois, ca, LAG(ca) OVER (ORDER BY mois) AS ca_prec\nFROM m;",
    variantes: ["defi-mom"] },
  { k: "ilots", nom: "Îlots (jour − rn)", signal: ["consécutifs", "séries", "streak", "d'affilée", "périodes continues"],
    quand: "Regrouper des jours qui se suivent : jour − ROW_NUMBER est constant dans une série.",
    patron: "WITH j AS (SELECT DISTINCT id, jour FROM t),\nn AS (SELECT id, jour, ROW_NUMBER() OVER (PARTITION BY id ORDER BY jour) AS rn FROM j)\nSELECT id, MIN(jour), MAX(jour), COUNT(*)\nFROM n\nGROUP BY id, jour - rn::int;   -- Snowflake : DATEADD(day, -rn, jour)",
    piege: "Doublons le même jour : DISTINCT d'abord, sinon rn saute et la série se coupe.",
    exemple: "WITH j AS (SELECT DISTINCT customer_id, login_date FROM logins)\nSELECT customer_id, login_date,\n       ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY login_date) AS rn\nFROM j\nORDER BY customer_id, login_date;",
    variantes: ["cours-6-ilots", "defi-series", "defi-trois-jours", "defi-plus-longue-serie"] },
  { k: "trous", nom: "Trous (jours manquants)", signal: ["jours manquants", "gaps", "périodes sans", "interruptions"],
    quand: "Comparer chaque jour au suivant avec LEAD : s'il y a plus d'un jour d'écart, il y a un trou entre les deux.",
    patron: "WITH s AS (SELECT jour, LEAD(jour) OVER (ORDER BY jour) AS suivant FROM t)\nSELECT jour + 1 AS debut_trou, suivant - 1 AS fin_trou\nFROM s\nWHERE suivant - jour > 1;",
    piege: "Pour lister chaque jour manquant un par un, il faut un calendrier (CTE récursive ou generate_series) et un LEFT JOIN.",
    exemple: "SELECT day,\n       LEAD(day) OVER (ORDER BY day) AS suivant\nFROM daily_revenue;",
    variantes: ["defi-trous"] },
  { k: "anti", nom: "Anti-jointure (NOT EXISTS)", signal: ["jamais", "sans aucun", "qui n'ont pas", "absent de"],
    quand: "Garder les lignes qui n'ont pas de correspondance dans l'autre table.",
    patron: "WHERE NOT EXISTS (SELECT 1 FROM <autre> o WHERE o.<clé> = t.<clé>)",
    piege: "NOT IN avec un NULL dans la sous-requête ne renvoie rien. Réflexe : NOT EXISTS.",
    exemple: "SELECT c.customer_id, c.name\nFROM customers c\nWHERE c.customer_id NOT IN (SELECT customer_id FROM orders);  -- 0 ligne : pourquoi ?",
    variantes: ["defi-not-in-null", "defi-jamais-vendus"] },
  { k: "leftjoin", nom: "LEFT JOIN + 0", signal: ["tous les …, même sans", "0 si aucun", "y compris ceux qui n'ont pas"],
    quand: "Garder toutes les lignes de gauche, compter ou sommer ce qui existe à droite.",
    patron: "FROM a LEFT JOIN b ON b.k = a.k AND <filtre sur b>\n… COUNT(b.id), COALESCE(SUM(b.x), 0)",
    piege: "Filtre sur b dans le WHERE = INNER JOIN déguisé. COUNT(*) compte 1 pour une ligne vide.",
    exemple: "SELECT c.customer_id, c.name, COUNT(o.order_id) AS nb\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nGROUP BY c.customer_id, c.name;",
    variantes: ["cours-5-jointures", "defi-left-join-where"] },
  { k: "fanout", nom: "Pré-agréger (fan-out)", signal: ["CA et nombre d'articles", "deux tables de détail", "les totaux sont trop gros"],
    quand: "Ramener chaque table à une ligne par clé avant de les joindre.",
    patron: "WITH a AS (SELECT k, SUM(x) AS sx FROM detail GROUP BY k)\nSELECT … FROM entete e JOIN a ON a.k = e.k",
    piege: "Joindre une commande à ses 3 lignes la répète 3 fois : SUM(amount) est multiplié par 3. Changer le type de jointure ne corrige rien.",
    exemple: "SELECT o.order_id, o.amount, i.product_id\nFROM orders o\nJOIN order_items i ON i.order_id = o.order_id\nWHERE o.order_id IN (101, 116)\nORDER BY o.order_id;",
    variantes: ["defi-fan-out"] },
  { k: "cond", nom: "Agrégat conditionnel (pivot)", signal: ["nombre de X et nombre de Y", "par statut en colonnes", "taux de …"],
    quand: "Plusieurs comptes ou sommes filtrés dans un seul GROUP BY, une colonne par cas.",
    patron: "COUNT(*) FILTER (WHERE s = 'paid')          -- PostgreSQL\nSUM(CASE WHEN s = 'paid' THEN 1 ELSE 0 END)  -- partout\nCOUNT_IF(s = 'paid')                         -- Snowflake",
    piege: "Mettre le filtre dans le WHERE fait perdre les autres cas. ELSE 0 et pas ELSE NULL si on veut 0.",
    exemple: "SELECT customer_id,\n       SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS nb_payees,\n       SUM(CASE WHEN status <> 'paid' THEN 1 ELSE 0 END) AS nb_autres\nFROM orders\nWHERE customer_id IS NOT NULL\nGROUP BY customer_id;",
    variantes: ["defi-pivot-statut", "defi-count-null"] }
];

const GUIDE = [
  ["« une seule ligne par client », « la dernière », « la plus récente de chaque »", "topn"],
  ["« les 3 premiers par … », « top N de chaque »", "topn"],
  ["« ex aequo », « le 2e plus grand », « les N meilleurs prix »", "rank"],
  ["« doublons », « dernière version », « une ligne par clé »", "dedup"],
  ["« précédent », « écart avec la fois d'avant », « augmente »", "lag"],
  ["« suivant », « prochaine », « jusqu'à la prochaine », « date de fin »", "lead"],
  ["« la première … sur chaque ligne », « comparé au premier »", "firstlast"],
  ["« cumul », « à date », « running total »", "cumul"],
  ["« part de », « % du total », « au-dessus de la moyenne de son groupe »", "total"],
  ["« moyenne mobile », « glissante », « les 3 dernières »", "mm"],
  ["« vs mois précédent », « croissance », « évolution mensuelle »", "periode"],
  ["« consécutifs », « d'affilée », « séries »", "ilots"],
  ["« jours manquants », « trous », « interruptions »", "trous"],
  ["« quartiles », « déciles », « répartir en N groupes »", "ntile"],
  ["« jamais », « sans aucun », « qui n'ont pas »", "anti"],
  ["« tous les …, même ceux sans », « 0 si aucun »", "leftjoin"],
  ["« nombre de X et nombre de Y », « par statut en colonnes »", "cond"],
  ["deux tables de détail dans la même requête, totaux gonflés", "fanout"]
];

{
const R = [];
const same = s => ({ solution: s, solution_pg: s, solution_sf: s });
const D = (id, outil, chrono, titre, niveau, notion, enonce, colonnes, indices, sols, explication, ordered = false) =>
  R.push(Object.assign({ id, piste: "reflexes", outil, chrono, titre, niveau, notion, dataset: "bac", ordered, enonce, colonnes, indices, explication }, sols));

/* pages de la boîte (non corrigées, cachées de la liste sauf la boîte) */
R.push({ id: "boite-a-outils", piste: "reflexes", libre: true, boite: true, titre: "Boîte à outils : quel outil pour quel énoncé", niveau: "Libre", notion: "Guide de décision + 18 fiches",
  dataset: "bac", ordered: false, colonnes: [], indices: [], solution: "", explication: "",
  starter: "SELECT *\nFROM daily_revenue;\n" });
for (const o of OUTILS) R.push({ id: "outil-" + o.k, piste: "reflexes", libre: true, cache: true, fiche: o.k, titre: "Outil · " + o.nom, niveau: "Libre", notion: o.nom,
  dataset: "bac", ordered: false, colonnes: [], indices: [], solution: "", explication: "",
  starter: "SELECT \n" });

/* ---------- variantes (défis chronométrés) ---------- */
D("defi-rn-montant", "rn", 120, "Numéroter par montant", "Facile", "ROW_NUMBER DESC + départage",
  `<p>Commandes <b>payées</b> des clients identifiés : numérote celles de chaque client du plus gros montant (1) au plus petit. À montant égal, le plus petit order_id d'abord.</p>`,
  ["customer_id", "order_id", "amount", "rn"],
  ["PARTITION BY customer_id ORDER BY amount DESC, order_id.", "WHERE status = 'paid' AND customer_id IS NOT NULL."],
  same(`SELECT customer_id, order_id, amount,
       ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY amount DESC, order_id) AS rn
FROM orders
WHERE status = 'paid' AND customer_id IS NOT NULL;`),
  `<p>Client 1 : 558 (1), 277 (2), 89 (3), 59 (4).</p>`);
D("defi-deuxieme-prix", "rank", 150, "2e prix le plus élevé par catégorie", "Moyen", "DENSE_RANK = 2",
  `<p>Pour chaque catégorie, les produits qui ont le <b>2e prix le plus élevé</b> (prix distincts). Garde tous les ex aequo.</p>`,
  ["category", "product_id", "name", "price"],
  ["Deux produits Audio sont à 199 : avec RANK, il n'y a pas de rang 2.", "DENSE_RANK() OVER (PARTITION BY category ORDER BY price DESC) = 2, dans une CTE."],
  { solution: `WITH t AS (
  SELECT category, product_id, name, price,
         DENSE_RANK() OVER (PARTITION BY category ORDER BY price DESC) AS drk
  FROM products
)
SELECT category, product_id, name, price FROM t WHERE drk = 2;`,
    solution_pg: `WITH t AS (
  SELECT category, product_id, name, price,
         DENSE_RANK() OVER (PARTITION BY category ORDER BY price DESC) AS drk
  FROM products
)
SELECT category, product_id, name, price FROM t WHERE drk = 2;`,
    solution_sf: `SELECT category, product_id, name, price
FROM products
QUALIFY DENSE_RANK() OVER (PARTITION BY category ORDER BY price DESC) = 2;` },
  `<p>Audio : Écouteurs et Micro (89). Informatique : Écran (279). Maison : Cafetière (129).</p>`);
D("defi-premiere-connexion", "dedup", 120, "Première connexion de chaque client", "Facile", "rn = 1 (ou MIN)",
  `<p>Une ligne par client : le jour de sa <b>première</b> connexion.</p>`,
  ["customer_id", "login_date"],
  ["ORDER BY login_date (ASC) puis rn = 1.", "Ici MIN(login_date) + GROUP BY marche aussi : il n'y a pas d'autre colonne à garder."],
  { solution: `WITH t AS (
  SELECT customer_id, login_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY login_date) AS rn
  FROM logins
)
SELECT customer_id, login_date FROM t WHERE rn = 1;`,
    solution_pg: `WITH t AS (
  SELECT customer_id, login_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY login_date) AS rn
  FROM logins
)
SELECT customer_id, login_date FROM t WHERE rn = 1;`,
    solution_sf: `SELECT customer_id, login_date
FROM logins
QUALIFY ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY login_date) = 1;` },
  `<p>5 lignes. Retiens la règle : une seule colonne à garder → MIN/MAX suffit ; plusieurs colonnes de la même ligne → ROW_NUMBER.</p>`);
D("defi-lag-veille", "lag", 120, "CA de la veille et écart", "Facile", "LAG sans partition",
  `<p>Pour chaque jour de <code>daily_revenue</code> : le CA, le CA de la ligne précédente, et l'écart (CA − précédent).</p>`,
  ["day", "revenue", "precedent", "ecart"],
  ["Une seule série : pas de PARTITION BY, juste ORDER BY day.", "revenue - LAG(revenue) OVER (ORDER BY day)."],
  same(`SELECT day, revenue,
       LAG(revenue) OVER (ORDER BY day) AS precedent,
       revenue - LAG(revenue) OVER (ORDER BY day) AS ecart
FROM daily_revenue;`),
  `<p>Le 6 mars, la ligne précédente est le 4 (le 5 manque). LAG lit la ligne d'avant, pas le jour d'avant.</p>`);
D("defi-lag-hausse", "lag", 180, "Commandes en hausse", "Moyen", "LAG puis filtre",
  `<p>Commandes des clients identifiés (tous statuts) dont le montant est <b>supérieur</b> à celui de la commande précédente du même client.</p>`,
  ["customer_id", "order_id", "amount", "precedent"],
  ["LAG(amount) OVER (PARTITION BY customer_id ORDER BY order_date) dans une CTE.", "Puis WHERE amount > precedent (la 1re commande a precedent NULL : elle part toute seule)."],
  { solution: `WITH t AS (
  SELECT customer_id, order_id, amount,
         LAG(amount) OVER (PARTITION BY customer_id ORDER BY order_date) AS precedent
  FROM orders
  WHERE customer_id IS NOT NULL
)
SELECT customer_id, order_id, amount, precedent FROM t WHERE amount > precedent;`,
    solution_pg: `WITH t AS (
  SELECT customer_id, order_id, amount,
         LAG(amount) OVER (PARTITION BY customer_id ORDER BY order_date) AS precedent
  FROM orders
  WHERE customer_id IS NOT NULL
)
SELECT customer_id, order_id, amount, precedent FROM t WHERE amount > precedent;`,
    solution_sf: `SELECT customer_id, order_id, amount,
       LAG(amount) OVER (PARTITION BY customer_id ORDER BY order_date) AS precedent
FROM orders
WHERE customer_id IS NOT NULL
QUALIFY amount > precedent;` },
  `<p>Le filtre sur une fenêtre ne va jamais dans le WHERE de la même requête : CTE, ou QUALIFY.</p>`);
D("defi-lead-suivante", "lead", 180, "Jours jusqu'à la prochaine commande", "Moyen", "LEAD + écart de dates",
  `<p>Commandes des clients identifiés : la date de la commande <b>suivante</b> du client et le nombre de jours jusqu'à elle (NULL pour la dernière).</p>
<p>PostgreSQL : date − date. Snowflake : <code>DATEDIFF(day, a, b)</code>. SQLite : <code>julianday(b) - julianday(a)</code>.</p>`,
  ["customer_id", "order_id", "order_date", "suivante", "jours"],
  ["LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date).", "Calcule l'écart dans une CTE ou en répétant la fenêtre."],
  { solution: `WITH t AS (
  SELECT customer_id, order_id, order_date,
         LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS suivante
  FROM orders
  WHERE customer_id IS NOT NULL
)
SELECT customer_id, order_id, order_date, suivante,
       CAST(julianday(suivante) - julianday(order_date) AS INTEGER) AS jours
FROM t;`,
    solution_pg: `WITH t AS (
  SELECT customer_id, order_id, order_date,
         LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS suivante
  FROM orders
  WHERE customer_id IS NOT NULL
)
SELECT customer_id, order_id, order_date, suivante, suivante - order_date AS jours
FROM t;`,
    solution_sf: `WITH t AS (
  SELECT customer_id, order_id, order_date,
         LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS suivante
  FROM orders
  WHERE customer_id IS NOT NULL
)
SELECT customer_id, order_id, order_date, suivante, DATEDIFF(day, order_date, suivante) AS jours
FROM t;` },
  `<p>Client 1 : 7, 21, 35, 72, puis NULL. C'est le miroir de LAG.</p>`);
D("defi-first-value", "firstlast", 150, "Écart avec la première commande", "Moyen", "FIRST_VALUE",
  `<p>Commandes <b>payées</b> des clients identifiés : le montant, le montant de la 1re commande payée du client, et l'écart (montant − premier).</p>`,
  ["customer_id", "order_id", "amount", "premier", "ecart"],
  ["FIRST_VALUE(amount) OVER (PARTITION BY customer_id ORDER BY order_date).", "L'écart : amount - FIRST_VALUE(…) OVER (…)."],
  same(`SELECT customer_id, order_id, amount,
       FIRST_VALUE(amount) OVER (PARTITION BY customer_id ORDER BY order_date) AS premier,
       amount - FIRST_VALUE(amount) OVER (PARTITION BY customer_id ORDER BY order_date) AS ecart
FROM orders
WHERE status = 'paid' AND customer_id IS NOT NULL;`),
  `<p>Client 1 : premier = 277 sur ses 4 lignes ; écarts 0, −218, 281, −188.</p>`);
D("defi-last-value", "firstlast", 180, "Dernier montant sur chaque ligne (piège)", "Moyen", "LAST_VALUE + frame",
  `<p>Toutes les commandes des clients identifiés : sur chaque ligne, le montant de la <b>dernière</b> commande du client.</p>`,
  ["customer_id", "order_id", "dernier"],
  ["LAST_VALUE avec seulement ORDER BY renvoie la ligne courante : la frame par défaut s'arrête là.", "ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING, ou FIRST_VALUE(amount) OVER (… ORDER BY order_date DESC)."],
  same(`SELECT customer_id, order_id,
       LAST_VALUE(amount) OVER (PARTITION BY customer_id ORDER BY order_date
                                ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS dernier
FROM orders
WHERE customer_id IS NOT NULL;`),
  `<p>Client 1 : 89 sur ses 5 lignes. La version sans frame donne 277, 59, 49, 558, 89 : c'est le piège classique.</p>`);
D("defi-ntile", "ntile", 120, "Quartiles de prix", "Facile", "NTILE",
  `<p>Répartis les 14 produits en 4 quartiles, du plus cher (quartile 1) au moins cher. À prix égal, le plus petit product_id d'abord.</p>`,
  ["product_id", "price", "quartile"],
  ["NTILE(4) OVER (ORDER BY …).", "ORDER BY price DESC, product_id."],
  same(`SELECT product_id, price,
       NTILE(4) OVER (ORDER BY price DESC, product_id) AS quartile
FROM products;`),
  `<p>14 lignes / 4 : les deux premiers quartiles ont 4 lignes, les deux derniers 3.</p>`);
D("defi-cumul-jour", "cumul", 90, "CA cumulé jour après jour", "Facile", "SUM OVER ORDER BY",
  `<p>Pour chaque jour de <code>daily_revenue</code> : le CA et le CA cumulé depuis le 1er mars.</p>`,
  ["day", "revenue", "cumul"],
  ["Une seule série : pas de PARTITION BY.", "SUM(revenue) OVER (ORDER BY day)."],
  same(`SELECT day, revenue, SUM(revenue) OVER (ORDER BY day) AS cumul
FROM daily_revenue;`),
  `<p>Total le 14 : 1270.</p>`);
D("defi-cumul-global", "cumul", 150, "CA payé cumulé, toutes commandes", "Facile", "cumul sans partition",
  `<p>Commandes <b>payées</b> (invités compris), dans l'ordre des dates : la date, le montant, et le CA cumulé de la boutique.</p>`,
  ["order_date", "amount", "cumul"],
  ["Pas de PARTITION BY : toute la boutique est un seul groupe.", "SUM(amount) OVER (ORDER BY order_date)."],
  same(`SELECT order_date, amount, SUM(amount) OVER (ORDER BY order_date) AS cumul
FROM orders
WHERE status = 'paid';`),
  `<p>Retiens : PARTITION BY = « par … ». Pas de « par » dans l'énoncé = pas de PARTITION BY.</p>`);
D("defi-part-categorie", "total", 180, "Part de chaque catégorie dans le CA", "Moyen", "SUM OVER ()",
  `<p>CA des commandes <b>payées</b> par catégorie (somme de quantity × unit_price) et sa part du CA total en %, arrondie à 1 décimale.</p>`,
  ["category", "ca", "pct"],
  ["JOIN order_items + products + orders, GROUP BY category.", "SUM(SUM(…)) OVER () = le total de toutes les catégories ; ou une CTE puis SUM(ca) OVER ()."],
  same(`WITH c AS (
  SELECT p.category, SUM(i.quantity * i.unit_price) AS ca
  FROM order_items i
  JOIN orders o   ON o.order_id = i.order_id
  JOIN products p ON p.product_id = i.product_id
  WHERE o.status = 'paid'
  GROUP BY p.category
)
SELECT category, ca, ROUND(100.0 * ca / SUM(ca) OVER (), 1) AS pct
FROM c;`),
  `<p>OVER () vide = toute la table forme un seul groupe. Les 3 pourcentages font 100.</p>`);
D("defi-au-dessus-moyenne", "total", 150, "Plus cher que la moyenne de sa catégorie", "Moyen", "AVG OVER puis filtre",
  `<p>Les produits dont le prix est <b>strictement supérieur</b> au prix moyen de leur catégorie.</p>`,
  ["category", "product_id", "price"],
  ["AVG(price) OVER (PARTITION BY category) dans une CTE.", "Puis WHERE price > moyenne."],
  { solution: `WITH t AS (
  SELECT category, product_id, price, AVG(price) OVER (PARTITION BY category) AS moy
  FROM products
)
SELECT category, product_id, price FROM t WHERE price > moy;`,
    solution_pg: `WITH t AS (
  SELECT category, product_id, price, AVG(price) OVER (PARTITION BY category) AS moy
  FROM products
)
SELECT category, product_id, price FROM t WHERE price > moy;`,
    solution_sf: `SELECT category, product_id, price
FROM products
QUALIFY price > AVG(price) OVER (PARTITION BY category);` },
  `<p>Audio (moyenne 114) : 1 et 4. Informatique (334) : 6. Maison (117) : 11 et 12. Une sous-requête corrélée marche aussi, mais la fenêtre lit la table une seule fois.</p>`);
D("defi-mm3", "mm", 150, "Moyenne mobile sur 3 lignes", "Moyen", "ROWS BETWEEN 2 PRECEDING",
  `<p>Pour chaque jour de <code>daily_revenue</code> : le CA et la moyenne des 3 dernières lignes (celle-ci comprise), arrondie à 2 décimales.</p>`,
  ["day", "revenue", "mm3"],
  ["AVG(revenue) OVER (ORDER BY day ROWS BETWEEN … AND CURRENT ROW).", "2 PRECEDING + la ligne courante = 3 lignes."],
  same(`SELECT day, revenue,
       ROUND(AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS mm3
FROM daily_revenue;`),
  `<p>Le 1er mars : moyenne d'une seule ligne (120), le 2 : de deux (100). Le 6 mars mélange le 3, le 4 et le 6 : ce sont des lignes, pas des jours.</p>`);
D("defi-somme-2", "mm", 150, "Cette commande + la précédente", "Moyen", "ROWS 1 PRECEDING",
  `<p>Commandes <b>payées</b> des clients identifiés : le montant et la somme de cette commande et de la précédente du même client (seule si c'est la 1re).</p>`,
  ["customer_id", "order_id", "amount", "somme_2"],
  ["SUM(amount) OVER (PARTITION BY customer_id ORDER BY order_date ROWS BETWEEN 1 PRECEDING AND CURRENT ROW).", "Avec LAG il faudrait gérer le NULL de la 1re ligne (COALESCE)."],
  same(`SELECT customer_id, order_id, amount,
       SUM(amount) OVER (PARTITION BY customer_id ORDER BY order_date
                         ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS somme_2
FROM orders
WHERE status = 'paid' AND customer_id IS NOT NULL;`),
  `<p>Client 1 : 277, 336, 617, 647.</p>`);
D("defi-mom", "periode", 300, "CA mensuel vs mois précédent", "Difficile", "agréger puis LAG",
  `<p>CA des commandes <b>payées</b> par mois : <code>mois</code> = 1er jour du mois, le CA, le CA du mois précédent, et l'évolution en % arrondie à 1 décimale.</p>
<p>PostgreSQL : <code>DATE_TRUNC('month', d)::date</code>. Snowflake : <code>DATE_TRUNC('month', d)</code>. SQLite : <code>date(d, 'start of month')</code>.</p>`,
  ["mois", "ca", "ca_prec", "evol_pct"],
  ["CTE 1 : GROUP BY le mois. Ne mets pas la fenêtre avant d'avoir agrégé.", "Puis LAG(ca) OVER (ORDER BY mois), et ROUND(100.0 * (ca - ca_prec) / ca_prec, 1)."],
  { solution: `WITH m AS (
  SELECT date(order_date, 'start of month') AS mois, SUM(amount) AS ca
  FROM orders
  WHERE status = 'paid'
  GROUP BY 1
), l AS (
  SELECT mois, ca, LAG(ca) OVER (ORDER BY mois) AS ca_prec FROM m
)
SELECT mois, ca, ca_prec, ROUND(100.0 * (ca - ca_prec) / ca_prec, 1) AS evol_pct
FROM l;`,
    solution_pg: `WITH m AS (
  SELECT DATE_TRUNC('month', order_date)::date AS mois, SUM(amount) AS ca
  FROM orders
  WHERE status = 'paid'
  GROUP BY 1
), l AS (
  SELECT mois, ca, LAG(ca) OVER (ORDER BY mois) AS ca_prec FROM m
)
SELECT mois, ca, ca_prec, ROUND(100.0 * (ca - ca_prec) / ca_prec, 1) AS evol_pct
FROM l;`,
    solution_sf: `WITH m AS (
  SELECT DATE_TRUNC('month', order_date) AS mois, SUM(amount) AS ca
  FROM orders
  WHERE status = 'paid'
  GROUP BY 1
), l AS (
  SELECT mois, ca, LAG(ca) OVER (ORDER BY mois) AS ca_prec FROM m
)
SELECT mois, ca, ca_prec, ROUND(100.0 * (ca - ca_prec) / ca_prec, 1) AS evol_pct
FROM l;` },
  `<p>6 mois, janvier sans mois précédent (NULL). Toujours tronquer avec l'année : EXTRACT(MONTH) seul mélangerait les années.</p>`);
D("defi-trois-jours", "ilots", 240, "Au moins 3 jours d'affilée", "Difficile", "îlots + HAVING",
  `<p>Les clients qui se sont connectés au moins <b>3 jours consécutifs</b> (une ligne par client).</p>`,
  ["customer_id"],
  ["Îlots : DISTINCT, rn, puis GROUP BY customer_id, jour − rn.", "HAVING COUNT(*) >= 3, puis DISTINCT customer_id."],
  { solution: `WITH j AS (
  SELECT DISTINCT customer_id, login_date FROM logins
), n AS (
  SELECT customer_id, login_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY login_date) AS rn
  FROM j
)
SELECT DISTINCT customer_id
FROM n
GROUP BY customer_id, date(login_date, '-' || rn || ' days')
HAVING COUNT(*) >= 3;`,
    solution_pg: `WITH j AS (
  SELECT DISTINCT customer_id, login_date FROM logins
), n AS (
  SELECT customer_id, login_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY login_date) AS rn
  FROM j
)
SELECT DISTINCT customer_id
FROM n
GROUP BY customer_id, login_date - rn::int
HAVING COUNT(*) >= 3;`,
    solution_sf: `WITH j AS (
  SELECT DISTINCT customer_id, login_date FROM logins
), n AS (
  SELECT customer_id, login_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY login_date) AS rn
  FROM j
)
SELECT DISTINCT customer_id
FROM n
GROUP BY customer_id, DATEADD(day, -rn, login_date)
HAVING COUNT(*) >= 3;` },
  `<p>Clients 1, 2 et 4. Le 4 passe grâce au 27/02 → 02/03 : la méthode jour − rn gère le changement de mois.</p>`);
D("defi-trous", "trous", 180, "Trous dans le CA journalier", "Moyen", "LEAD + écart > 1",
  `<p>Les périodes sans ligne dans <code>daily_revenue</code> : début et fin de chaque trou.</p>
<p>PostgreSQL : <code>d + 1</code>, <code>d - 1</code>. Snowflake : <code>DATEADD(day, 1, d)</code>. SQLite : <code>date(d, '+1 day')</code>.</p>`,
  ["debut_trou", "fin_trou"],
  ["LEAD(day) OVER (ORDER BY day) = le jour présent suivant.", "Trou si suivant − day > 1 ; il va de day + 1 à suivant − 1."],
  { solution: `WITH s AS (
  SELECT day, LEAD(day) OVER (ORDER BY day) AS suivant FROM daily_revenue
)
SELECT date(day, '+1 day') AS debut_trou, date(suivant, '-1 day') AS fin_trou
FROM s
WHERE julianday(suivant) - julianday(day) > 1;`,
    solution_pg: `WITH s AS (
  SELECT day, LEAD(day) OVER (ORDER BY day) AS suivant FROM daily_revenue
)
SELECT day + 1 AS debut_trou, suivant - 1 AS fin_trou
FROM s
WHERE suivant - day > 1;`,
    solution_sf: `WITH s AS (
  SELECT day, LEAD(day) OVER (ORDER BY day) AS suivant FROM daily_revenue
)
SELECT DATEADD(day, 1, day) AS debut_trou, DATEADD(day, -1, suivant) AS fin_trou
FROM s
WHERE DATEDIFF(day, day, suivant) > 1;` },
  `<p>Deux trous : 05/03 → 05/03, et 09/03 → 10/03. Îlots = ce qui se suit ; trous = l'espace entre deux îlots.</p>`);
D("defi-pivot-statut", "cond", 180, "Statuts en colonnes par pays", "Moyen", "agrégat conditionnel",
  `<p>Par pays (renseigné) : le nombre de commandes payées, annulées et remboursées, chacune dans sa colonne (0 si aucune).</p>`,
  ["country", "nb_paid", "nb_cancelled", "nb_refunded"],
  ["JOIN customers + orders, GROUP BY country.", "SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END), ou COUNT(*) FILTER (WHERE …), ou COUNT_IF(…)."],
  { solution: `SELECT c.country,
       SUM(CASE WHEN o.status = 'paid' THEN 1 ELSE 0 END)      AS nb_paid,
       SUM(CASE WHEN o.status = 'cancelled' THEN 1 ELSE 0 END) AS nb_cancelled,
       SUM(CASE WHEN o.status = 'refunded' THEN 1 ELSE 0 END)  AS nb_refunded
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
WHERE c.country IS NOT NULL
GROUP BY c.country;`,
    solution_pg: `SELECT c.country,
       COUNT(*) FILTER (WHERE o.status = 'paid')      AS nb_paid,
       COUNT(*) FILTER (WHERE o.status = 'cancelled') AS nb_cancelled,
       COUNT(*) FILTER (WHERE o.status = 'refunded')  AS nb_refunded
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
WHERE c.country IS NOT NULL
GROUP BY c.country;`,
    solution_sf: `SELECT c.country,
       COUNT_IF(o.status = 'paid')      AS nb_paid,
       COUNT_IF(o.status = 'cancelled') AS nb_cancelled,
       COUNT_IF(o.status = 'refunded')  AS nb_refunded
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
WHERE c.country IS NOT NULL
GROUP BY c.country;` },
  `<p>FR : 11 payées, 2 annulées, 0 remboursée. C'est un pivot écrit à la main ; Snowflake a aussi PIVOT, mais le CASE marche partout.</p>`);

/* ---------- ordre de la piste : bac à sable, boîte, fiches (cachées), cours, défis ---------- */
const all = EXOS.filter(x => x.piste === "reflexes").concat(R);
for (let i = EXOS.length - 1; i >= 0; i--) if (EXOS[i].piste === "reflexes") EXOS.splice(i, 1);
const rank = x => x.id === "bac-a-sable" ? 0 : x.boite ? 1 : x.fiche ? 2 : x.cours ? 3 : 4;
all.map((x, i) => [x, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).forEach(([x]) => EXOS.push(x));
}
