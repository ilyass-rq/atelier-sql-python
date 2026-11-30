/* ==========================================================================
   JEUX DE DONNÉES
   Pour en ajouter un : une clé, un titre, et le SQL qui crée + remplit les
   tables. La base est recréée à chaque exécution : les INSERT/UPDATE/DROP
   lancés pendant un essai ne cassent rien.
   ========================================================================== */
const DATASETS = {
  rh: {
    titre: "RH : employés et départements",
    sql: `
CREATE TABLE departments (
  department_id   INTEGER PRIMARY KEY,
  department_name TEXT NOT NULL
);
INSERT INTO departments VALUES
 (1,'Engineering'),(2,'Sales'),(3,'Marketing'),(4,'Finance'),(5,'Legal'),(6,'Data');

CREATE TABLE employees (
  employee_id   INTEGER PRIMARY KEY,
  name          TEXT NOT NULL,
  department_id INTEGER REFERENCES departments(department_id),
  manager_id    INTEGER REFERENCES employees(employee_id),
  salary        INTEGER NOT NULL,
  hire_date     TEXT NOT NULL
);
INSERT INTO employees VALUES
 (1 ,'Sophie Martin'  ,1   ,NULL,9500,'2015-03-01'),
 (2 ,'Karim Benali'   ,1   ,1   ,7200,'2017-06-12'),
 (3 ,'Léa Dubois'     ,1   ,2   ,7200,'2019-01-07'),
 (4 ,'Hugo Petit'     ,1   ,3   ,5800,'2021-09-20'),
 (5 ,'Nadia Haddad'   ,2   ,1   ,6800,'2016-11-03'),
 (6 ,'Thomas Roux'    ,2   ,5   ,6900,'2020-02-14'),
 (7 ,'Inès Moreau'    ,2   ,5   ,4500,'2022-05-30'),
 (8 ,'Yanis Lefebvre' ,2   ,5   ,4500,'2023-01-09'),
 (9 ,'Camille Garnier',3   ,1   ,6100,'2018-04-23'),
 (10,'Mehdi Fontaine' ,3   ,9   ,6100,'2021-07-01'),
 (11,'Julie Chevalier',3   ,9   ,6000,'2022-10-17'),
 (12,'Paul Lambert'   ,4   ,1   ,8000,'2016-08-08'),
 (13,'Sarah Bonnet'   ,NULL,1   ,5000,'2024-02-01'),
 (14,'Omar Girard'    ,1   ,2   ,7200,'2024-06-03'),
 (15,'Lucas Mercier'  ,2   ,6   ,7000,'2025-01-13');
`},
  commandes: {
    titre: "E-commerce : clients et commandes",
    sql: `
CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  city        TEXT
);
INSERT INTO customers VALUES
 (1,'Alice','Paris'),(2,'Bruno','Lyon'),(3,'Chloé','Lille'),(4,'David','Nantes'),
 (5,'Emma','Paris'),(6,'Farid','Marseille'),(7,'Gaëlle','Bordeaux'),(8,'Hamza','Toulouse');

CREATE TABLE orders (
  order_id    INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(customer_id),
  order_date  TEXT NOT NULL,   -- 'YYYY-MM-DD'
  amount      REAL NOT NULL
);
INSERT INTO orders VALUES
 (101,1,'2025-11-14', 89.90),
 (102,1,'2025-12-02',120.00),
 (103,1,'2026-01-20', 45.50),
 (104,2,'2026-01-05', 60.00),
 (105,2,'2026-02-11', 75.00),
 (106,2,'2026-04-03', 30.00),
 (107,2,'2026-05-18', 99.99),
 (108,3,'2026-02-01', 15.00),
 (109,3,'2026-02-27', 42.00),
 (110,3,'2026-03-15', 18.00),
 (111,3,'2026-04-30', 64.00),
 (112,4,'2026-03-02',250.00),
 (113,4,'2026-03-02', 19.90),
 (114,4,'2026-03-28', 80.00),
 (115,5,'2025-06-10', 33.00),
 (116,5,'2025-07-21', 27.00),
 (117,5,'2026-08-09', 51.00),
 (118,6,'2026-06-06',140.00),
 (119,7,'2026-05-03', 22.00),
 (120,7,'2026-06-14', 38.00),
 (121,7,'2026-07-01', 41.00),
 (122,7,'2026-08-25', 12.50);
`},
  connexions: {
    titre: "Appli : utilisateurs et connexions",
    sql: `
CREATE TABLE users (
  user_id  INTEGER PRIMARY KEY,
  username TEXT NOT NULL
);
INSERT INTO users VALUES
 (1,'nadia'),(2,'tom'),(3,'lina'),(4,'karim'),(5,'zoe'),(6,'max'),(7,'sam');

CREATE TABLE logins (
  login_id INTEGER PRIMARY KEY,
  user_id  INTEGER NOT NULL REFERENCES users(user_id),
  login_ts TEXT NOT NULL   -- 'YYYY-MM-DD HH:MM:SS'
);
INSERT INTO logins (user_id, login_ts) VALUES
 (1,'2026-01-30 08:10:00'),(1,'2026-01-31 09:00:00'),(1,'2026-01-31 21:15:00'),(1,'2026-02-01 07:45:00'),
 (1,'2026-02-02 12:00:00'),(1,'2026-02-10 18:30:00'),(1,'2026-02-11 08:05:00'),
 (2,'2025-12-30 10:00:00'),(2,'2025-12-31 23:50:00'),(2,'2026-01-01 00:10:00'),
 (2,'2026-03-10 09:00:00'),(2,'2026-03-11 09:00:00'),(2,'2026-03-12 09:00:00'),
 (3,'2024-02-27 14:00:00'),(3,'2024-02-28 14:00:00'),(3,'2024-02-29 14:00:00'),(3,'2024-03-01 14:00:00'),(3,'2024-03-03 14:00:00'),
 (4,'2026-05-01 08:00:00'),(4,'2026-05-02 08:00:00'),(4,'2026-05-04 08:00:00'),(4,'2026-05-05 08:00:00'),
 (5,'2026-06-01 08:00:00'),(5,'2026-06-01 12:00:00'),(5,'2026-06-01 19:00:00'),(5,'2026-06-02 08:00:00'),
 (7,'2026-07-01 07:00:00'),(7,'2026-07-02 07:00:00'),(7,'2026-07-03 07:00:00'),
 (7,'2026-07-10 07:00:00'),(7,'2026-07-11 07:00:00'),(7,'2026-07-12 07:00:00'),(7,'2026-07-13 07:00:00'),
 (7,'2026-07-14 07:00:00'),(7,'2026-07-15 07:00:00'),(7,'2026-07-16 07:00:00');
`},
  supercloud: {
    titre: "Cloud : contrats et produits",
    sql: `
CREATE TABLE products (
  product_id       INTEGER PRIMARY KEY,
  product_category TEXT NOT NULL,
  product_name     TEXT NOT NULL
);
INSERT INTO products VALUES
 (1,'Analytics' ,'Azure Databricks'),
 (2,'Analytics' ,'Azure Stream Analytics'),
 (3,'Containers','Azure Kubernetes Service'),
 (4,'Containers','Azure Container Instances'),
 (5,'Compute'   ,'Azure Functions'),
 (6,'Compute'   ,'Azure Virtual Machines');

CREATE TABLE customer_contracts (
  customer_id INTEGER NOT NULL,
  product_id  INTEGER NOT NULL REFERENCES products(product_id),
  amount      INTEGER NOT NULL
);
INSERT INTO customer_contracts VALUES
 (1,1,1000),(1,3,2000),(1,5,1500),
 (2,1,3000),(2,2,1200),(2,3,800),(2,4,900),
 (3,1,500),(3,3,700),(3,5,400),(3,6,650),
 (4,5,300),(4,5,300),(4,6,1100),(4,6,900),(4,6,200),
 (5,2,2500),(5,4,1800),(5,6,600),
 (6,1,4000),(6,3,4000);
`}
};

/* Version PostgreSQL des jeux de données : vrais types date / horodatage / numeric. */
function pgDatasetSql(sql) {
  return sql
    .replace(/\b(hire_date|order_date)(\s+)TEXT\b/g, "$1$2DATE")
    .replace(/\blogin_ts(\s+)TEXT\b/g, "login_ts$1TIMESTAMP")
    .replace(/\bamount(\s+)REAL\b/g, "amount$1NUMERIC(10,2)")
    .replace(/\blogin_id INTEGER PRIMARY KEY\b/, "login_id INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY");
}

/* ==========================================================================
   EXERCICES
   Pour en ajouter un, copier un bloc et changer :
     id        identifiant unique et stable (la progression y est attachée)
     dataset   clé de DATASETS
     ordered   true seulement si l'énoncé impose un ORDER BY
     solution  requête de référence (vérifiée sous SQLite)
   ========================================================================== */
const EXOS = [
{
  id: "dept-effectifs",
  titre: "Effectifs par département",
  niveau: "Facile",
  notion: "LEFT JOIN, COALESCE",
  dataset: "rh",
  ordered: false,
  enonce: `<p>La DRH veut, pour <strong>chaque département</strong>, le nombre d'employés et la masse salariale (somme des salaires).</p>
<p>Les départements qui n'ont <strong>aucun employé</strong> doivent apparaître avec <code>0</code> et <code>0</code> (pas <code>NULL</code>). Les employés sans département ne sont pas comptés.</p>`,
  colonnes: ["department_name", "nb_employes", "masse_salariale"],
  indices: [
    "Partez de departments, pas de employees : c'est lui qui doit garder toutes ses lignes.",
    "COUNT(*) compte la ligne vide produite par le LEFT JOIN. Comptez une colonne de employees à la place.",
    "SUM sur zéro ligne renvoie NULL : COALESCE(SUM(...), 0)."
  ],
  solution: `SELECT d.department_name,
       COUNT(e.employee_id)        AS nb_employes,
       COALESCE(SUM(e.salary), 0)  AS masse_salariale
FROM departments d
LEFT JOIN employees e ON e.department_id = d.department_id
GROUP BY d.department_id, d.department_name;`,
  explication: `<h4>Ce qui est testé</h4>
<p><strong>LEFT JOIN</strong> : garde toutes les lignes de la table de gauche ; quand rien ne correspond à droite, les colonnes de droite valent <code>NULL</code>. Ici Legal et Data n'ont personne : sans LEFT JOIN, ils disparaissent.</p>
<h4>Les trois pièges</h4>
<ul>
<li><strong>COUNT(*) vs COUNT(col)</strong> : pour Legal, le LEFT JOIN produit une ligne <code>('Legal', NULL, NULL…)</code>. <code>COUNT(*)</code> la compte (résultat 1, faux), <code>COUNT(e.employee_id)</code> ignore le NULL (résultat 0).</li>
<li><strong>SUM sur rien = NULL</strong>, pas 0. D'où <code>COALESCE(SUM(e.salary), 0)</code>.</li>
<li><strong>Un filtre sur la table de droite dans le WHERE</strong> (ex. <code>WHERE e.salary > 0</code>) élimine les lignes NULL et transforme le LEFT JOIN en INNER JOIN. Un tel filtre se met dans le <code>ON</code>.</li>
</ul>
<h4>Réflexe senior</h4>
<p>Grouper par la clé (<code>department_id</code>) en plus du libellé : deux départements peuvent porter le même nom. Et annoncer à voix haute « je pars de la table qui doit être exhaustive ».</p>
<h4>PostgreSQL / Snowflake</h4>
<p>Identique. Snowflake accepte aussi <code>ZEROIFNULL(SUM(...))</code>.</p>`
},
{
  id: "dept-having",
  titre: "Départements bien payés",
  niveau: "Facile",
  notion: "GROUP BY, HAVING",
  dataset: "rh",
  ordered: false,
  enonce: `<p>Listez les départements dont le <strong>salaire moyen dépasse 6 000</strong> et qui comptent <strong>au moins 3 employés</strong>.</p>
<p>Affichez le nom du département, le nombre d'employés et le salaire moyen arrondi à 2 décimales.</p>`,
  colonnes: ["department_name", "nb_employes", "salaire_moyen"],
  indices: [
    "WHERE filtre les lignes avant le GROUP BY ; une condition sur AVG ou COUNT va dans HAVING.",
    "Les deux conditions vont dans le même HAVING, reliées par AND.",
    "ROUND(AVG(e.salary), 2)."
  ],
  solution: `SELECT d.department_name,
       COUNT(*)                 AS nb_employes,
       ROUND(AVG(e.salary), 2)  AS salaire_moyen
FROM employees e
JOIN departments d ON d.department_id = e.department_id
GROUP BY d.department_id, d.department_name
HAVING AVG(e.salary) > 6000
   AND COUNT(*) >= 3;`,
  explication: `<h4>Ce qui est testé</h4>
<p><strong>Ordre logique d'exécution</strong> : FROM / JOIN → WHERE → GROUP BY → HAVING → fenêtres → SELECT → DISTINCT → ORDER BY → LIMIT. <code>WHERE</code> voit des lignes, <code>HAVING</code> voit des groupes. <code>WHERE AVG(salary) > 6000</code> est une erreur : l'agrégat n'existe pas encore.</p>
<h4>Les cas limites des données</h4>
<ul>
<li>Finance : moyenne 8 000 mais 1 seul employé → exclu par <code>COUNT(*) >= 3</code>.</li>
<li>Sales : moyenne 5 940, juste sous le seuil → exclu.</li>
<li>Marketing : 6 066,67 → inclus de justesse.</li>
</ul>
<h4>Réflexe senior</h4>
<p>Filtrer dans <code>HAVING</code> sur l'agrégat brut (<code>AVG(e.salary)</code>), pas sur la valeur arrondie : arrondir avant de comparer peut faire basculer une valeur au bord du seuil. Et placer dans <code>WHERE</code> tout ce qui peut l'être (filtre sur une ligne) : moins de lignes à grouper.</p>
<h4>PostgreSQL / Snowflake</h4>
<p>Attention : en PostgreSQL, <code>AVG</code> d'un entier renvoie un <code>numeric</code>, et <code>ROUND(x, 2)</code> exige un <code>numeric</code> (pas un <code>double precision</code>). Snowflake accepte aussi l'alias dans HAVING (<code>HAVING salaire_moyen > 6000</code>), PostgreSQL non.</p>`
},
{
  id: "self-join-manager",
  titre: "Plus payé que son manager",
  niveau: "Moyen",
  notion: "Self-join",
  dataset: "rh",
  ordered: false,
  enonce: `<p>Trouvez les employés qui gagnent <strong>strictement plus</strong> que leur manager direct (<code>manager_id</code>).</p>
<p>Affichez le nom de l'employé, son salaire, le nom du manager et le salaire du manager.</p>`,
  colonnes: ["employee", "salary", "manager", "manager_salary"],
  indices: [
    "Il faut lire deux lignes de employees à la fois : joignez la table avec elle-même, avec deux alias.",
    "e.manager_id = m.employee_id : la colonne de l'employé pointe vers la clé du manager.",
    "« Strictement plus » : un salaire égal ne compte pas."
  ],
  solution: `SELECT e.name   AS employee,
       e.salary AS salary,
       m.name   AS manager,
       m.salary AS manager_salary
FROM employees e
JOIN employees m ON m.employee_id = e.manager_id
WHERE e.salary > m.salary;`,
  explication: `<h4>Définition</h4>
<p>Un <strong>self-join</strong> joint une table avec elle-même. Il sert quand une colonne pointe vers une autre ligne de la même table (hiérarchie <code>manager_id → employee_id</code>, parrainage, nomenclature) ou pour comparer des lignes entre elles.</p>
<h4>Exemple de lecture</h4>
<p>Thomas Roux (6 900) a pour <code>manager_id</code> 5, Nadia Haddad (6 800) → retenu. Mehdi Fontaine (6 100) a le même salaire que Camille Garnier → exclu.</p>
<h4>Pièges</h4>
<ul>
<li>Inverser le sens de la jointure (<code>e.employee_id = m.manager_id</code>) donne les subordonnés au lieu du manager.</li>
<li>Sophie Martin n'a pas de manager : l'INNER JOIN la retire, c'est voulu ici. Pour lister tout le monde avec son manager éventuel, ce serait un <code>LEFT JOIN</code>.</li>
<li>Ne pas préfixer les colonnes : <code>name</code> existe dans les deux alias → erreur « ambiguous column name ».</li>
</ul>
<h4>Pour aller plus loin</h4>
<p>Toute la chaîne hiérarchique (manager du manager…) se fait avec une <strong>CTE récursive</strong> (<code>WITH RECURSIVE</code>), supportée par SQLite, PostgreSQL et Snowflake (Snowflake a aussi <code>CONNECT BY</code>).</p>`
},
{
  id: "second-salaire",
  titre: "2e salaire par département",
  niveau: "Moyen",
  notion: "DENSE_RANK, PARTITION BY",
  dataset: "rh",
  ordered: false,
  enonce: `<p>Pour chaque département, trouvez le ou les employés qui ont le <strong>2e salaire le plus élevé</strong> (2e valeur distincte).</p>
<ul>
<li>En cas d'ex aequo sur ce 2e salaire, renvoyez <strong>tous</strong> les employés concernés.</li>
<li>Un département où tout le monde gagne pareil (ou qui n'a qu'un employé) n'apparaît pas.</li>
</ul>
<p>Affichez le nom du département, le nom de l'employé et son salaire.</p>`,
  colonnes: ["department_name", "name", "salary"],
  indices: [
    "Une fonction de fenêtre ne peut pas être filtrée dans le WHERE du même SELECT : calculez le rang dans une CTE, filtrez au-dessus.",
    "Le rang se calcule par département : PARTITION BY department_id, ORDER BY salary DESC.",
    "RANK saute des rangs après un ex aequo (1, 2, 2, 4). DENSE_RANK ne saute pas (1, 2, 2, 3). Regardez Marketing."
  ],
  solution: `WITH ranked AS (
  SELECT d.department_name,
         e.name,
         e.salary,
         DENSE_RANK() OVER (PARTITION BY e.department_id
                            ORDER BY e.salary DESC) AS rk
  FROM employees e
  JOIN departments d ON d.department_id = e.department_id
)
SELECT department_name, name, salary
FROM ranked
WHERE rk = 2;`,
  solution_sf: `SELECT d.department_name, e.name, e.salary
FROM employees e
JOIN departments d ON d.department_id = e.department_id
QUALIFY DENSE_RANK() OVER (PARTITION BY e.department_id
                           ORDER BY e.salary DESC) = 2;`,
  explication: `<h4>Définitions</h4>
<ul>
<li><strong>Fonction de fenêtre</strong> : calcule une valeur par ligne à partir d'un groupe de lignes (la « fenêtre ») sans écraser les lignes comme le fait GROUP BY.</li>
<li><strong>PARTITION BY</strong> : découpe en groupes indépendants ; le rang repart à 1 dans chaque département.</li>
<li><strong>ROW_NUMBER / RANK / DENSE_RANK</strong>, sur les salaires 6 100, 6 100, 6 000 (Marketing) :
<table class="mini"><tr><th>salaire</th><th>ROW_NUMBER</th><th>RANK</th><th>DENSE_RANK</th></tr>
<tr><td>6 100</td><td>1</td><td>1</td><td>1</td></tr><tr><td>6 100</td><td>2</td><td>1</td><td>1</td></tr><tr><td>6 000</td><td>3</td><td>3</td><td>2</td></tr></table></li>
</ul>
<h4>Les cas limites des données</h4>
<ul>
<li>Engineering : 9 500 puis trois personnes à 7 200 → les trois sont renvoyées.</li>
<li>Marketing : avec <code>RANK</code>, personne n'a le rang 2 → département perdu. Avec <code>ROW_NUMBER</code>, on renverrait Mehdi ou Camille (6 100) au hasard : faux.</li>
<li>Finance : un seul employé → aucune ligne. Sarah Bonnet (sans département) est écartée par la jointure.</li>
</ul>
<h4>Pourquoi une CTE</h4>
<p>Les fenêtres sont calculées après WHERE, GROUP BY et HAVING. <code>WHERE DENSE_RANK() OVER (...) = 2</code> est donc refusé partout.</p>
<h4>Snowflake / BigQuery</h4>
<p><code>QUALIFY</code> filtre directement sur une fenêtre, sans CTE :<br><code>SELECT ... FROM ... QUALIFY DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) = 2;</code><br>SQLite et PostgreSQL n'ont pas QUALIFY.</p>
<h4>Variante sans fenêtre (à connaître)</h4>
<p><code>WHERE e.salary = (SELECT MAX(salary) FROM employees x WHERE x.department_id = e.department_id AND x.salary &lt; (SELECT MAX(salary) FROM employees y WHERE y.department_id = e.department_id))</code> : correcte, mais illisible et généralisable seulement au 2e.</p>`
},
{
  id: "lag-commandes",
  titre: "Jours depuis la commande précédente",
  niveau: "Moyen",
  notion: "LAG, calcul de dates",
  dataset: "commandes",
  ordered: true,
  enonce: `<p>Pour chaque commande, calculez le <strong>nombre de jours écoulés depuis la commande précédente du même client</strong>. La première commande d'un client a <code>NULL</code>.</p>
<p>Si un client passe deux commandes le même jour, elles sont départagées par <code>order_id</code> (l'écart vaut alors 0).</p>
<p>Affichez <code>order_id</code>, <code>customer_id</code>, <code>order_date</code>, et l'écart en jours (entier). <strong>Triez</strong> par <code>customer_id</code>, <code>order_date</code>, <code>order_id</code>.</p>`,
  colonnes: ["order_id", "customer_id", "order_date", "jours_depuis_precedente"],
  indices: [
    "LAG(order_date) OVER (PARTITION BY customer_id ORDER BY ...) renvoie la date de la ligne précédente du même client.",
    "Mettez order_date puis order_id dans l'ORDER BY de la fenêtre pour un ordre déterministe.",
    "En SQLite, les dates sont du texte : julianday(a) - julianday(b) donne l'écart en jours, CAST(... AS INTEGER) pour un entier."
  ],
  solution: `SELECT order_id,
       customer_id,
       order_date,
       CAST(julianday(order_date)
            - julianday(LAG(order_date) OVER (PARTITION BY customer_id
                                             ORDER BY order_date, order_id))
            AS INTEGER) AS jours_depuis_precedente
FROM orders
ORDER BY customer_id, order_date, order_id;`,
  solution_pg: `SELECT order_id,
       customer_id,
       order_date,
       order_date - LAG(order_date) OVER (PARTITION BY customer_id
                                          ORDER BY order_date, order_id)
         AS jours_depuis_precedente
FROM orders
ORDER BY customer_id, order_date, order_id;`,
  solution_sf: `SELECT order_id,
       customer_id,
       order_date,
       DATEDIFF(day,
                LAG(order_date) OVER (PARTITION BY customer_id
                                      ORDER BY order_date, order_id),
                order_date) AS jours_depuis_precedente
FROM orders
ORDER BY customer_id, order_date, order_id;`,
  explication: `<h4>Définition</h4>
<p><strong>LAG(expr, n, défaut)</strong> lit la valeur de <code>expr</code> <em>n</em> lignes avant la ligne courante (n = 1 par défaut) dans la fenêtre ordonnée. <strong>LEAD</strong> lit après. Sans ligne précédente, LAG renvoie <code>NULL</code> (ou le défaut fourni).</p>
<h4>Exemple</h4>
<p>Alice : 14/11/2025 → 02/12/2025 = 18 jours → 20/01/2026 = 49 jours. David : deux commandes le 02/03 → 0 jour.</p>
<h4>Pièges</h4>
<ul>
<li>Oublier <code>PARTITION BY customer_id</code> : la première commande de Bruno serait comparée à la dernière d'Alice.</li>
<li>Ordre non déterministe : avec seulement <code>ORDER BY order_date</code>, les deux commandes du même jour peuvent sortir dans n'importe quel ordre d'une exécution à l'autre.</li>
<li>L'<code>ORDER BY</code> de la fenêtre ne trie pas le résultat final : il faut aussi un <code>ORDER BY</code> en fin de requête.</li>
</ul>
<h4>Écart de dates selon le moteur</h4>
<table class="mini"><tr><th>Moteur</th><th>Écriture</th></tr>
<tr><td>SQLite</td><td><code>julianday(d2) - julianday(d1)</code></td></tr>
<tr><td>PostgreSQL</td><td><code>d2 - d1</code> (type date → entier)</td></tr>
<tr><td>Snowflake</td><td><code>DATEDIFF('day', d1, d2)</code></td></tr></table>`
},
{
  id: "trois-mois-consecutifs",
  titre: "Clients actifs 3 mois d'affilée",
  niveau: "Difficile",
  notion: "Gaps and islands, LAG",
  dataset: "commandes",
  ordered: false,
  enonce: `<p>Trouvez les clients qui ont passé au moins une commande pendant <strong>au moins 3 mois calendaires consécutifs</strong> (ex. novembre, décembre, janvier).</p>
<p>Chaque client n'apparaît qu'une fois. Affichez <code>customer_id</code> et <code>name</code>.</p>`,
  colonnes: ["customer_id", "name"],
  indices: [
    "Ramenez d'abord chaque commande à son mois, et dédoublonnez : plusieurs commandes dans le même mois ne font qu'un mois.",
    "Numérotez les mois de façon continue d'une année à l'autre : année * 12 + mois. Décembre 2025 et janvier 2026 deviennent consécutifs.",
    "Avec LAG(idx, 2) : si le mois d'il y a deux lignes vaut idx - 2, les trois mois sont consécutifs (les mois sont distincts et triés)."
  ],
  solution: `WITH mois AS (
  SELECT DISTINCT customer_id,
         CAST(strftime('%Y', order_date) AS INTEGER) * 12
       + CAST(strftime('%m', order_date) AS INTEGER) AS idx
  FROM orders
), suite AS (
  SELECT customer_id, idx,
         LAG(idx, 2) OVER (PARTITION BY customer_id ORDER BY idx) AS idx_m2
  FROM mois
)
SELECT DISTINCT s.customer_id, c.name
FROM suite s
JOIN customers c ON c.customer_id = s.customer_id
WHERE s.idx - s.idx_m2 = 2;`,
  solution_pg: `WITH mois AS (
  SELECT DISTINCT customer_id,
         DATE_TRUNC('month', order_date)::date AS mois
  FROM orders
), suite AS (
  SELECT customer_id, mois,
         LAG(mois, 2) OVER (PARTITION BY customer_id ORDER BY mois) AS mois_m2
  FROM mois
)
SELECT DISTINCT s.customer_id, c.name
FROM suite s
JOIN customers c ON c.customer_id = s.customer_id
WHERE s.mois_m2 = s.mois - INTERVAL '2 months';`,
  solution_sf: `WITH mois AS (
  SELECT DISTINCT customer_id,
         DATE_TRUNC('month', order_date) AS mois
  FROM orders
)
SELECT DISTINCT m.customer_id, c.name
FROM mois m
JOIN customers c ON c.customer_id = m.customer_id
QUALIFY LAG(m.mois, 2) OVER (PARTITION BY m.customer_id ORDER BY m.mois)
        = DATEADD(month, -2, m.mois);`,
  explication: `<h4>Le problème « gaps and islands »</h4>
<p>On cherche des <strong>îlots</strong> (séries de valeurs consécutives) séparés par des <strong>trous</strong>. Deux méthodes classiques :</p>
<ol>
<li><strong>LAG(idx, 2)</strong> (solution ci-dessus) : sur des mois distincts et triés, si la valeur deux lignes plus haut vaut <code>idx - 2</code>, les trois mois se suivent. Simple, mais propre au seuil « 3 ».</li>
<li><strong>idx - ROW_NUMBER()</strong> : dans une série consécutive, cette différence est constante. On groupe par elle et on garde les îlots de taille ≥ 3. Généralisable à n'importe quelle longueur :
<pre>WITH mois AS (...),
grp AS (
  SELECT customer_id, idx,
         idx - ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY idx) AS ilot
  FROM mois)
SELECT customer_id FROM grp
GROUP BY customer_id, ilot
HAVING COUNT(*) >= 3;</pre></li>
</ol>
<h4>Les cas limites des données</h4>
<ul>
<li>Alice : nov. 2025, déc. 2025, janv. 2026 → oui. Un numéro de mois seul (11, 12, 1) la rate.</li>
<li>Emma : juin 2025, juillet 2025, août 2026 → non. Un regroupement par mois sans l'année (6, 7, 8) la retient à tort.</li>
<li>David : 3 commandes en mars → un seul mois → non. Un LAG sur les commandes non dédoublonnées le retient à tort.</li>
<li>Chloé : deux commandes en février, puis mars et avril → oui (le dédoublonnage est nécessaire).</li>
<li>Gaëlle : 4 mois d'affilée → une seule ligne (d'où le DISTINCT final).</li>
<li>Hamza n'a aucune commande, Farid une seule.</li>
</ul>
<h4>PostgreSQL / Snowflake</h4>
<p><code>DATE_TRUNC('month', order_date)</code> pour le mois, puis <code>LAG(mois, 2) ... = mois - INTERVAL '2 months'</code> (PostgreSQL) ou <code>DATEADD(month, -2, mois)</code> (Snowflake).</p>`
},
{
  id: "supercloud",
  titre: "Clients Supercloud",
  niveau: "Moyen",
  notion: "Division relationnelle, COUNT DISTINCT",
  dataset: "supercloud",
  ordered: false,
  enonce: `<p>Un client « Supercloud » a acheté au moins un produit dans <strong>chacune</strong> des catégories de produits existantes.</p>
<p>Renvoyez le <code>customer_id</code> de ces clients. La requête doit rester juste si une catégorie est ajoutée demain dans <code>products</code> (pas de « = 3 » en dur).</p>`,
  colonnes: ["customer_id"],
  indices: [
    "Joignez les contrats aux produits pour connaître la catégorie de chaque achat.",
    "Un client qui achète 5 fois dans Compute a 5 lignes mais 1 catégorie : COUNT(DISTINCT product_category).",
    "Comparez dans le HAVING avec une sous-requête : (SELECT COUNT(DISTINCT product_category) FROM products)."
  ],
  solution: `SELECT cc.customer_id
FROM customer_contracts cc
JOIN products p ON p.product_id = cc.product_id
GROUP BY cc.customer_id
HAVING COUNT(DISTINCT p.product_category) =
       (SELECT COUNT(DISTINCT product_category) FROM products);`,
  explication: `<h4>Définition</h4>
<p>C'est une <strong>division relationnelle</strong> : trouver les éléments liés à <em>tous</em> les éléments d'un autre ensemble (« les clients qui ont acheté toutes les catégories », « les étudiants inscrits à tous les cours obligatoires »).</p>
<h4>Les cas limites des données</h4>
<ul>
<li>Client 4 : 5 contrats, tous en Compute → <code>COUNT(*) = 5 ≥ 3</code> le retiendrait à tort ; <code>COUNT(DISTINCT catégorie) = 1</code>.</li>
<li>Client 2 : 4 produits mais pas de Compute → exclu.</li>
<li>Clients 1, 3, 5 : une catégorie chacun au moins une fois → retenus.</li>
</ul>
<h4>Autre écriture : double NOT EXISTS</h4>
<pre>SELECT DISTINCT c.customer_id
FROM customer_contracts c
WHERE NOT EXISTS (
  SELECT 1 FROM products p
  WHERE NOT EXISTS (
    SELECT 1 FROM customer_contracts c2
    JOIN products p2 ON p2.product_id = c2.product_id
    WHERE c2.customer_id = c.customer_id
      AND p2.product_category = p.product_category));</pre>
<p>« Il n'existe aucune catégorie que ce client n'a pas achetée. » Plus lourd à lire, mais c'est la définition mathématique ; bon à citer en entretien senior.</p>
<h4>Réflexe senior</h4>
<p>Demander : une catégorie sans aucun produit vendu compte-t-elle ? Un contrat à montant 0 ou résilié compte-t-il ? La réponse change le dénominateur et le filtre.</p>`
},
{
  id: "plus-longue-serie",
  titre: "Plus longue série de connexions",
  niveau: "Difficile",
  notion: "Gaps and islands, ROW_NUMBER",
  dataset: "connexions",
  ordered: false,
  enonce: `<p>Pour chaque utilisateur, trouvez sa <strong>plus longue série de jours consécutifs</strong> avec au moins une connexion.</p>
<ul>
<li>Affichez <code>user_id</code>, le premier jour de la série, le dernier jour et le nombre de jours. Les jours sont au format <code>'YYYY-MM-DD'</code>.</li>
<li>Ne gardez que les séries d'<strong>au moins 3 jours</strong>.</li>
<li>Si un utilisateur a deux séries de même longueur maximale, gardez la <strong>plus récente</strong>.</li>
</ul>`,
  colonnes: ["user_id", "debut", "fin", "nb_jours"],
  indices: [
    "Un utilisateur peut se connecter plusieurs fois le même jour : ramenez d'abord les connexions à des jours distincts.",
    "Dans une série de jours consécutifs, « jour moins son numéro de ligne » donne la même valeur pour tous les jours de la série.",
    "Regroupez par utilisateur et par cette valeur pour obtenir chaque série, puis numérotez les séries de chaque utilisateur (la plus longue, puis la plus récente, en premier)."
  ],
  solution: `WITH jours AS (
  SELECT DISTINCT user_id, date(login_ts) AS jour
  FROM logins
), grp AS (
  SELECT user_id, jour,
         julianday(jour) - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY jour) AS ilot
  FROM jours
), series AS (
  SELECT user_id, MIN(jour) AS debut, MAX(jour) AS fin, COUNT(*) AS nb_jours
  FROM grp
  GROUP BY user_id, ilot
), classees AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY user_id
                               ORDER BY nb_jours DESC, fin DESC) AS rn
  FROM series
)
SELECT user_id, debut, fin, nb_jours
FROM classees
WHERE rn = 1 AND nb_jours >= 3;`,
  solution_pg: `WITH jours AS (
  SELECT DISTINCT user_id, login_ts::date AS jour
  FROM logins
), grp AS (
  SELECT user_id, jour,
         jour - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY jour))::int AS ilot
  FROM jours
), series AS (
  SELECT user_id, MIN(jour) AS debut, MAX(jour) AS fin, COUNT(*) AS nb_jours
  FROM grp
  GROUP BY user_id, ilot
), classees AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY user_id
                               ORDER BY nb_jours DESC, fin DESC) AS rn
  FROM series
)
SELECT user_id, debut, fin, nb_jours
FROM classees
WHERE rn = 1 AND nb_jours >= 3;`,
  solution_sf: `WITH jours AS (
  SELECT DISTINCT user_id, login_ts::date AS jour
  FROM logins
), series AS (
  SELECT user_id, MIN(jour) AS debut, MAX(jour) AS fin, COUNT(*) AS nb_jours
  FROM (
    SELECT user_id, jour,
           DATEADD(day, -ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY jour), jour) AS ilot
    FROM jours
  )
  GROUP BY user_id, ilot
)
SELECT user_id, debut, fin, nb_jours
FROM series
WHERE nb_jours >= 3
QUALIFY ROW_NUMBER() OVER (PARTITION BY user_id
                           ORDER BY nb_jours DESC, fin DESC) = 1;`,
  explication: `<h4>Le principe : jour − numéro de ligne</h4>
<p>Sur des jours <strong>distincts et triés</strong>, si les jours se suivent, le jour avance de 1 quand le numéro de ligne avance de 1 : leur différence est constante. Elle change dès qu'il y a un trou. Cette différence sert d'identifiant d'îlot.</p>
<table class="mini"><tr><th>jour</th><th>ROW_NUMBER</th><th>jour − rn</th></tr>
<tr><td>2026-01-30</td><td>1</td><td>2026-01-29</td></tr><tr><td>2026-01-31</td><td>2</td><td>2026-01-29</td></tr>
<tr><td>2026-02-01</td><td>3</td><td>2026-01-29</td></tr><tr><td>2026-02-02</td><td>4</td><td>2026-01-29</td></tr>
<tr><td>2026-02-10</td><td>5</td><td>2026-02-05</td></tr><tr><td>2026-02-11</td><td>6</td><td>2026-02-05</td></tr></table>
<h4>Les cas limites des données</h4>
<ul>
<li>nadia : deux connexions le 31/01. Sans dédoublonnage, les numéros de ligne avancent deux fois pour un jour et la série casse.</li>
<li>tom : deux séries de 3 jours (passage d'année, puis mars) : on garde celle de mars, la plus récente.</li>
<li>lina : 27/02 → 01/03/2024, année bissextile (29/02 existe).</li>
<li>karim : 4 jours de connexion mais deux séries de 2 → exclu. Un simple « au moins 3 jours distincts » le retiendrait à tort.</li>
<li>zoe : 4 connexions sur 2 jours → exclue. Un COUNT(*) sur les connexions la retiendrait.</li>
<li>max n'a aucune connexion ; sam a une série de 3 puis une de 7 → 7.</li>
</ul>
<h4>Pièges</h4>
<ul>
<li>Garder l'heure : <code>login_ts</code> est un horodatage, il faut le ramener à la date avant de dédoublonner.</li>
<li>Utiliser <code>RANK</code> pour choisir la plus longue : en cas d'égalité, on aurait deux lignes. <code>ROW_NUMBER</code> avec un critère de départage (<code>fin DESC</code>) garantit une ligne.</li>
</ul>
<h4>Snowflake</h4>
<p><code>login_ts::date</code>, <code>DATEADD(day, -ROW_NUMBER() OVER (...), jour)</code> et <code>QUALIFY</code> pour garder la meilleure série sans CTE supplémentaire. En PostgreSQL : <code>jour - ROW_NUMBER() OVER (...)::int</code> (date − entier = date).</p>`
}
];

if (typeof module !== "undefined") module.exports = { DATASETS, EXOS, pgDatasetSql };
