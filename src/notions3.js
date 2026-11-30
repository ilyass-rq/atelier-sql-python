/* ==========================================================================
   v46 : « SQL pas à pas », lot 2 : sous-requêtes, EXISTS, CTE, CTE récursive,
   UNION, DISTINCT (avant les fenêtres), puis dédoublonnage et QUALIFY (après).
   ========================================================================== */
DATASETS.mini.sql += `
CREATE TABLE inscriptions (
  email     TEXT NOT NULL,
  nom       TEXT NOT NULL,
  date_maj  DATE NOT NULL
);
INSERT INTO inscriptions VALUES
 ('a@x.fr','Ali','2026-01-01'),('a@x.fr','Ali B.','2026-02-01'),
 ('b@x.fr','Bea','2026-01-05'),('b@x.fr','Bea','2026-01-05'),
 ('c@x.fr','Cam','2026-03-01');
`;

{
const same = s => ({ solution: s, solution_pg: s, solution_sf: s });
const A = [], Z = [];
const mk = o => Object.assign({ piste: "notions", notionPage: true, dataset: "mini", ordered: false, niveau: "Débutant", lot: 2 }, o);
const add = o => A.push(mk(o)), addEnd = o => Z.push(mk(o));

add({ id: "s1-sous-requete", titre: "Sous-requête : une valeur calculée", notion: "sous-requête scalaire", tables: ["commandes"],
  lecon: "Une requête entre parenthèses peut servir de valeur. Ici, (SELECT AVG(montant) FROM commandes) vaut 46,67.",
  exemple: "SELECT id, montant\nFROM commandes\nWHERE montant > (SELECT AVG(montant) FROM commandes);",
  essais: ["Lance seulement la parenthèse : SELECT AVG(montant) FROM commandes;", "Remplace AVG par MAX : plus rien, car rien n'est plus grand que le max.", "Mets >= à la place de > avec MAX : la plus grosse commande."],
  enonce: "Les commandes payées dont le montant dépasse le montant moyen des commandes payées.",
  colonnes: ["id", "montant"],
  indices: ["Le filtre statut = 'payee' doit être dehors ET dans la parenthèse.", "WHERE statut = 'payee' AND montant > (SELECT AVG(montant) FROM commandes WHERE statut = 'payee')"],
  ...same("SELECT id, montant\nFROM commandes\nWHERE statut = 'payee'\n  AND montant > (SELECT AVG(montant) FROM commandes WHERE statut = 'payee');"),
  explication: "<p>Moyenne des payées : 47,5. Résultat : 10 (50) et 12 (80).</p>" });

add({ id: "s2-correlee", titre: "Sous-requête corrélée : recalculée par ligne", notion: "sous-requête corrélée", tables: ["commandes"],
  lecon: "La sous-requête utilise une colonne de la ligne en cours (o.client_id). Elle est recalculée pour chaque ligne.",
  exemple: "SELECT o.id, o.client_id, o.montant,\n       (SELECT MAX(o2.montant) FROM commandes o2\n        WHERE o2.client_id = o.client_id) AS max_client\nFROM commandes o;",
  essais: ["Client 1 : max_client = 50 sur ses deux lignes.", "Commande 14 : NULL = NULL n'est pas vrai, donc max_client est NULL.", "Remplace MAX(o2.montant) par COUNT(*)."],
  enonce: "La plus grosse commande de chaque client identifié, avec une sous-requête corrélée.",
  colonnes: ["id", "client_id", "montant"],
  indices: ["WHERE client_id IS NOT NULL AND montant = (sous-requête)", "(SELECT MAX(o2.montant) FROM commandes o2 WHERE o2.client_id = o.client_id)"],
  ...same("SELECT o.id, o.client_id, o.montant\nFROM commandes o\nWHERE o.client_id IS NOT NULL\n  AND o.montant = (SELECT MAX(o2.montant) FROM commandes o2\n                   WHERE o2.client_id = o.client_id);"),
  explication: "<p>10, 12 et 13. Même résultat qu'un ROW_NUMBER = 1 ; la fenêtre est plus rapide sur une grosse table.</p>" });

add({ id: "s3-exists", titre: "EXISTS et IN : sans doublons", notion: "EXISTS, IN", tables: ["clients", "commandes"],
  lecon: "Avec un JOIN, un client à 2 commandes sort 2 fois. EXISTS (…) vaut vrai s'il y a au moins une ligne : chaque client sort une seule fois.",
  exemple: "SELECT c.nom\nFROM clients c\nJOIN commandes o ON o.client_id = c.id;",
  essais: ["Ali et Bea sortent 2 fois.", "Réécris : SELECT nom FROM clients c WHERE EXISTS (SELECT 1 FROM commandes o WHERE o.client_id = c.id);", "Ou avec IN : WHERE id IN (SELECT client_id FROM commandes). Ici IN ne craint pas le NULL (seul NOT IN le craint)."],
  enonce: "Les clients qui ont au moins une commande annulée (une ligne par client).",
  colonnes: ["nom"],
  indices: ["EXISTS (SELECT 1 FROM commandes o WHERE …)", "… o.client_id = c.id AND o.statut = 'annulee'"],
  ...same("SELECT c.nom\nFROM clients c\nWHERE EXISTS (\n  SELECT 1 FROM commandes o\n  WHERE o.client_id = c.id AND o.statut = 'annulee'\n);"),
  explication: "<p>Ali et Bea. JOIN + DISTINCT marche aussi, mais EXISTS dit exactement ce qu'on veut.</p>" });

add({ id: "s4-cte", titre: "WITH : des étapes nommées", notion: "CTE", tables: ["commandes", "clients"],
  lecon: "WITH nom AS (requête) crée une table temporaire qu'on lit comme une vraie table. On peut en enchaîner plusieurs, séparées par des virgules.",
  exemple: "WITH payees AS (\n  SELECT client_id, SUM(montant) AS total\n  FROM commandes\n  WHERE statut = 'payee'\n  GROUP BY client_id\n)\nSELECT c.nom, p.total\nFROM payees p\nJOIN clients c ON c.id = p.client_id;",
  essais: ["Lance seulement l'intérieur des parenthèses : c'est la table payees.", "Ajoute WHERE p.total >= 50 à la fin.", "Ajoute une 2e étape : , grosses AS (SELECT * FROM payees WHERE total >= 50) puis SELECT * FROM grosses."],
  enonce: "Le client qui a le plus gros total payé : son nom et ce total.",
  colonnes: ["nom", "total"],
  indices: ["Garde la CTE payees de l'exemple.", "Puis ORDER BY p.total DESC LIMIT 1."],
  ...same("WITH payees AS (\n  SELECT client_id, SUM(montant) AS total\n  FROM commandes\n  WHERE statut = 'payee'\n  GROUP BY client_id\n)\nSELECT c.nom, p.total\nFROM payees p\nJOIN clients c ON c.id = p.client_id\nORDER BY p.total DESC\nLIMIT 1;"),
  explication: "<p>Bea, 80. Une CTE = une étape. En entretien, écrire étape par étape est plus clair et plus sûr.</p>" });

add({ id: "s5-recursive", titre: "WITH RECURSIVE : parcourir un arbre", notion: "CTE récursive", tables: ["employes"],
  lecon: "WITH RECURSIVE : une ligne de départ, puis UNION ALL une requête qui relit la CTE elle-même. Elle s'arrête quand elle ne trouve plus rien.",
  exemple: "WITH RECURSIVE n AS (\n  SELECT 1 AS i\n  UNION ALL\n  SELECT i + 1 FROM n WHERE i < 5\n)\nSELECT i FROM n;",
  essais: ["Change 5 en 10.", "Change SELECT 1 en SELECT 3 : on part de 3.", "Remplace i + 1 par i * 2."],
  enonce: "Toute l'organisation sous Zoé (id 1), elle comprise : le nom et le niveau (Zoé = 0, ses employés = 1, etc.).",
  colonnes: ["nom", "niveau"],
  indices: ["Départ : SELECT id, nom, 0 AS niveau FROM employes WHERE id = 1", "Puis UNION ALL SELECT x.id, x.nom, e.niveau + 1 FROM employes x JOIN e ON x.manager_id = e.id"],
  ...same("WITH RECURSIVE e AS (\n  SELECT id, nom, 0 AS niveau FROM employes WHERE id = 1\n  UNION ALL\n  SELECT x.id, x.nom, e.niveau + 1\n  FROM employes x\n  JOIN e ON x.manager_id = e.id\n)\nSELECT nom, niveau FROM e;"),
  explication: "<p>Zoé 0, Yann 1, Xavi 1, Will 2, Vera 2. Sert pour les hiérarchies et pour fabriquer un calendrier jour par jour.</p>" });

add({ id: "s6-union", titre: "UNION et UNION ALL", notion: "UNION", tables: ["clients", "employes"],
  lecon: "UNION ALL met les lignes de deux requêtes l'une sous l'autre. UNION fait pareil mais enlève les doublons. Même nombre de colonnes des deux côtés.",
  exemple: "SELECT ville FROM clients WHERE ville = 'Paris'\nUNION ALL\nSELECT ville FROM clients WHERE ville = 'Lyon';",
  essais: ["4 lignes. Remplace UNION ALL par UNION : 2 lignes.", "Ajoute nom dans le 1er SELECT seulement : lis l'erreur.", "Ajoute à la fin : UNION ALL SELECT 'Marseille'"],
  enonce: "Une seule liste : les noms des clients et les noms des employés, avec une colonne type qui vaut 'client' ou 'employe'.",
  colonnes: ["nom", "type"],
  indices: ["SELECT nom, 'client' AS type FROM clients", "UNION ALL SELECT nom, 'employe' FROM employes"],
  ...same("SELECT nom, 'client' AS type FROM clients\nUNION ALL\nSELECT nom, 'employe' FROM employes;"),
  explication: "<p>10 lignes. Par défaut, préfère UNION ALL : UNION doit trier pour enlever les doublons.</p>" });

add({ id: "s7-distinct", titre: "DISTINCT : enlever les doublons du résultat", notion: "DISTINCT", tables: ["commandes", "clients"],
  lecon: "DISTINCT enlève les lignes en double du résultat. Il regarde toute la ligne, pas une seule colonne.",
  exemple: "SELECT DISTINCT client_id\nFROM commandes;",
  essais: ["4 lignes : NULL compte une fois.", "Ajoute statut : SELECT DISTINCT client_id, statut … donne 6 lignes, car DISTINCT regarde toute la ligne.", "Compare avec : SELECT client_id FROM commandes GROUP BY client_id;"],
  enonce: "Les villes (sans doublon, NULL compris) des clients qui ont au moins une commande payée.",
  colonnes: ["ville"],
  indices: ["JOIN clients et commandes, WHERE statut = 'payee'.", "SELECT DISTINCT c.ville"],
  ...same("SELECT DISTINCT c.ville\nFROM clients c\nJOIN commandes o ON o.client_id = c.id\nWHERE o.statut = 'payee';"),
  explication: "<p>Paris, Lyon et NULL (Cam).</p>" });

addEnd({ id: "w1-dedoublonner", titre: "Dédoublonner : garder la bonne ligne", notion: "ROW_NUMBER par clé", tables: ["inscriptions"],
  lecon: "Doublon = plusieurs lignes pour la même clé (ici l'email). DISTINCT ne retire que les lignes 100 % identiques. Pour garder la plus récente : ROW_NUMBER par clé, puis rn = 1.",
  exemple: "SELECT email, nom, date_maj,\n       ROW_NUMBER() OVER (PARTITION BY email ORDER BY date_maj DESC) AS rn\nFROM inscriptions;",
  essais: ["Les lignes avec rn = 1 sont celles à garder.", "Essaie SELECT DISTINCT * FROM inscriptions; : il reste 2 lignes pour a@x.fr.", "Essaie SELECT email, COUNT(*) FROM inscriptions GROUP BY email HAVING COUNT(*) > 1; : la liste des doublons."],
  enonce: "Une ligne par email : la version la plus récente.",
  colonnes: ["email", "nom", "date_maj"],
  indices: ["L'exemple dans un WITH.", "SELECT email, nom, date_maj FROM t WHERE rn = 1"],
  solution: "WITH t AS (\n  SELECT email, nom, date_maj,\n         ROW_NUMBER() OVER (PARTITION BY email ORDER BY date_maj DESC) AS rn\n  FROM inscriptions\n)\nSELECT email, nom, date_maj FROM t WHERE rn = 1;",
  solution_pg: "WITH t AS (\n  SELECT email, nom, date_maj,\n         ROW_NUMBER() OVER (PARTITION BY email ORDER BY date_maj DESC) AS rn\n  FROM inscriptions\n)\nSELECT email, nom, date_maj FROM t WHERE rn = 1;",
  solution_sf: "SELECT email, nom, date_maj\nFROM inscriptions\nQUALIFY ROW_NUMBER() OVER (PARTITION BY email ORDER BY date_maj DESC) = 1;",
  explication: "<p>3 lignes : Ali B., Bea, Cam. Pattern n° 1 en Data Engineering (tables brutes chargées plusieurs fois).</p>" });

addEnd({ id: "w2-qualify", titre: "QUALIFY : filtrer une fenêtre sans WITH", notion: "QUALIFY", tables: ["ventes"],
  lecon: "QUALIFY (Snowflake) filtre sur une fenêtre sans WITH. Il passe après les fenêtres, comme un WHERE de fin. Ici, il marche aussi en mode PostgreSQL.",
  exemple: "SELECT vendeur, jour, montant\nFROM ventes\nQUALIFY ROW_NUMBER() OVER (PARTITION BY vendeur ORDER BY montant DESC) = 1;",
  essais: ["Mets <= 2 à la place de = 1.", "Mets ORDER BY jour DESC : la vente la plus récente de chacun.", "Passe en SQLite en haut : QUALIFY n'existe pas, il faudrait le WITH."],
  enonce: "Avec QUALIFY : les ventes qui ont le plus petit montant de leur vendeur (ex aequo inclus).",
  colonnes: ["vendeur", "jour", "montant"],
  indices: ["Ex aequo inclus : RANK, pas ROW_NUMBER.", "QUALIFY RANK() OVER (PARTITION BY vendeur ORDER BY montant) = 1"],
  solution: "WITH t AS (\n  SELECT vendeur, jour, montant,\n         RANK() OVER (PARTITION BY vendeur ORDER BY montant) AS rk\n  FROM ventes\n)\nSELECT vendeur, jour, montant FROM t WHERE rk = 1;",
  solution_pg: "SELECT vendeur, jour, montant\nFROM ventes\nQUALIFY RANK() OVER (PARTITION BY vendeur ORDER BY montant) = 1;",
  solution_sf: "SELECT vendeur, jour, montant\nFROM ventes\nQUALIFY RANK() OVER (PARTITION BY vendeur ORDER BY montant) = 1;",
  explication: "<p>4 lignes : Ali 50, Bea 40, et les deux ventes de Cam à 70.</p>" });

const at = EXOS.findIndex(x => x.id === "n1-row-number");
EXOS.splice(at < 0 ? EXOS.length : at, 0, ...A);
EXOS.push(...Z);
}
