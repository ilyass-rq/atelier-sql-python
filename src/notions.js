/* ==========================================================================
   v43 : PISTE « SQL pas à pas » (une notion par page)
   Petite base « mini » (8 ventes, 8 connexions) pour que tout le résultat tienne à l'écran.
   Chaque notion : lecon (2 lignes), table montrée, exemple (exécuté en direct pendant la frappe),
   essais (2-3 modifications à faire), puis un mini-exercice corrigé (enonce, colonnes, solution*).
   Concaténé après outils.js.
   ========================================================================== */
DATASETS.mini = {
  titre: "Mini : ventes et connexions",
  sql: `
CREATE TABLE ventes (
  vendeur  TEXT NOT NULL,
  jour     DATE NOT NULL,
  montant  INTEGER NOT NULL
);
INSERT INTO ventes VALUES
 ('Ali','2026-03-01',50),('Ali','2026-03-02',80),('Ali','2026-03-04',80),
 ('Bea','2026-03-01',120),('Bea','2026-03-03',40),('Bea','2026-03-05',90),
 ('Cam','2026-03-02',70),('Cam','2026-03-03',70);

CREATE TABLE connexions (
  user_id  INTEGER NOT NULL,
  jour     DATE NOT NULL
);
INSERT INTO connexions VALUES
 (1,'2026-03-01'),(1,'2026-03-02'),(1,'2026-03-03'),(1,'2026-03-05'),(1,'2026-03-06'),
 (2,'2026-03-02'),(2,'2026-03-03'),(2,'2026-03-07');
`};

{
const same = s => ({ solution: s, solution_pg: s, solution_sf: s });
const N = [];
const add = o => N.push(Object.assign({ piste: "notions", notionPage: true, dataset: "mini", ordered: false, niveau: "Débutant", table: "ventes" }, o));

add({ id: "n1-row-number", titre: "ROW_NUMBER : numéroter", notion: "ROW_NUMBER, ORDER BY",
  lecon: "ROW_NUMBER() donne 1, 2, 3… aux lignes. ORDER BY, dans les parenthèses du OVER, choisit qui passe en premier.",
  exemple: "SELECT vendeur, jour, montant,\n       ROW_NUMBER() OVER (ORDER BY montant DESC) AS rn\nFROM ventes;",
  essais: ["Remplace DESC par ASC. Qui a le n° 1 maintenant ?", "Remplace ORDER BY montant DESC par ORDER BY jour.", "Ali a deux ventes à 80. Ajoute , jour après DESC pour décider laquelle passe avant."],
  enonce: "Numérote les ventes de la plus ancienne (1) à la plus récente. Le même jour, ordre alphabétique du vendeur.",
  colonnes: ["vendeur", "jour", "rn"],
  indices: ["ORDER BY jour, vendeur dans le OVER.", "ROW_NUMBER() OVER (ORDER BY jour, vendeur) AS rn"],
  ...same("SELECT vendeur, jour,\n       ROW_NUMBER() OVER (ORDER BY jour, vendeur) AS rn\nFROM ventes;"),
  explication: "<p>Le 1er mars, Ali et Bea ont vendu : sans le 2e critère, l'ordre entre eux serait au hasard.</p>" });

add({ id: "n2-partition-by", titre: "PARTITION BY : par groupe", notion: "PARTITION BY",
  lecon: "PARTITION BY vendeur coupe la table en groupes, un par vendeur. Le compteur repart à 1 dans chaque groupe.",
  exemple: "SELECT vendeur, jour, montant,\n       ROW_NUMBER() OVER (PARTITION BY vendeur ORDER BY jour) AS rn\nFROM ventes;",
  essais: ["Enlève PARTITION BY vendeur. Le compteur ne repart plus à 1.", "Remets-le, et mets ORDER BY montant DESC : le n° 1 de chaque vendeur devient sa plus grosse vente.", "Mets PARTITION BY jour : un groupe par jour."],
  enonce: "Pour chaque vendeur, numérote ses ventes de la plus grosse (1) à la plus petite. À montant égal, la plus ancienne d'abord.",
  colonnes: ["vendeur", "jour", "montant", "rn"],
  indices: ["Groupe = vendeur, ordre = montant décroissant puis jour.", "ROW_NUMBER() OVER (PARTITION BY vendeur ORDER BY montant DESC, jour)"],
  ...same("SELECT vendeur, jour, montant,\n       ROW_NUMBER() OVER (PARTITION BY vendeur ORDER BY montant DESC, jour) AS rn\nFROM ventes;"),
  explication: "<p>Ordre à retenir dans les parenthèses : d'abord PARTITION BY (les groupes), puis ORDER BY (l'ordre dans le groupe).</p>" });

add({ id: "n3-rank", titre: "RANK et DENSE_RANK : les ex aequo", notion: "RANK, DENSE_RANK",
  lecon: "À égalité, ROW_NUMBER invente un ordre. RANK donne le même numéro puis saute (1, 1, 3). DENSE_RANK ne saute pas (1, 1, 2).",
  exemple: "SELECT vendeur, montant,\n       ROW_NUMBER() OVER (ORDER BY montant DESC) AS rn,\n       RANK()       OVER (ORDER BY montant DESC) AS rk,\n       DENSE_RANK() OVER (ORDER BY montant DESC) AS drk\nFROM ventes;",
  essais: ["Regarde les deux 80 : rn donne 3 et 4, rk et drk donnent 3 et 3.", "Regarde la ligne juste après : rk saute à 5, drk passe à 4.", "Ajoute PARTITION BY vendeur dans les trois OVER."],
  enonce: "Pour chaque vendeur, classe ses ventes par montant décroissant. Ex aequo = même rang, et pas de trou dans les rangs.",
  colonnes: ["vendeur", "montant", "rang"],
  indices: ["« Pas de trou » = DENSE_RANK.", "DENSE_RANK() OVER (PARTITION BY vendeur ORDER BY montant DESC) AS rang"],
  ...same("SELECT vendeur, montant,\n       DENSE_RANK() OVER (PARTITION BY vendeur ORDER BY montant DESC) AS rang\nFROM ventes;"),
  explication: "<p>Ali : 80, 80, 50 → 1, 1, 2. Avec RANK ce serait 1, 1, 3.</p>" });

add({ id: "n4-top-n", titre: "Top N : garder le n° 1", notion: "WITH + WHERE rn = 1",
  lecon: "Pour garder seulement rn = 1, il faut 2 étapes : calculer rn dans un WITH, puis filtrer. WHERE rn = 1 dans la même requête ne marche pas : rn n'existe pas encore.",
  exemple: "WITH t AS (\n  SELECT vendeur, jour, montant,\n         ROW_NUMBER() OVER (PARTITION BY vendeur ORDER BY montant DESC) AS rn\n  FROM ventes\n)\nSELECT *\nFROM t\nWHERE rn = 1;",
  essais: ["Mets rn <= 2 : les 2 plus grosses ventes de chaque vendeur.", "Mets ORDER BY jour DESC : la vente la plus récente de chaque vendeur.", "Bonus Snowflake : sans WITH, écris … FROM ventes QUALIFY ROW_NUMBER() OVER (…) = 1"],
  enonce: "La première vente (la plus ancienne) de chaque vendeur.",
  colonnes: ["vendeur", "jour", "montant"],
  indices: ["ROW_NUMBER() OVER (PARTITION BY vendeur ORDER BY jour) dans le WITH.", "Puis SELECT vendeur, jour, montant FROM t WHERE rn = 1."],
  ...same("WITH t AS (\n  SELECT vendeur, jour, montant,\n         ROW_NUMBER() OVER (PARTITION BY vendeur ORDER BY jour) AS rn\n  FROM ventes\n)\nSELECT vendeur, jour, montant\nFROM t\nWHERE rn = 1;"),
  explication: "<p>3 lignes, une par vendeur. C'est la question d'entretien la plus fréquente : « le dernier / le premier / le plus gros de chaque ».</p>" });

add({ id: "n5-lag", titre: "LAG : la ligne d'avant", notion: "LAG",
  lecon: "LAG(montant) lit le montant de la ligne d'avant, dans l'ordre de ORDER BY. La 1re ligne de chaque groupe n'a rien avant : NULL.",
  exemple: "SELECT vendeur, jour, montant,\n       LAG(montant) OVER (PARTITION BY vendeur ORDER BY jour) AS avant\nFROM ventes;",
  essais: ["Enlève PARTITION BY vendeur : la ligne d'avant peut être celle d'un autre vendeur.", "Ajoute la colonne : montant - LAG(montant) OVER (PARTITION BY vendeur ORDER BY jour) AS ecart", "Mets LAG(montant, 2) : deux lignes avant."],
  enonce: "Pour chaque vente : le jour de la vente précédente du même vendeur (NULL si c'est sa 1re vente).",
  colonnes: ["vendeur", "jour", "jour_avant"],
  indices: ["Cette fois on lit le jour, pas le montant.", "LAG(jour) OVER (PARTITION BY vendeur ORDER BY jour) AS jour_avant"],
  ...same("SELECT vendeur, jour,\n       LAG(jour) OVER (PARTITION BY vendeur ORDER BY jour) AS jour_avant\nFROM ventes;"),
  explication: "<p>Signal dans un énoncé : « précédent », « depuis la dernière fois », « évolution ».</p>" });

add({ id: "n6-lead", titre: "LEAD : la ligne d'après", notion: "LEAD",
  lecon: "LEAD, c'est l'inverse de LAG : la ligne d'après. La dernière ligne de chaque groupe n'a rien après : NULL.",
  exemple: "SELECT vendeur, jour, montant,\n       LEAD(jour) OVER (PARTITION BY vendeur ORDER BY jour) AS jour_suivant\nFROM ventes;",
  essais: ["Remplace LEAD par LAG et compare.", "Garde LEAD et mets ORDER BY jour DESC : il lit maintenant la vente d'avant.", "Remplace LEAD(jour) par LEAD(montant)."],
  enonce: "Pour chaque vente : le montant de la vente suivante du même vendeur (NULL si c'est sa dernière).",
  colonnes: ["vendeur", "jour", "montant_suivant"],
  indices: ["LEAD sur le montant, groupe par vendeur, ordre par jour.", "LEAD(montant) OVER (PARTITION BY vendeur ORDER BY jour) AS montant_suivant"],
  ...same("SELECT vendeur, jour,\n       LEAD(montant) OVER (PARTITION BY vendeur ORDER BY jour) AS montant_suivant\nFROM ventes;"),
  explication: "<p>Signal : « suivant », « prochaine », « jusqu'à la prochaine ».</p>" });

add({ id: "n7-cumul", titre: "SUM OVER : le cumul", notion: "SUM OVER",
  lecon: "SUM(montant) OVER (PARTITION BY vendeur ORDER BY jour) additionne depuis le début du groupe jusqu'à la ligne. Sans ORDER BY : le total du groupe, sur chaque ligne.",
  exemple: "SELECT vendeur, jour, montant,\n       SUM(montant) OVER (PARTITION BY vendeur ORDER BY jour) AS cumul\nFROM ventes;",
  essais: ["Enlève ORDER BY jour : chaque ligne affiche le total du vendeur.", "Enlève aussi PARTITION BY vendeur, garde OVER () : le total de toute la table.", "Remets tout et remplace SUM(montant) par COUNT(*)."],
  enonce: "Le cumul de toutes les ventes (tous vendeurs ensemble), jour après jour. Le même jour, ordre alphabétique du vendeur.",
  colonnes: ["vendeur", "jour", "cumul"],
  indices: ["Tous vendeurs ensemble = pas de PARTITION BY.", "SUM(montant) OVER (ORDER BY jour, vendeur) AS cumul"],
  ...same("SELECT vendeur, jour,\n       SUM(montant) OVER (ORDER BY jour, vendeur) AS cumul\nFROM ventes;"),
  explication: "<p>Le dernier cumul vaut 600, le total des 8 ventes.</p>" });

add({ id: "n8-ilots", titre: "Îlots : les jours qui se suivent", notion: "jour − ROW_NUMBER", table: "connexions",
  lecon: "Jours qui se suivent : 1, 2, 3 mars, et rn 1, 2, 3. Jour moins rn donne toujours le 28 février : même valeur = même série.",
  exemple: "SELECT user_id, jour,\n       ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY jour) AS rn,\n       date(jour, '-' || ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY jour) || ' days') AS groupe\nFROM connexions;",
  exemple_pg: "SELECT user_id, jour,\n       ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY jour) AS rn,\n       jour - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY jour))::int AS groupe\nFROM connexions;",
  exemple_sf: "SELECT user_id, jour,\n       ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY jour) AS rn,\n       DATEADD(day, -ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY jour), jour) AS groupe\nFROM connexions;",
  essais: ["Regarde user 1 : groupe 28/02 pour les 1, 2, 3 mars, puis 01/03 pour les 5 et 6 mars : deux séries.", "Regarde user 2 : combien de séries ?", "Étape suivante (l'exercice) : mets ce SELECT dans un WITH, puis GROUP BY user_id, groupe."],
  enonce: "Pour chaque série de jours consécutifs : user_id, premier jour, dernier jour, nombre de jours.",
  colonnes: ["user_id", "debut", "fin", "nb_jours"],
  indices: ["WITH t AS (le SELECT de l'exemple) puis SELECT user_id, MIN(jour), MAX(jour), COUNT(*) FROM t …", "… GROUP BY user_id, groupe"],
  solution: "WITH t AS (\n  SELECT user_id, jour,\n         date(jour, '-' || ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY jour) || ' days') AS groupe\n  FROM connexions\n)\nSELECT user_id, MIN(jour) AS debut, MAX(jour) AS fin, COUNT(*) AS nb_jours\nFROM t\nGROUP BY user_id, groupe;",
  solution_pg: "WITH t AS (\n  SELECT user_id, jour,\n         jour - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY jour))::int AS groupe\n  FROM connexions\n)\nSELECT user_id, MIN(jour) AS debut, MAX(jour) AS fin, COUNT(*) AS nb_jours\nFROM t\nGROUP BY user_id, groupe;",
  solution_sf: "WITH t AS (\n  SELECT user_id, jour,\n         DATEADD(day, -ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY jour), jour) AS groupe\n  FROM connexions\n)\nSELECT user_id, MIN(jour) AS debut, MAX(jour) AS fin, COUNT(*) AS nb_jours\nFROM t\nGROUP BY user_id, groupe;",
  explication: "<p>4 séries : user 1 (1-3 mars, 5-6 mars), user 2 (2-3 mars, 7 mars). Si une table a des doublons le même jour, fais d'abord un SELECT DISTINCT.</p>" });

EXOS.push(...N);
}
