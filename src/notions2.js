/* ==========================================================================
   v45 : « SQL pas à pas », lot 1 : jointures, GROUP BY, NULL, CASE
   Petites tables ajoutées au dataset mini : clients, commandes, lignes, employes.
   Insérées AVANT les notions fenêtres (du simple au piégeux).
   ========================================================================== */
DATASETS.mini.sql += `
CREATE TABLE clients (
  id    INTEGER PRIMARY KEY,
  nom   TEXT NOT NULL,
  ville TEXT
);
INSERT INTO clients VALUES (1,'Ali','Paris'),(2,'Bea','Lyon'),(3,'Cam',NULL),(4,'Dan','Paris'),(5,'Eve','Lyon');

CREATE TABLE commandes (
  id         INTEGER PRIMARY KEY,
  client_id  INTEGER,
  montant    INTEGER NOT NULL,
  statut     TEXT NOT NULL
);
INSERT INTO commandes VALUES
 (10,1,50,'payee'),(11,1,30,'annulee'),(12,2,80,'payee'),(13,3,20,'payee'),(14,NULL,40,'payee'),(15,2,60,'annulee');

CREATE TABLE lignes (
  commande_id  INTEGER NOT NULL,
  produit      TEXT NOT NULL,
  qte          INTEGER NOT NULL
);
INSERT INTO lignes VALUES
 (10,'Stylo',2),(10,'Cahier',1),(12,'Sac',1),(12,'Stylo',3),(12,'Gomme',1),(13,'Cahier',2),(14,'Sac',1);

CREATE TABLE employes (
  id          INTEGER PRIMARY KEY,
  nom         TEXT NOT NULL,
  manager_id  INTEGER
);
INSERT INTO employes VALUES (1,'Zoé',NULL),(2,'Yann',1),(3,'Xavi',1),(4,'Will',2),(5,'Vera',2);
`;

{
const same = s => ({ solution: s, solution_pg: s, solution_sf: s });
const B = [];
const add = o => B.push(Object.assign({ piste: "notions", notionPage: true, dataset: "mini", ordered: false, niveau: "Débutant", lot: 1 }, o));

add({ id: "j1-inner-join", titre: "JOIN : coller deux tables", notion: "INNER JOIN", tables: ["clients", "commandes"],
  lecon: "JOIN colle une ligne de clients à une ligne de commandes quand ON est vrai. Ce qui n'a pas de partenaire disparaît.",
  exemple: "SELECT c.nom, o.id AS commande, o.montant\nFROM clients c\nJOIN commandes o ON o.client_id = c.id;",
  essais: ["Compte les lignes : 5. La commande 14 (client_id NULL) a disparu.", "Dan et Eve n'y sont pas : ils n'ont aucune commande.", "Ajoute o.statut dans le SELECT."],
  enonce: "Le nom du client et le montant de chaque commande payée (statut = 'payee').",
  colonnes: ["nom", "montant"],
  indices: ["Le JOIN de l'exemple, puis un WHERE.", "WHERE o.statut = 'payee'"],
  ...same("SELECT c.nom, o.montant\nFROM clients c\nJOIN commandes o ON o.client_id = c.id\nWHERE o.statut = 'payee';"),
  explication: "<p>3 lignes : Ali 50, Bea 80, Cam 20. La commande 14 est payée mais sans client : le JOIN la perd.</p>" });

add({ id: "j2-left-join", titre: "LEFT JOIN : garder tout à gauche", notion: "LEFT JOIN", tables: ["clients", "commandes"],
  lecon: "LEFT JOIN garde toutes les lignes de la table de gauche. Si rien ne correspond à droite, les colonnes de droite valent NULL.",
  exemple: "SELECT c.nom, o.id AS commande, o.montant\nFROM clients c\nLEFT JOIN commandes o ON o.client_id = c.id;",
  essais: ["Dan et Eve apparaissent, avec NULL à droite.", "Remplace LEFT JOIN par JOIN : ils disparaissent.", "Inverse les tables : FROM commandes o LEFT JOIN clients c … La commande 14 revient, avec nom NULL."],
  enonce: "Les clients qui n'ont aucune commande.",
  colonnes: ["nom"],
  indices: ["LEFT JOIN, puis garde les lignes où la droite est vide.", "WHERE o.id IS NULL"],
  ...same("SELECT c.nom\nFROM clients c\nLEFT JOIN commandes o ON o.client_id = c.id\nWHERE o.id IS NULL;"),
  explication: "<p>Dan et Eve. Ici le WHERE … IS NULL est voulu : on garde justement les lignes sans partenaire.</p>" });

add({ id: "j3-on-vs-where", titre: "LEFT JOIN : filtre dans ON ou WHERE ?", notion: "ON vs WHERE", tables: ["clients", "commandes"],
  lecon: "Avec un LEFT JOIN, un filtre sur la table de droite dans le WHERE supprime les lignes NULL : le LEFT redevient un simple JOIN. Mets ce filtre dans le ON.",
  exemple: "SELECT c.nom, o.id AS commande, o.statut\nFROM clients c\nLEFT JOIN commandes o\n  ON o.client_id = c.id\n AND o.statut = 'payee';",
  essais: ["5 clients, Dan et Eve avec NULL.", "Supprime la ligne AND o.statut = 'payee' et ajoute à la fin : WHERE o.statut = 'payee'. Dan et Eve disparaissent.", "Remets le filtre dans le ON."],
  enonce: "Tous les clients avec leur nombre de commandes payées (0 si aucune).",
  colonnes: ["nom", "nb"],
  indices: ["Le filtre statut va dans le ON. Puis GROUP BY c.id, c.nom.", "COUNT(o.id) et pas COUNT(*) : COUNT(*) compterait 1 pour Dan."],
  ...same("SELECT c.nom, COUNT(o.id) AS nb\nFROM clients c\nLEFT JOIN commandes o\n  ON o.client_id = c.id\n AND o.statut = 'payee'\nGROUP BY c.id, c.nom;"),
  explication: "<p>5 lignes : Ali 1, Bea 1, Cam 1, Dan 0, Eve 0. Les deux pièges : filtre dans le WHERE (3 lignes), COUNT(*) (Dan et Eve à 1).</p>" });

add({ id: "j4-right-full", titre: "RIGHT et FULL JOIN", notion: "RIGHT JOIN, FULL JOIN", tables: ["clients", "commandes"],
  lecon: "RIGHT JOIN = LEFT JOIN à l'envers : il garde toute la table de droite. FULL JOIN garde tout, des deux côtés.",
  exemple: "SELECT c.nom, o.id AS commande\nFROM clients c\nFULL JOIN commandes o ON o.client_id = c.id;",
  essais: ["Dan, Eve (sans commande) ET la commande 14 (sans client) sont là.", "Remplace FULL par RIGHT : seule la commande 14 s'ajoute.", "Remplace par LEFT : seuls Dan et Eve s'ajoutent."],
  enonce: "Toutes les commandes avec le nom du client (NULL si inconnu). Garde clients à gauche dans le FROM.",
  colonnes: ["commande", "nom"],
  indices: ["Toutes les commandes = toute la table de droite.", "FROM clients c RIGHT JOIN commandes o ON o.client_id = c.id"],
  ...same("SELECT o.id AS commande, c.nom\nFROM clients c\nRIGHT JOIN commandes o ON o.client_id = c.id;"),
  explication: "<p>6 lignes, la 14 avec NULL. En pratique on écrit presque toujours LEFT JOIN en mettant la table à garder en premier.</p>" });

add({ id: "j5-self-join", titre: "Self-join : une table avec elle-même", notion: "self-join", tables: ["employes"],
  lecon: "On joint employes à elle-même avec deux alias : e = l'employé, m = son manager. La condition relie e.manager_id à m.id.",
  exemple: "SELECT e.nom AS employe, m.nom AS manager\nFROM employes e\nLEFT JOIN employes m ON m.id = e.manager_id;",
  essais: ["Zoé n'a pas de manager : NULL.", "Remplace LEFT JOIN par JOIN : Zoé disparaît.", "Écris ON e.id = m.manager_id à la place : les rôles s'inversent."],
  enonce: "Pour chaque manager : son nom et son nombre d'employés directs.",
  colonnes: ["manager", "nb"],
  indices: ["JOIN (pas LEFT) employes m ON m.id = e.manager_id.", "GROUP BY m.id, m.nom avec COUNT(*)."],
  ...same("SELECT m.nom AS manager, COUNT(*) AS nb\nFROM employes e\nJOIN employes m ON m.id = e.manager_id\nGROUP BY m.id, m.nom;"),
  explication: "<p>Zoé 2, Yann 2. Classique d'entretien : « les employés qui gagnent plus que leur manager » se fait pareil.</p>" });

add({ id: "j6-not-in-null", titre: "NOT IN et NULL : le piège", notion: "NOT EXISTS", tables: ["clients", "commandes"],
  lecon: "NOT IN avec un NULL dans la liste ne renvoie rien : « 4 différent de NULL ? » SQL ne sait pas, donc il ne garde pas la ligne. NOT EXISTS n'a pas ce piège.",
  exemple: "SELECT nom\nFROM clients\nWHERE id NOT IN (SELECT client_id FROM commandes);",
  essais: ["0 ligne ! La commande 14 a client_id NULL.", "Ajoute WHERE client_id IS NOT NULL dans la sous-requête : Dan et Eve reviennent.", "Réécris avec : WHERE NOT EXISTS (SELECT 1 FROM commandes o WHERE o.client_id = clients.id)"],
  enonce: "Les clients qui n'ont aucune commande payée. Utilise NOT EXISTS.",
  colonnes: ["nom"],
  indices: ["NOT EXISTS (SELECT 1 FROM commandes o WHERE …)", "… WHERE o.client_id = c.id AND o.statut = 'payee'"],
  ...same("SELECT c.nom\nFROM clients c\nWHERE NOT EXISTS (\n  SELECT 1 FROM commandes o\n  WHERE o.client_id = c.id AND o.statut = 'payee'\n);"),
  explication: "<p>Dan et Eve. Réflexe d'entretien : jamais NOT IN sur une colonne qui peut être NULL.</p>" });

add({ id: "j7-fan-out", titre: "Fan-out : les totaux qui gonflent", notion: "pré-agréger", tables: ["commandes", "lignes"],
  lecon: "Une commande avec 3 lignes est répétée 3 fois après la jointure. SUM(montant) compte alors 3 fois le même montant.",
  exemple: "SELECT o.id, o.montant, l.produit\nFROM commandes o\nJOIN lignes l ON l.commande_id = o.id;",
  essais: ["La commande 12 (80) apparaît 3 fois.", "Remplace tout le SELECT par : SELECT SUM(o.montant). Tu obtiens 400, alors que ces 4 commandes valent 190.", "La solution : agréger lignes dans un WITH avant de joindre (c'est l'exercice)."],
  enonce: "Sur une seule ligne : le CA des commandes payées (somme des montants) et le nombre total d'articles de ces commandes (somme des qte).",
  colonnes: ["ca", "nb_articles"],
  indices: ["WITH a AS (SELECT commande_id, SUM(qte) AS nb FROM lignes GROUP BY commande_id)", "Puis JOIN a ON a.commande_id = o.id, WHERE statut payée, SUM(o.montant) et SUM(a.nb)."],
  ...same("WITH a AS (\n  SELECT commande_id, SUM(qte) AS nb\n  FROM lignes\n  GROUP BY commande_id\n)\nSELECT SUM(o.montant) AS ca, SUM(a.nb) AS nb_articles\nFROM commandes o\nJOIN a ON a.commande_id = o.id\nWHERE o.statut = 'payee';"),
  explication: "<p>190 et 11. La version naïve donne 400 : 50 × 2 + 80 × 3 + 20 × 1 + 40 × 1. Changer le type de jointure ne corrige rien.</p>" });

add({ id: "g1-group-by", titre: "GROUP BY : une ligne par groupe", notion: "GROUP BY", tables: ["commandes"],
  lecon: "GROUP BY fait une ligne par groupe. Chaque colonne du SELECT doit être dans le GROUP BY, ou dans COUNT, SUM, AVG, MIN, MAX.",
  exemple: "SELECT statut, COUNT(*) AS nb, SUM(montant) AS total\nFROM commandes\nGROUP BY statut;",
  essais: ["Remplace statut par client_id, dans le SELECT et dans le GROUP BY.", "Ajoute MAX(montant) AS plus_grosse.", "Ajoute id dans le SELECT sans le mettre dans le GROUP BY : lis l'erreur."],
  enonce: "Pour chaque client_id (NULL compris) : le nombre de commandes et le montant total.",
  colonnes: ["client_id", "nb", "total"],
  indices: ["GROUP BY client_id.", "COUNT(*) et SUM(montant)."],
  ...same("SELECT client_id, COUNT(*) AS nb, SUM(montant) AS total\nFROM commandes\nGROUP BY client_id;"),
  explication: "<p>4 groupes : 1, 2, 3 et NULL. Les NULL forment un groupe à eux.</p>" });

add({ id: "g2-having", titre: "WHERE ou HAVING ?", notion: "HAVING", tables: ["commandes"],
  lecon: "WHERE filtre les lignes avant le GROUP BY. HAVING filtre les groupes après : c'est lui qui peut utiliser COUNT ou SUM.",
  exemple: "SELECT client_id, SUM(montant) AS total\nFROM commandes\nWHERE statut = 'payee'\nGROUP BY client_id\nHAVING SUM(montant) >= 50;",
  essais: ["Enlève le WHERE : les commandes annulées comptent aussi.", "Remplace le HAVING par HAVING COUNT(*) >= 2.", "Essaie WHERE SUM(montant) >= 50 : lis l'erreur."],
  enonce: "Les client_id qui ont au moins 2 commandes (tous statuts), avec leur nombre.",
  colonnes: ["client_id", "nb"],
  indices: ["GROUP BY client_id, puis un filtre sur le groupe.", "HAVING COUNT(*) >= 2"],
  ...same("SELECT client_id, COUNT(*) AS nb\nFROM commandes\nGROUP BY client_id\nHAVING COUNT(*) >= 2;"),
  explication: "<p>Clients 1 et 2. Ordre d'exécution : FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY.</p>" });

add({ id: "g3-count", titre: "COUNT(*), COUNT(col), COUNT(DISTINCT)", notion: "COUNT, DISTINCT", tables: ["commandes", "clients"],
  lecon: "COUNT(*) compte les lignes. COUNT(col) ignore les NULL. COUNT(DISTINCT col) compte les valeurs différentes.",
  exemple: "SELECT COUNT(*) AS lignes,\n       COUNT(client_id) AS avec_client,\n       COUNT(DISTINCT client_id) AS clients_differents\nFROM commandes;",
  essais: ["6, 5, 3 : la commande 14 n'a pas de client.", "Ajoute WHERE statut = 'payee'.", "Essaie SELECT DISTINCT statut FROM commandes;"],
  enonce: "Sur la table clients : le nombre de clients, le nombre de villes renseignées, le nombre de villes différentes.",
  colonnes: ["nb_clients", "nb_villes", "nb_villes_diff"],
  indices: ["Même idée que l'exemple, sur clients et la colonne ville.", "COUNT(*), COUNT(ville), COUNT(DISTINCT ville)"],
  ...same("SELECT COUNT(*) AS nb_clients,\n       COUNT(ville) AS nb_villes,\n       COUNT(DISTINCT ville) AS nb_villes_diff\nFROM clients;"),
  explication: "<p>5, 4, 2. Cam n'a pas de ville.</p>" });

add({ id: "g4-null", titre: "NULL : IS NULL et COALESCE", notion: "NULL, COALESCE", tables: ["clients"],
  lecon: "NULL veut dire inconnu. ville = NULL n'est jamais vrai : on écrit ville IS NULL. COALESCE(ville, 'Inconnue') remplace NULL par une valeur.",
  exemple: "SELECT nom, ville, COALESCE(ville, 'Inconnue') AS ville_ok\nFROM clients\nWHERE ville IS NULL OR ville = 'Paris';",
  essais: ["Remplace ville IS NULL par ville = NULL : Cam disparaît.", "Mets seulement WHERE ville <> 'Paris' : Cam n'y est pas non plus !", "Ajoute 1 + NULL AS test dans le SELECT : ça donne NULL."],
  enonce: "Le nombre de clients par ville, avec 'Inconnue' à la place de NULL.",
  colonnes: ["ville", "nb"],
  indices: ["COALESCE(ville, 'Inconnue') dans le SELECT et dans le GROUP BY.", "GROUP BY COALESCE(ville, 'Inconnue')"],
  ...same("SELECT COALESCE(ville, 'Inconnue') AS ville, COUNT(*) AS nb\nFROM clients\nGROUP BY COALESCE(ville, 'Inconnue');"),
  explication: "<p>Paris 2, Lyon 2, Inconnue 1. Retiens : toute comparaison avec NULL (=, <>, >) donne « inconnu », et la ligne n'est pas gardée.</p>" });

add({ id: "g5-case-when", titre: "CASE WHEN : des valeurs selon une condition", notion: "CASE WHEN", tables: ["commandes"],
  lecon: "CASE WHEN condition THEN valeur ELSE autre END. Mis dans un SUM, il permet de ne compter que certains cas.",
  exemple: "SELECT id, montant,\n       CASE WHEN montant >= 50 THEN 'gros' ELSE 'petit' END AS taille\nFROM commandes;",
  essais: ["Ajoute WHEN montant >= 70 THEN 'très gros' juste après CASE : le 1er WHEN vrai gagne.", "Enlève ELSE 'petit' : les autres deviennent NULL.", "Essaie : SELECT SUM(CASE WHEN statut = 'payee' THEN montant ELSE 0 END) AS paye FROM commandes;"],
  enonce: "Pour chaque client_id identifié (non NULL) : le montant payé et le montant annulé, en deux colonnes (0 si rien).",
  colonnes: ["client_id", "paye", "annule"],
  indices: ["SUM(CASE WHEN statut = 'payee' THEN montant ELSE 0 END)", "Pareil pour 'annulee', WHERE client_id IS NOT NULL, GROUP BY client_id."],
  ...same("SELECT client_id,\n       SUM(CASE WHEN statut = 'payee' THEN montant ELSE 0 END) AS paye,\n       SUM(CASE WHEN statut = 'annulee' THEN montant ELSE 0 END) AS annule\nFROM commandes\nWHERE client_id IS NOT NULL\nGROUP BY client_id;"),
  explication: "<p>1 : 50 et 30 ; 2 : 80 et 60 ; 3 : 20 et 0. C'est un pivot fait à la main.</p>" });

const at = EXOS.findIndex(x => x.id === "n1-row-number");
EXOS.splice(at < 0 ? EXOS.length : at, 0, ...B);
}
