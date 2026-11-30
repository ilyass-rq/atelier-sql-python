/* ==========================================================================
   PISTE « SQL : réflexes » (v41)
   - Jeu de données « bac » : une boutique réaliste avec ses pièges
     (commandes invités à customer_id NULL, pays NULL, clients sans commande,
     prix ex aequo, doublons d'ingestion, connexions en double, passage de mois).
   - Bac à sable libre (id bac-a-sable, libre: true) : rien à corriger.
   - Mini-cours (cours: html, exemple: sql) puis défis chronométrés (chrono en s).
   Chaque entrée : solution (SQLite, sert à calculer l'attendu), solution_pg,
   solution_sf. Vérifier avec reflexes-test.js.
   Concaténé après exos.js (DATASETS et EXOS existent déjà).
   ========================================================================== */
DATASETS.bac = {
  titre: "Boutique : clients, produits, commandes, connexions",
  sql: `
CREATE TABLE customers (
  customer_id  INTEGER PRIMARY KEY,
  name         TEXT NOT NULL,
  country      TEXT,
  signup_date  DATE NOT NULL,
  referred_by  INTEGER
);
INSERT INTO customers VALUES
 (1,'Amina Benali','FR','2025-01-10',NULL),
 (2,'Lucas Martin','FR','2025-02-03',1),
 (3,'Sofia Rossi','BE','2025-02-20',NULL),
 (4,'Youssef Alaoui','MA','2025-03-15',1),
 (5,'Chloé Dubois','FR','2025-04-01',2),
 (6,'Nora El Idrissi','MA','2025-04-18',4),
 (7,'Hugo Lambert','BE','2025-05-09',3),
 (8,'Inès Garcia',NULL,'2025-06-21',NULL),
 (9,'Mehdi Kaci','FR','2025-07-07',5),
 (10,'Léa Fontaine','CH','2025-08-30',NULL),
 (11,'Tom Weber','CH','2025-09-12',10),
 (12,'Sarah Cohen','FR','2025-10-01',9);

CREATE TABLE products (
  product_id  INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  category    TEXT NOT NULL,
  price       NUMERIC(10,2) NOT NULL
);
INSERT INTO products VALUES
 (1,'Casque Pro','Audio',199.00),
 (2,'Enceinte Mini','Audio',59.00),
 (3,'Écouteurs Sport','Audio',89.00),
 (4,'Barre de son','Audio',199.00),
 (5,'Micro USB','Audio',89.00),
 (6,'Portable 14','Informatique',899.00),
 (7,'Écran 27','Informatique',279.00),
 (8,'Clavier Méca','Informatique',119.00),
 (9,'Souris','Informatique',39.00),
 (10,'Lampe LED','Maison',45.00),
 (11,'Cafetière','Maison',129.00),
 (12,'Aspirateur','Maison',249.00),
 (13,'Platine Vinyle','Audio',49.00),
 (14,'Bouilloire','Maison',45.00);

CREATE TABLE orders (
  order_id     INTEGER PRIMARY KEY,
  customer_id  INTEGER,
  order_date   DATE NOT NULL,
  status       TEXT NOT NULL,
  amount       NUMERIC(10,2) NOT NULL
);
INSERT INTO orders VALUES
 (101,1,'2026-01-05','paid',277.00),
 (102,2,'2026-01-06','paid',899.00),
 (103,1,'2026-01-12','paid',59.00),
 (104,3,'2026-01-15','refunded',178.00),
 (105,4,'2026-01-20','paid',398.00),
 (106,NULL,'2026-01-22','paid',129.00),
 (107,1,'2026-02-02','cancelled',49.00),
 (108,5,'2026-02-03','paid',339.00),
 (109,2,'2026-02-10','paid',128.00),
 (110,6,'2026-02-14','paid',938.00),
 (111,7,'2026-02-20','paid',199.00),
 (112,3,'2026-03-01','paid',237.00),
 (113,4,'2026-03-03','refunded',199.00),
 (114,1,'2026-03-09','paid',558.00),
 (115,8,'2026-03-15','cancelled',129.00),
 (116,9,'2026-03-18','paid',183.00),
 (117,5,'2026-03-25','cancelled',59.00),
 (118,2,'2026-04-02','paid',249.00),
 (119,NULL,'2026-04-05','paid',117.00),
 (120,10,'2026-04-11','paid',1098.00),
 (121,6,'2026-04-20','paid',98.00),
 (122,7,'2026-04-28','refunded',119.00),
 (123,9,'2026-05-02','paid',258.00),
 (124,4,'2026-05-10','paid',258.00),
 (125,3,'2026-05-15','cancelled',45.00),
 (126,1,'2026-05-20','paid',89.00),
 (127,10,'2026-05-28','cancelled',39.00),
 (128,2,'2026-06-01','paid',337.00);

CREATE TABLE order_items (
  order_id    INTEGER NOT NULL,
  product_id  INTEGER NOT NULL,
  quantity    INTEGER NOT NULL,
  unit_price  NUMERIC(10,2) NOT NULL
);
INSERT INTO order_items VALUES
 (101,1,1,199.00),(101,9,2,39.00),(102,6,1,899.00),(103,2,1,59.00),(104,3,2,89.00),(105,7,1,279.00),
 (105,8,1,119.00),(106,11,1,129.00),(107,13,1,49.00),(108,12,1,249.00),(108,14,2,45.00),(109,3,1,89.00),
 (109,9,1,39.00),(110,6,1,899.00),(110,9,1,39.00),(111,4,1,199.00),(112,8,1,119.00),(112,2,2,59.00),
 (113,1,1,199.00),(114,7,2,279.00),(115,11,1,129.00),(116,3,1,89.00),(116,13,1,49.00),(116,14,1,45.00),
 (117,2,1,59.00),(118,12,1,249.00),(119,9,3,39.00),(120,6,1,899.00),(120,1,1,199.00),(121,13,2,49.00),
 (122,8,1,119.00),(123,4,1,199.00),(123,2,1,59.00),(124,11,2,129.00),(125,14,1,45.00),(126,3,1,89.00),
 (127,9,1,39.00),(128,1,1,199.00),(128,3,1,89.00),(128,13,1,49.00);

CREATE TABLE orders_raw (
  order_id     INTEGER NOT NULL,
  customer_id  INTEGER,
  status       TEXT NOT NULL,
  amount       NUMERIC(10,2) NOT NULL,
  loaded_at    TIMESTAMP NOT NULL
);
INSERT INTO orders_raw VALUES
 (120,10,'pending',1098.00,'2026-04-11 08:00:00'),
 (120,10,'paid',1098.00,'2026-04-11 09:30:00'),
 (121,6,'paid',98.00,'2026-04-20 10:00:00'),
 (122,7,'paid',119.00,'2026-04-28 14:00:00'),
 (122,7,'refunded',119.00,'2026-05-03 09:00:00'),
 (123,9,'paid',258.00,'2026-05-02 11:00:00'),
 (123,9,'paid',258.00,'2026-05-02 11:00:00'),
 (124,4,'paid',258.00,'2026-05-10 16:00:00'),
 (125,3,'paid',45.00,'2026-05-15 12:00:00'),
 (125,3,'cancelled',45.00,'2026-05-16 08:00:00'),
 (126,1,'paid',89.00,'2026-05-20 18:00:00'),
 (127,10,'pending',39.00,'2026-05-28 07:00:00'),
 (127,10,'cancelled',39.00,'2026-05-29 07:00:00'),
 (128,2,'paid',337.00,'2026-06-01 13:00:00');

CREATE TABLE logins (
  customer_id  INTEGER NOT NULL,
  login_date   DATE NOT NULL
);
INSERT INTO logins VALUES
 (1,'2026-03-01'),(1,'2026-03-02'),(1,'2026-03-02'),(1,'2026-03-03'),(1,'2026-03-05'),(1,'2026-03-06'),(1,'2026-03-10'),
 (2,'2026-03-01'),(2,'2026-03-03'),(2,'2026-03-04'),(2,'2026-03-05'),(2,'2026-03-06'),
 (3,'2026-03-04'),
 (4,'2026-02-27'),(4,'2026-02-28'),(4,'2026-03-01'),(4,'2026-03-02'),
 (6,'2026-03-08'),(6,'2026-03-09'),(6,'2026-03-09');
`};

/* Pièges présents dans la base (affichés dans le bac à sable) */
const BAC_PIEGES = [
  "orders.customer_id vaut NULL pour 2 commandes d'invités (106, 119) : NOT IN casse.",
  "customers.country vaut NULL pour Inès (8). COUNT(country) ≠ COUNT(*).",
  "Tom (11) et Sarah (12) n'ont aucune commande ; Inès (8) n'a qu'une commande annulée.",
  "Prix ex aequo : Casque Pro et Barre de son à 199, Écouteurs et Micro à 89, Lampe et Bouilloire à 45.",
  "Produits jamais vendus : Micro USB (5) et Lampe LED (10).",
  "orders_raw : chaque mise à jour est une nouvelle ligne (pending → paid), plus un doublon exact (123).",
  "logins : connexions en double le même jour (client 1 le 02/03, client 6 le 09/03), série du client 4 à cheval sur février et mars.",
  "order_items : plusieurs lignes par commande. Joindre orders + order_items puis SUM(amount) = fan-out."
];

{
const same = s => ({ solution: s, solution_pg: s, solution_sf: s });
const R = [];

/* ---------- bac à sable ---------- */
R.push({
  id: "bac-a-sable", piste: "reflexes", libre: true,
  titre: "Bac à sable : requêtes libres", niveau: "Libre", notion: "Tout, sans correction",
  dataset: "bac", ordered: false, colonnes: [], indices: [], solution: "", explication: "",
  starter: `-- Bac à sable : tape ce que tu veux, rien n'est corrigé.
-- ⌘ Entrée = exécute la requête sous le curseur.
-- Tables : customers, products, orders, order_items, orders_raw, logins

SELECT *
FROM orders
LIMIT 10;
`
});

/* ---------- mini-cours ---------- */
R.push({
  id: "cours-1-row-number", piste: "reflexes", cours: true,
  titre: "Cours 1 · ROW_NUMBER et ORDER BY", niveau: "Débutant", notion: "ROW_NUMBER, OVER (ORDER BY)",
  dataset: "bac", ordered: false,
  lecon: `<p>Une fonction de fenêtre calcule une valeur <b>pour chaque ligne</b>, sans regrouper les lignes (contrairement à GROUP BY).</p>
<p><code>ROW_NUMBER() OVER (ORDER BY price DESC)</code> : on trie les lignes par prix décroissant, et on les numérote 1, 2, 3…</p>
<p>Le ORDER BY <b>dans</b> le OVER dit dans quel ordre on numérote. Il ne trie pas l'affichage final.</p>`,
  exemple: `SELECT product_id, name, price,
       ROW_NUMBER() OVER (ORDER BY price DESC) AS rn
FROM products;`,
  enonce: `<p>Numérote <b>tous</b> les produits du moins cher (1) au plus cher. À prix égal, le plus petit <code>product_id</code> passe devant.</p>`,
  colonnes: ["product_id", "name", "price", "rn"],
  indices: ["Ici c'est croissant : ORDER BY price (ASC est le défaut).", "Pour départager : ORDER BY price, product_id."],
  ...same(`SELECT product_id, name, price,
       ROW_NUMBER() OVER (ORDER BY price, product_id) AS rn
FROM products;`),
  explication: `<p>Sans départage, deux produits au même prix reçoivent 1 et 2 au hasard : le résultat peut changer d'une exécution à l'autre. Réflexe : toujours ajouter une colonne unique en fin d'ORDER BY quand on utilise ROW_NUMBER.</p>`
});
R.push({
  id: "cours-2-partition", piste: "reflexes", cours: true,
  titre: "Cours 2 · PARTITION BY", niveau: "Débutant", notion: "PARTITION BY",
  dataset: "bac", ordered: false,
  lecon: `<p><code>PARTITION BY category</code> coupe la table en groupes (un par catégorie). Le calcul <b>repart de zéro</b> dans chaque groupe.</p>
<p>Exemple : Audio a 6 produits → rn de 1 à 6. Informatique en a 4 → rn de 1 à 4.</p>
<p>Ordre d'écriture à retenir : <code>OVER (PARTITION BY … ORDER BY …)</code>. D'abord les groupes, puis l'ordre dans le groupe.</p>`,
  exemple: `SELECT category, name, price,
       ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, product_id) AS rn
FROM products
ORDER BY category, rn;`,
  enonce: `<p>Pour chaque client identifié (<code>customer_id</code> non NULL), numérote ses commandes de la plus ancienne (1) à la plus récente.</p>`,
  colonnes: ["customer_id", "order_id", "order_date", "rn"],
  indices: ["Groupe = client, ordre = date.", "WHERE customer_id IS NOT NULL, puis ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date)."],
  ...same(`SELECT customer_id, order_id, order_date,
       ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date) AS rn
FROM orders
WHERE customer_id IS NOT NULL;`),
  explication: `<p>Le WHERE est appliqué avant la fenêtre : les commandes invités sont retirées, puis on numérote. Si tu oublies le WHERE, les 2 commandes à customer_id NULL forment leur propre groupe (NULL est une partition comme une autre).</p>`
});
R.push({
  id: "cours-3-sum-over", piste: "reflexes", cours: true,
  titre: "Cours 3 · SUM OVER : total ou cumul", niveau: "Débutant", notion: "SUM OVER, avec ou sans ORDER BY",
  dataset: "bac", ordered: false,
  lecon: `<p><code>SUM(amount) OVER (PARTITION BY customer_id)</code> sans ORDER BY = le <b>total du client</b>, répété sur chaque ligne.</p>
<p><code>SUM(amount) OVER (PARTITION BY customer_id ORDER BY order_date)</code> avec ORDER BY = un <b>cumul</b> : la somme des lignes déjà vues + celle-ci.</p>
<p>Exemple client 1 (277, 59, 49, 558, 89) : total 1032 sur chaque ligne ; cumul 277, 336, 385, 943, 1032.</p>`,
  exemple: `SELECT customer_id, order_date, amount,
       SUM(amount) OVER (PARTITION BY customer_id) AS total_client,
       SUM(amount) OVER (PARTITION BY customer_id ORDER BY order_date) AS cumul
FROM orders
WHERE customer_id IS NOT NULL
ORDER BY customer_id, order_date;`,
  enonce: `<p>Pour chaque produit : sa catégorie, son prix, et le <b>prix moyen de sa catégorie</b> (arrondi à 2 décimales) sur la même ligne.</p>`,
  colonnes: ["product_id", "category", "price", "prix_moyen_categorie"],
  indices: ["AVG marche aussi en fenêtre : AVG(price) OVER (…).", "Pas d'ORDER BY dans le OVER, sinon tu obtiens une moyenne cumulée."],
  solution: `SELECT product_id, category, price,
       ROUND(AVG(price) OVER (PARTITION BY category), 2) AS prix_moyen_categorie
FROM products;`,
  solution_pg: `SELECT product_id, category, price,
       ROUND(AVG(price) OVER (PARTITION BY category), 2) AS prix_moyen_categorie
FROM products;`,
  solution_sf: `SELECT product_id, category, price,
       ROUND(AVG(price) OVER (PARTITION BY category), 2) AS prix_moyen_categorie
FROM products;`,
  explication: `<p>Avec GROUP BY tu aurais une ligne par catégorie et tu perdrais le détail. La fenêtre garde toutes les lignes et ajoute l'info du groupe.</p>`
});
R.push({
  id: "cours-4-filtrer-fenetre", piste: "reflexes", cours: true,
  titre: "Cours 4 · Filtrer sur rn : CTE ou QUALIFY", niveau: "Débutant", notion: "WHERE vs QUALIFY, CTE",
  dataset: "bac", ordered: false,
  lecon: `<p>Ordre d'exécution : FROM → WHERE → GROUP BY → HAVING → <b>fenêtres</b> → QUALIFY → SELECT → ORDER BY.</p>
<p>Donc <code>WHERE rn = 1</code> dans la même requête est refusé : rn n'existe pas encore au moment du WHERE.</p>
<p>Deux solutions : une CTE (<code>WITH t AS (…) SELECT … FROM t WHERE rn = 1</code>), ou <code>QUALIFY rn = 1</code> en Snowflake. Ici QUALIFY marche aussi en mode PostgreSQL.</p>`,
  exemple: `WITH t AS (
  SELECT category, name, price,
         ROW_NUMBER() OVER (PARTITION BY category ORDER BY price, product_id) AS rn
  FROM products
)
SELECT category, name, price
FROM t
WHERE rn = 1;`,
  enonce: `<p>Le produit <b>le plus cher</b> de chaque catégorie (à prix égal, le plus petit <code>product_id</code>).</p>`,
  colonnes: ["category", "product_id", "name", "price"],
  indices: ["ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, product_id).", "Puis WHERE rn = 1 dans une CTE (ou QUALIFY)."],
  solution: `WITH t AS (
  SELECT category, product_id, name, price,
         ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, product_id) AS rn
  FROM products
)
SELECT category, product_id, name, price
FROM t
WHERE rn = 1;`,
  solution_pg: `WITH t AS (
  SELECT category, product_id, name, price,
         ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, product_id) AS rn
  FROM products
)
SELECT category, product_id, name, price
FROM t
WHERE rn = 1;`,
  solution_sf: `SELECT category, product_id, name, price
FROM products
QUALIFY ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, product_id) = 1;`,
  explication: `<p>C'est LE pattern d'entretien : top 1 par groupe. Top 3 = <code>rn &lt;= 3</code>. Retiens la forme : fenêtre dans la CTE, filtre dehors.</p>`
});
R.push({
  id: "cours-5-jointures", piste: "reflexes", cours: true,
  titre: "Cours 5 · LEFT JOIN et ses pièges", niveau: "Débutant", notion: "LEFT JOIN, ON vs WHERE, COUNT(col)",
  dataset: "bac", ordered: false,
  lecon: `<p><code>customers c LEFT JOIN orders o</code> garde <b>tous</b> les clients. Tom (11) n'a pas de commande : ses colonnes o.* valent NULL.</p>
<p>Piège 1 : <code>WHERE o.status = 'paid'</code> supprime Tom (NULL = 'paid' n'est pas vrai). Le filtre sur la table de droite va dans le <b>ON</b>.</p>
<p>Piège 2 : <code>COUNT(*)</code> compte la ligne de Tom → 1. <code>COUNT(o.order_id)</code> ignore les NULL → 0.</p>`,
  exemple: `SELECT c.customer_id, c.name, o.order_id, o.status
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id
ORDER BY c.customer_id;`,
  enonce: `<p>Tous les clients (les 12) avec leur nombre de commandes <b>payées</b> (<code>status = 'paid'</code>), 0 s'ils n'en ont pas.</p>`,
  colonnes: ["customer_id", "name", "nb_payees"],
  indices: ["LEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = 'paid'.", "COUNT(o.order_id), et GROUP BY c.customer_id, c.name."],
  ...same(`SELECT c.customer_id, c.name, COUNT(o.order_id) AS nb_payees
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.customer_id
 AND o.status = 'paid'
GROUP BY c.customer_id, c.name;`),
  explication: `<p>Test rapide : il faut 12 lignes. Si tu en as 9, le filtre est dans le WHERE. Si Tom a 1, c'est COUNT(*).</p>`
});
R.push({
  id: "cours-6-ilots", piste: "reflexes", cours: true,
  titre: "Cours 6 · Îlots : jour moins rn", niveau: "Débutant", notion: "gaps and islands",
  dataset: "bac", ordered: true,
  lecon: `<p>Jours consécutifs : 1, 2, 3 mars ; rn : 1, 2, 3. Jour − rn : 28 fév, 28 fév, 28 fév → <b>même valeur = même série</b>.</p>
<p>Un trou (5 mars, rn 4) donne 1er mars : nouvelle série.</p>
<p>Étapes, chacune dans sa CTE : 1) jours DISTINCT (doublons !) 2) rn 3) jour − rn = grp 4) GROUP BY grp.</p>`,
  exemple: `WITH j AS (
  SELECT DISTINCT customer_id, login_date
  FROM logins
)
SELECT customer_id, login_date,
       ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY login_date) AS rn
FROM j
ORDER BY customer_id, login_date;`,
  enonce: `<p>Pour le <b>client 1</b> seulement : chaque jour de connexion distinct, son rn, et <code>grp</code> = jour − rn (une date). Trié par jour.</p>
<p>PostgreSQL : <code>login_date - rn::int</code>. Snowflake : <code>DATEADD(day, -rn, login_date)</code>. SQLite : <code>date(login_date, '-' || rn || ' days')</code>.</p>`,
  colonnes: ["login_date", "rn", "grp"],
  indices: ["D'abord SELECT DISTINCT login_date FROM logins WHERE customer_id = 1 dans une CTE.", "Puis rn dans une 2e CTE, puis la soustraction dans le SELECT final."],
  solution: `WITH j AS (
  SELECT DISTINCT login_date FROM logins WHERE customer_id = 1
), n AS (
  SELECT login_date, ROW_NUMBER() OVER (ORDER BY login_date) AS rn
  FROM j
)
SELECT login_date, rn, date(login_date, '-' || rn || ' days') AS grp
FROM n
ORDER BY login_date;`,
  solution_pg: `WITH j AS (
  SELECT DISTINCT login_date FROM logins WHERE customer_id = 1
), n AS (
  SELECT login_date, ROW_NUMBER() OVER (ORDER BY login_date) AS rn
  FROM j
)
SELECT login_date, rn, login_date - rn::int AS grp
FROM n
ORDER BY login_date;`,
  solution_sf: `WITH j AS (
  SELECT DISTINCT login_date FROM logins WHERE customer_id = 1
), n AS (
  SELECT login_date, ROW_NUMBER() OVER (ORDER BY login_date) AS rn
  FROM j
)
SELECT login_date, rn, DATEADD(day, -rn, login_date) AS grp
FROM n
ORDER BY login_date;`,
  explication: `<p>Sans DISTINCT, le 2 mars compte deux fois : rn saute, et la série se coupe en deux. Les 3 groupes du client 1 : 28/02 (1-3 mars), 01/03 (5-6 mars), 04/03 (10 mars).</p>`
});

/* ---------- défis chronométrés ---------- */
R.push({
  id: "defi-count-null", piste: "reflexes", chrono: 90,
  titre: "COUNT(*) vs COUNT(col)", niveau: "Facile", notion: "COUNT, NULL, DISTINCT",
  dataset: "bac", ordered: false,
  enonce: `<p>Une seule ligne : le nombre de clients, le nombre de clients dont le pays est renseigné, le nombre de pays distincts.</p>`,
  colonnes: ["nb_clients", "nb_pays_renseignes", "nb_pays_distincts"],
  indices: ["COUNT(*) compte les lignes, COUNT(country) ignore les NULL.", "COUNT(DISTINCT country)."],
  ...same(`SELECT COUNT(*) AS nb_clients,
       COUNT(country) AS nb_pays_renseignes,
       COUNT(DISTINCT country) AS nb_pays_distincts
FROM customers;`),
  explication: `<p>12, 11, 4. Le NULL d'Inès n'est compté ni par COUNT(country) ni par COUNT(DISTINCT).</p>`
});
R.push({
  id: "defi-derniere-commande", piste: "reflexes", chrono: 150,
  titre: "Dernière commande par client", niveau: "Facile", notion: "ROW_NUMBER DESC, rn = 1",
  dataset: "bac", ordered: false,
  enonce: `<p>Pour chaque client identifié, sa commande la plus récente (tous statuts).</p>`,
  colonnes: ["customer_id", "order_id", "order_date", "amount"],
  indices: ["ORDER BY order_date DESC dans le OVER.", "Filtre rn = 1 hors de la requête qui calcule rn (CTE), ou QUALIFY."],
  solution: `WITH t AS (
  SELECT customer_id, order_id, order_date, amount,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC) AS rn
  FROM orders
  WHERE customer_id IS NOT NULL
)
SELECT customer_id, order_id, order_date, amount
FROM t
WHERE rn = 1;`,
  solution_pg: `WITH t AS (
  SELECT customer_id, order_id, order_date, amount,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC) AS rn
  FROM orders
  WHERE customer_id IS NOT NULL
)
SELECT customer_id, order_id, order_date, amount
FROM t
WHERE rn = 1;`,
  solution_sf: `SELECT customer_id, order_id, order_date, amount
FROM orders
WHERE customer_id IS NOT NULL
QUALIFY ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC) = 1;`,
  explication: `<p>10 lignes. DESC oublié = première commande au lieu de la dernière. Erreur fréquente : MAX(order_date) avec GROUP BY donne la date, mais pas l'order_id ni le montant qui vont avec.</p>`
});
R.push({
  id: "defi-trois-rangs", piste: "reflexes", chrono: 150,
  titre: "ROW_NUMBER, RANK, DENSE_RANK côte à côte", niveau: "Facile", notion: "RANK, DENSE_RANK, ex aequo",
  dataset: "bac", ordered: true,
  enonce: `<p>Catégorie <code>Audio</code>, du plus cher au moins cher : <code>rn</code> (ROW_NUMBER, à prix égal le plus petit product_id d'abord), <code>rk</code> (RANK), <code>drk</code> (DENSE_RANK). Trie le résultat par prix décroissant puis product_id.</p>`,
  colonnes: ["product_id", "name", "price", "rn", "rk", "drk"],
  indices: ["Pas de PARTITION BY : le WHERE garde déjà une seule catégorie.", "Trois OVER (ORDER BY price DESC …), et un ORDER BY final."],
  ...same(`SELECT product_id, name, price,
       ROW_NUMBER() OVER (ORDER BY price DESC, product_id) AS rn,
       RANK()       OVER (ORDER BY price DESC) AS rk,
       DENSE_RANK() OVER (ORDER BY price DESC) AS drk
FROM products
WHERE category = 'Audio'
ORDER BY price DESC, product_id;`),
  explication: `<p>Prix 199, 199, 89, 89, 59, 49 → rn 1 2 3 4 5 6 ; rk 1 1 3 3 5 6 (saute) ; drk 1 1 2 2 3 4 (ne saute pas).</p>`
});
R.push({
  id: "defi-top3-strict", piste: "reflexes", chrono: 180,
  titre: "Top 3 par catégorie (exactement 3)", niveau: "Moyen", notion: "top N par groupe, ROW_NUMBER",
  dataset: "bac", ordered: false,
  enonce: `<p>Les 3 produits les plus chers de chaque catégorie, <b>exactement 3</b> par catégorie : à prix égal, le plus petit <code>product_id</code> passe devant.</p>`,
  colonnes: ["category", "product_id", "name", "price"],
  indices: ["Exactement 3 même avec des ex aequo : ROW_NUMBER, pas RANK.", "PARTITION BY category ORDER BY price DESC, product_id, puis rn <= 3."],
  solution: `WITH t AS (
  SELECT category, product_id, name, price,
         ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, product_id) AS rn
  FROM products
)
SELECT category, product_id, name, price
FROM t
WHERE rn <= 3;`,
  solution_pg: `WITH t AS (
  SELECT category, product_id, name, price,
         ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, product_id) AS rn
  FROM products
)
SELECT category, product_id, name, price
FROM t
WHERE rn <= 3;`,
  solution_sf: `SELECT category, product_id, name, price
FROM products
QUALIFY ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC, product_id) <= 3;`,
  explication: `<p>9 lignes. Maison : Aspirateur, Cafetière, puis Lampe (10) et pas Bouilloire (14), même prix mais id plus grand.</p>`
});
R.push({
  id: "defi-top3-prix", piste: "reflexes", chrono: 180,
  titre: "Top 3 des prix, ex aequo inclus", niveau: "Moyen", notion: "DENSE_RANK",
  dataset: "bac", ordered: false,
  enonce: `<p>Les produits dont le prix fait partie des <b>3 prix distincts les plus élevés</b> de leur catégorie. Tous les ex aequo sont gardés.</p>`,
  colonnes: ["category", "product_id", "name", "price"],
  indices: ["« 3 prix distincts » : 199, 89, 59 comptent pour 3 même s'il y a 5 produits.", "DENSE_RANK() … <= 3."],
  solution: `WITH t AS (
  SELECT category, product_id, name, price,
         DENSE_RANK() OVER (PARTITION BY category ORDER BY price DESC) AS drk
  FROM products
)
SELECT category, product_id, name, price
FROM t
WHERE drk <= 3;`,
  solution_pg: `WITH t AS (
  SELECT category, product_id, name, price,
         DENSE_RANK() OVER (PARTITION BY category ORDER BY price DESC) AS drk
  FROM products
)
SELECT category, product_id, name, price
FROM t
WHERE drk <= 3;`,
  solution_sf: `SELECT category, product_id, name, price
FROM products
QUALIFY DENSE_RANK() OVER (PARTITION BY category ORDER BY price DESC) <= 3;`,
  explication: `<p>Audio : 5 produits (199, 199, 89, 89, 59). RANK &lt;= 3 en donnerait 4, ROW_NUMBER 3. Lis bien l'énoncé : « exactement N » = ROW_NUMBER, « N premiers prix » = DENSE_RANK.</p>`
});
R.push({
  id: "defi-cumul", piste: "reflexes", chrono: 180,
  titre: "CA cumulé par client", niveau: "Moyen", notion: "SUM OVER ORDER BY",
  dataset: "bac", ordered: false,
  enonce: `<p>Commandes <b>payées</b> des clients identifiés : pour chacune, le montant et le CA cumulé du client à cette date.</p>`,
  colonnes: ["customer_id", "order_date", "amount", "cumul"],
  indices: ["WHERE status = 'paid' AND customer_id IS NOT NULL.", "SUM(amount) OVER (PARTITION BY customer_id ORDER BY order_date)."],
  ...same(`SELECT customer_id, order_date, amount,
       SUM(amount) OVER (PARTITION BY customer_id ORDER BY order_date) AS cumul
FROM orders
WHERE status = 'paid' AND customer_id IS NOT NULL;`),
  explication: `<p>Client 1 : 277, 336, 894, 983. Sans ORDER BY dans le OVER, tu aurais 983 sur chaque ligne (le total).</p>`
});
R.push({
  id: "defi-ecart-jours", piste: "reflexes", chrono: 180,
  titre: "Jours depuis la commande précédente", niveau: "Moyen", notion: "LAG, écart de dates",
  dataset: "bac", ordered: false,
  enonce: `<p>Toutes les commandes des clients identifiés, avec le nombre de jours depuis la commande précédente du même client (NULL pour la première).</p>
<p>PostgreSQL : date − date = entier. Snowflake : <code>DATEDIFF(day, a, b)</code>. SQLite : <code>julianday(b) - julianday(a)</code>.</p>`,
  colonnes: ["customer_id", "order_id", "order_date", "jours"],
  indices: ["LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) = la date précédente.", "Puis order_date − cette valeur."],
  solution: `SELECT customer_id, order_id, order_date,
       CAST(julianday(order_date)
          - julianday(LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date)) AS INTEGER) AS jours
FROM orders
WHERE customer_id IS NOT NULL;`,
  solution_pg: `SELECT customer_id, order_id, order_date,
       order_date - LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS jours
FROM orders
WHERE customer_id IS NOT NULL;`,
  solution_sf: `SELECT customer_id, order_id, order_date,
       DATEDIFF(day, LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date), order_date) AS jours
FROM orders
WHERE customer_id IS NOT NULL;`,
  explication: `<p>Client 1 : NULL, 7, 21, 35, 72. LAG sans PARTITION BY prendrait la commande d'un autre client.</p>`
});
R.push({
  id: "defi-part-pays", piste: "reflexes", chrono: 240,
  titre: "Part du client dans le CA de son pays", niveau: "Moyen", notion: "agrégat puis SUM OVER (PARTITION BY)",
  dataset: "bac", ordered: false,
  enonce: `<p>CA payé par client (clients avec pays et au moins une commande payée), le CA total de son pays, et sa part en % arrondie à 1 décimale.</p>`,
  colonnes: ["country", "customer_id", "ca", "ca_pays", "part_pct"],
  indices: ["1re CTE : JOIN + WHERE paid + GROUP BY client → ca.", "Puis SUM(ca) OVER (PARTITION BY country), et ROUND(100.0 * ca / ca_pays, 1)."],
  ...same(`WITH ca AS (
  SELECT c.country, c.customer_id, SUM(o.amount) AS ca
  FROM customers c
  JOIN orders o ON o.customer_id = c.customer_id
  WHERE o.status = 'paid' AND c.country IS NOT NULL
  GROUP BY c.country, c.customer_id
), t AS (
  SELECT country, customer_id, ca,
         SUM(ca) OVER (PARTITION BY country) AS ca_pays
  FROM ca
)
SELECT country, customer_id, ca, ca_pays,
       ROUND(100.0 * ca / ca_pays, 1) AS part_pct
FROM t;`),
  explication: `<p>FR : 1613 + 983 + 441 + 339 = 3376 ; Lucas 47,8 %. Les parts d'un pays font 100 %. Une fenêtre peut aussi s'écrire directement sur un agrégat : <code>SUM(SUM(o.amount)) OVER (PARTITION BY c.country)</code>.</p>`
});
R.push({
  id: "defi-top2-pays", piste: "reflexes", chrono: 300,
  titre: "Top 2 clients par pays", niveau: "Difficile", notion: "GROUP BY puis ROW_NUMBER",
  dataset: "bac", ordered: false,
  enonce: `<p>Les 2 meilleurs clients de chaque pays par CA payé (pays renseigné). Donne le rang (1 ou 2).</p>`,
  colonnes: ["country", "customer_id", "name", "ca", "rang"],
  indices: ["D'abord le CA par client (CTE), ensuite le rang : on ne classe pas avant d'avoir agrégé.", "ROW_NUMBER() OVER (PARTITION BY country ORDER BY ca DESC), puis rang <= 2."],
  solution: `WITH ca AS (
  SELECT c.country, c.customer_id, c.name, SUM(o.amount) AS ca
  FROM customers c
  JOIN orders o ON o.customer_id = c.customer_id
  WHERE o.status = 'paid' AND c.country IS NOT NULL
  GROUP BY c.country, c.customer_id, c.name
), r AS (
  SELECT country, customer_id, name, ca,
         ROW_NUMBER() OVER (PARTITION BY country ORDER BY ca DESC) AS rang
  FROM ca
)
SELECT country, customer_id, name, ca, rang
FROM r
WHERE rang <= 2;`,
  solution_pg: `WITH ca AS (
  SELECT c.country, c.customer_id, c.name, SUM(o.amount) AS ca
  FROM customers c
  JOIN orders o ON o.customer_id = c.customer_id
  WHERE o.status = 'paid' AND c.country IS NOT NULL
  GROUP BY c.country, c.customer_id, c.name
), r AS (
  SELECT country, customer_id, name, ca,
         ROW_NUMBER() OVER (PARTITION BY country ORDER BY ca DESC) AS rang
  FROM ca
)
SELECT country, customer_id, name, ca, rang
FROM r
WHERE rang <= 2;`,
  solution_sf: `SELECT c.country, c.customer_id, c.name, SUM(o.amount) AS ca,
       ROW_NUMBER() OVER (PARTITION BY c.country ORDER BY SUM(o.amount) DESC) AS rang
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
WHERE o.status = 'paid' AND c.country IS NOT NULL
GROUP BY c.country, c.customer_id, c.name
QUALIFY rang <= 2;`,
  explication: `<p>7 lignes (BE 2, CH 1, FR 2, MA 2). La Suisse n'a qu'un client payant : top 2 peut rendre moins de 2 lignes.</p>`
});
R.push({
  id: "defi-dedoublonner", piste: "reflexes", chrono: 180,
  titre: "Dédoublonner une table d'ingestion", niveau: "Moyen", notion: "ROW_NUMBER par clé, dernière version",
  dataset: "bac", ordered: false,
  enonce: `<p><code>orders_raw</code> reçoit une nouvelle ligne à chaque changement de statut. Garde <b>une ligne par commande</b> : la plus récente (<code>loaded_at</code>).</p>`,
  colonnes: ["order_id", "customer_id", "status", "amount", "loaded_at"],
  indices: ["DISTINCT ne suffit pas : pending et paid sont deux lignes différentes.", "ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY loaded_at DESC) = 1."],
  solution: `WITH t AS (
  SELECT order_id, customer_id, status, amount, loaded_at,
         ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY loaded_at DESC) AS rn
  FROM orders_raw
)
SELECT order_id, customer_id, status, amount, loaded_at
FROM t
WHERE rn = 1;`,
  solution_pg: `WITH t AS (
  SELECT order_id, customer_id, status, amount, loaded_at,
         ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY loaded_at DESC) AS rn
  FROM orders_raw
)
SELECT order_id, customer_id, status, amount, loaded_at
FROM t
WHERE rn = 1;`,
  solution_sf: `SELECT order_id, customer_id, status, amount, loaded_at
FROM orders_raw
QUALIFY ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY loaded_at DESC) = 1;`,
  explication: `<p>9 lignes (120 à 128). 120 = paid, 122 = refunded, 125 et 127 = cancelled. Le doublon exact de 123 disparaît aussi.</p>`
});
R.push({
  id: "defi-not-in-null", piste: "reflexes", chrono: 150,
  titre: "Clients sans commande (piège NOT IN)", niveau: "Facile", notion: "NOT EXISTS, NULL",
  dataset: "bac", ordered: false,
  enonce: `<p>Les clients qui n'ont <b>jamais</b> passé de commande (tous statuts confondus). Essaie d'abord avec NOT IN, regarde ce qui se passe.</p>`,
  colonnes: ["customer_id", "name"],
  indices: ["orders.customer_id contient des NULL : x NOT IN (1, 2, NULL) n'est jamais vrai.", "NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id), ou LEFT JOIN … WHERE o.order_id IS NULL."],
  ...same(`SELECT c.customer_id, c.name
FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id
);`),
  explication: `<p>Tom et Sarah. NOT IN renvoie 0 ligne : « 11 différent de NULL ? » SQL ne sait pas, donc la ligne n'est pas gardée. Réflexe : NOT EXISTS, toujours.</p>`
});
R.push({
  id: "defi-left-join-where", piste: "reflexes", chrono: 180,
  titre: "LEFT JOIN + filtre : ON ou WHERE ?", niveau: "Moyen", notion: "LEFT JOIN, filtre dans ON, COALESCE",
  dataset: "bac", ordered: false,
  enonce: `<p>Tous les clients avec leur CA <b>payé</b> (somme des amount des commandes paid). 0 pour ceux qui n'ont rien payé (pas NULL).</p>`,
  colonnes: ["customer_id", "name", "ca_paye"],
  indices: ["Le filtre status = 'paid' va dans le ON du LEFT JOIN.", "COALESCE(SUM(o.amount), 0)."],
  ...same(`SELECT c.customer_id, c.name, COALESCE(SUM(o.amount), 0) AS ca_paye
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.customer_id
 AND o.status = 'paid'
GROUP BY c.customer_id, c.name;`),
  explication: `<p>12 lignes, dont Inès, Tom et Sarah à 0. Avec le filtre dans le WHERE, ces 3 clients disparaissent : le LEFT JOIN redevient un INNER JOIN.</p>`
});
R.push({
  id: "defi-jamais-vendus", piste: "reflexes", chrono: 120,
  titre: "Produits jamais vendus", niveau: "Facile", notion: "anti-jointure",
  dataset: "bac", ordered: false,
  enonce: `<p>Les produits qui n'apparaissent dans aucune ligne de <code>order_items</code>.</p>`,
  colonnes: ["product_id", "name"],
  indices: ["LEFT JOIN order_items i ON … WHERE i.product_id IS NULL.", "Ou NOT EXISTS."],
  ...same(`SELECT p.product_id, p.name
FROM products p
LEFT JOIN order_items i ON i.product_id = p.product_id
WHERE i.product_id IS NULL;`),
  explication: `<p>Micro USB et Lampe LED. Ici le WHERE … IS NULL est voulu : on garde justement les lignes sans correspondance.</p>`
});
R.push({
  id: "defi-fan-out", piste: "reflexes", chrono: 240,
  titre: "Fan-out : CA et nombre d'articles", niveau: "Difficile", notion: "pré-agréger avant de joindre",
  dataset: "bac", ordered: false,
  enonce: `<p>Pour chaque client identifié ayant des commandes payées : le CA payé (somme des <code>orders.amount</code>) et le nombre d'articles achetés (somme des <code>quantity</code> de ces commandes).</p>`,
  colonnes: ["customer_id", "ca", "nb_articles"],
  indices: ["Joindre orders et order_items duplique chaque commande autant de fois qu'elle a de lignes : SUM(o.amount) gonfle.", "CTE : SUM(quantity) par order_id d'abord, puis la jointure (1 ligne par commande)."],
  ...same(`WITH art AS (
  SELECT order_id, SUM(quantity) AS nb
  FROM order_items
  GROUP BY order_id
)
SELECT o.customer_id, SUM(o.amount) AS ca, SUM(a.nb) AS nb_articles
FROM orders o
JOIN art a ON a.order_id = o.order_id
WHERE o.status = 'paid' AND o.customer_id IS NOT NULL
GROUP BY o.customer_id;`),
  explication: `<p>Client 1 : 983 et 7 articles. Version naïve : 1260, car la commande 101 (2 lignes) compte 277 deux fois. Changer le type de jointure ne corrige rien : il faut ramener chaque côté à 1 ligne par clé avant de joindre.</p>`
});
R.push({
  id: "defi-series", piste: "reflexes", chrono: 300,
  titre: "Séries de jours de connexion", niveau: "Difficile", notion: "îlots, DISTINCT, jour − rn",
  dataset: "bac", ordered: false,
  enonce: `<p>Pour chaque client, chaque série de jours de connexion consécutifs : début, fin, nombre de jours. Attention aux connexions en double le même jour.</p>`,
  colonnes: ["customer_id", "debut", "fin", "nb_jours"],
  indices: ["CTE 1 : SELECT DISTINCT customer_id, login_date. CTE 2 : rn par client.", "CTE 3 : grp = login_date − rn. Final : GROUP BY customer_id, grp avec MIN, MAX, COUNT(*)."],
  solution: `WITH j AS (
  SELECT DISTINCT customer_id, login_date FROM logins
), n AS (
  SELECT customer_id, login_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY login_date) AS rn
  FROM j
), g AS (
  SELECT customer_id, login_date, date(login_date, '-' || rn || ' days') AS grp
  FROM n
)
SELECT customer_id, MIN(login_date) AS debut, MAX(login_date) AS fin, COUNT(*) AS nb_jours
FROM g
GROUP BY customer_id, grp;`,
  solution_pg: `WITH j AS (
  SELECT DISTINCT customer_id, login_date FROM logins
), n AS (
  SELECT customer_id, login_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY login_date) AS rn
  FROM j
), g AS (
  SELECT customer_id, login_date, login_date - rn::int AS grp
  FROM n
)
SELECT customer_id, MIN(login_date) AS debut, MAX(login_date) AS fin, COUNT(*) AS nb_jours
FROM g
GROUP BY customer_id, grp;`,
  solution_sf: `WITH j AS (
  SELECT DISTINCT customer_id, login_date FROM logins
), n AS (
  SELECT customer_id, login_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY login_date) AS rn
  FROM j
), g AS (
  SELECT customer_id, login_date, DATEADD(day, -rn, login_date) AS grp
  FROM n
)
SELECT customer_id, MIN(login_date) AS debut, MAX(login_date) AS fin, COUNT(*) AS nb_jours
FROM g
GROUP BY customer_id, grp;`,
  explication: `<p>8 séries. Le client 4 fait une série de 4 jours du 27/02 au 02/03 : la méthode jour − rn passe le changement de mois, contrairement à un calcul sur le numéro du jour.</p>`
});
R.push({
  id: "defi-plus-longue-serie", piste: "reflexes", chrono: 300,
  titre: "Plus longue série par client", niveau: "Difficile", notion: "îlots + top 1 par groupe",
  dataset: "bac", ordered: false,
  enonce: `<p>Pour chaque client, sa plus longue série de jours de connexion consécutifs. En cas d'égalité, la plus récente.</p>`,
  colonnes: ["customer_id", "debut", "fin", "nb_jours"],
  indices: ["Reprends le défi « Séries » dans une CTE.", "Puis ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY nb_jours DESC, fin DESC) = 1."],
  solution: `WITH j AS (
  SELECT DISTINCT customer_id, login_date FROM logins
), n AS (
  SELECT customer_id, login_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY login_date) AS rn
  FROM j
), s AS (
  SELECT customer_id, MIN(login_date) AS debut, MAX(login_date) AS fin, COUNT(*) AS nb_jours
  FROM n
  GROUP BY customer_id, date(login_date, '-' || rn || ' days')
), r AS (
  SELECT customer_id, debut, fin, nb_jours,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY nb_jours DESC, fin DESC) AS k
  FROM s
)
SELECT customer_id, debut, fin, nb_jours
FROM r
WHERE k = 1;`,
  solution_pg: `WITH j AS (
  SELECT DISTINCT customer_id, login_date FROM logins
), n AS (
  SELECT customer_id, login_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY login_date) AS rn
  FROM j
), s AS (
  SELECT customer_id, MIN(login_date) AS debut, MAX(login_date) AS fin, COUNT(*) AS nb_jours
  FROM n
  GROUP BY customer_id, login_date - rn::int
), r AS (
  SELECT customer_id, debut, fin, nb_jours,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY nb_jours DESC, fin DESC) AS k
  FROM s
)
SELECT customer_id, debut, fin, nb_jours
FROM r
WHERE k = 1;`,
  solution_sf: `WITH j AS (
  SELECT DISTINCT customer_id, login_date FROM logins
), n AS (
  SELECT customer_id, login_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY login_date) AS rn
  FROM j
), s AS (
  SELECT customer_id, MIN(login_date) AS debut, MAX(login_date) AS fin, COUNT(*) AS nb_jours
  FROM n
  GROUP BY customer_id, DATEADD(day, -rn, login_date)
)
SELECT customer_id, debut, fin, nb_jours
FROM s
QUALIFY ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY nb_jours DESC, fin DESC) = 1;`,
  explication: `<p>5 lignes : client 1 = 3 jours (1-3 mars), client 2 = 4, client 3 = 1, client 4 = 4, client 6 = 2. Deux fenêtres à deux étages : rn pour les îlots, puis un top 1 sur les séries.</p>`
});

EXOS.push(...R);
}
