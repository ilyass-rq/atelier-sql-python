/* ==========================================================================
   v47 : « SQL pas à pas », lot 3 : FIRST/LAST_VALUE, NTILE, frames, dates,
   calendrier, MERGE, JSON, sargabilité + EXPLAIN. Ajoutées à la fin.
   ========================================================================== */
DATASETS.mini.sql += `
CREATE TABLE ca_jour (
  jour  DATE PRIMARY KEY,
  ca    INTEGER NOT NULL
);
INSERT INTO ca_jour VALUES ('2026-03-01',10),('2026-03-02',20),('2026-03-03',30),('2026-03-05',40),('2026-03-06',50);

CREATE TABLE stock (
  produit  TEXT PRIMARY KEY,
  qte      INTEGER NOT NULL
);
INSERT INTO stock VALUES ('Stylo',10),('Cahier',5),('Sac',2);

CREATE TABLE arrivage (
  produit  TEXT NOT NULL,
  qte      INTEGER NOT NULL
);
INSERT INTO arrivage VALUES ('Stylo',5),('Gomme',8);

CREATE TABLE evenements (
  id    INTEGER PRIMARY KEY,
  data  JSONB NOT NULL
);
INSERT INTO evenements VALUES
 (1,'{"type":"achat","montant":30,"appareil":{"os":"iOS"}}'),
 (2,'{"type":"vue","appareil":{"os":"iOS"}}'),
 (3,'{"type":"achat","montant":50,"appareil":{"os":"Android"}}'),
 (4,'{"type":"achat","montant":20,"appareil":{"os":"iOS"}}'),
 (5,'{"type":"vue","appareil":{"os":"Android"}}');
`;

{
const C = [];
const add = o => C.push(Object.assign({ piste: "notions", notionPage: true, dataset: "mini", ordered: false, niveau: "Moyen", lot: 3 }, o));
const same = s => ({ solution: s, solution_pg: s, solution_sf: s });

add({ id: "x1-first-last", titre: "FIRST_VALUE et LAST_VALUE", notion: "FIRST_VALUE, LAST_VALUE, frame", tables: ["ventes"],
  lecon: "FIRST_VALUE(x) met la valeur de la 1re ligne du groupe sur chaque ligne. Piège : LAST_VALUE s'arrête à la ligne courante si on ne lui dit pas d'aller jusqu'au bout.",
  exemple: "SELECT vendeur, jour, montant,\n       FIRST_VALUE(montant) OVER (PARTITION BY vendeur ORDER BY jour) AS premier,\n       LAST_VALUE(montant)  OVER (PARTITION BY vendeur ORDER BY jour) AS dernier\nFROM ventes;",
  essais: ["Regarde dernier : il recopie la ligne elle-même. C'est faux.", "Ajoute après ORDER BY jour du LAST_VALUE : ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING", "Autre astuce : FIRST_VALUE(montant) OVER (PARTITION BY vendeur ORDER BY jour DESC)."],
  enonce: "Sur chaque vente : le montant de la dernière vente du même vendeur.",
  colonnes: ["vendeur", "jour", "dernier"],
  indices: ["LAST_VALUE avec ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING…", "… ou FIRST_VALUE(montant) OVER (PARTITION BY vendeur ORDER BY jour DESC)."],
  ...same("SELECT vendeur, jour,\n       FIRST_VALUE(montant) OVER (PARTITION BY vendeur ORDER BY jour DESC) AS dernier\nFROM ventes;"),
  explication: "<p>Ali 80, Bea 90, Cam 70 sur toutes leurs lignes.</p>" });

add({ id: "x2-ntile", titre: "NTILE : couper en paquets", notion: "NTILE", tables: ["ventes"],
  lecon: "NTILE(4) range les lignes triées en 4 paquets de même taille : 1 = le premier quart, 4 = le dernier.",
  exemple: "SELECT vendeur, jour, montant,\n       NTILE(2) OVER (ORDER BY montant DESC, jour, vendeur) AS moitie\nFROM ventes;",
  essais: ["Remplace 2 par 4 : 4 paquets de 2 ventes.", "Remplace 2 par 3 : 8 ventes / 3, les premiers paquets ont une ligne de plus.", "Ajoute PARTITION BY vendeur."],
  enonce: "Range les 8 ventes en 4 quartiles, de la plus grosse (1) à la plus petite. À montant égal : le jour, puis le vendeur.",
  colonnes: ["vendeur", "jour", "quartile"],
  indices: ["NTILE(4) OVER (ORDER BY …)", "ORDER BY montant DESC, jour, vendeur"],
  ...same("SELECT vendeur, jour,\n       NTILE(4) OVER (ORDER BY montant DESC, jour, vendeur) AS quartile\nFROM ventes;"),
  explication: "<p>Paquets de lignes, pas de valeurs : deux montants égaux peuvent tomber dans deux quartiles différents.</p>" });

add({ id: "x3-frames", titre: "Frames : la moyenne mobile", notion: "ROWS BETWEEN", tables: ["ca_jour"],
  lecon: "ROWS BETWEEN 1 PRECEDING AND CURRENT ROW = la ligne d'avant + celle-ci. C'est une fenêtre qui glisse. Attention : ce sont des lignes, pas des jours (le 4 mars manque).",
  exemple: "SELECT jour, ca,\n       SUM(ca) OVER (ORDER BY jour ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS somme_2\nFROM ca_jour;",
  essais: ["Remplace 1 PRECEDING par 2 PRECEDING.", "Remplace SUM par AVG.", "Remplace toute la frame par ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW : c'est le cumul."],
  enonce: "Pour chaque jour : le CA et la moyenne des 3 dernières lignes (celle-ci comprise), arrondie à 1 décimale.",
  colonnes: ["jour", "ca", "mm3"],
  indices: ["AVG(ca) OVER (ORDER BY jour ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)", "ROUND(…, 1)"],
  ...same("SELECT jour, ca,\n       ROUND(AVG(ca) OVER (ORDER BY jour ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 1) AS mm3\nFROM ca_jour;"),
  explication: "<p>10, 15, 20, 30, 40. Le 5 mars mélange le 2, le 3 et le 5 : 3 lignes, mais 4 jours.</p>" });

add({ id: "x4-dates", titre: "Dates : tronquer et compter les jours", notion: "DATE_TRUNC, écart de dates", tables: ["ventes"],
  lecon: "Début du mois : DATE_TRUNC('month', jour). Écart en jours : PostgreSQL jour2 − jour1, Snowflake DATEDIFF(day, j1, j2), SQLite julianday(j2) − julianday(j1).",
  exemple: "SELECT jour,\n       date(jour, 'start of month') AS mois,\n       CAST(julianday(jour) - julianday('2026-03-01') AS INTEGER) AS jours_depuis_1er\nFROM ventes;",
  exemple_pg: "SELECT jour,\n       DATE_TRUNC('month', jour)::date AS mois,\n       jour - DATE '2026-03-01' AS jours_depuis_1er\nFROM ventes;",
  exemple_sf: "SELECT jour,\n       DATE_TRUNC('month', jour) AS mois,\n       DATEDIFF(day, '2026-03-01', jour) AS jours_depuis_1er\nFROM ventes;",
  essais: ["Remplace 'month' par 'year' (SQLite : 'start of year').", "Ajoute un jour : jour + 1 (PostgreSQL), DATEADD(day, 1, jour) (Snowflake), date(jour, '+1 day') (SQLite).", "Piège : EXTRACT(MONTH FROM jour) seul mélange mars 2025 et mars 2026."],
  enonce: "Par vendeur : sa première vente, sa dernière vente, et le nombre de jours entre les deux.",
  colonnes: ["vendeur", "premiere", "derniere", "jours"],
  indices: ["MIN(jour), MAX(jour), GROUP BY vendeur.", "L'écart entre MAX et MIN, avec la syntaxe de ton moteur."],
  solution: "SELECT vendeur, MIN(jour) AS premiere, MAX(jour) AS derniere,\n       CAST(julianday(MAX(jour)) - julianday(MIN(jour)) AS INTEGER) AS jours\nFROM ventes\nGROUP BY vendeur;",
  solution_pg: "SELECT vendeur, MIN(jour) AS premiere, MAX(jour) AS derniere,\n       MAX(jour) - MIN(jour) AS jours\nFROM ventes\nGROUP BY vendeur;",
  solution_sf: "SELECT vendeur, MIN(jour) AS premiere, MAX(jour) AS derniere,\n       DATEDIFF(day, MIN(jour), MAX(jour)) AS jours\nFROM ventes\nGROUP BY vendeur;",
  explication: "<p>Ali 3, Bea 4, Cam 1.</p>" });

add({ id: "x5-calendrier", titre: "Calendrier : faire apparaître les jours vides", notion: "calendrier + LEFT JOIN", tables: ["ca_jour"],
  lecon: "Un jour sans vente n'existe pas dans la table. Pour le voir, on fabrique tous les jours (WITH RECURSIVE), puis LEFT JOIN la table dessus.",
  exemple: "WITH RECURSIVE cal AS (\n  SELECT '2026-03-01' AS jour\n  UNION ALL\n  SELECT date(jour, '+1 day') FROM cal WHERE jour < '2026-03-06'\n)\nSELECT jour FROM cal;",
  exemple_pg: "WITH RECURSIVE cal AS (\n  SELECT DATE '2026-03-01' AS jour\n  UNION ALL\n  SELECT jour + 1 FROM cal WHERE jour < DATE '2026-03-06'\n)\nSELECT jour FROM cal;",
  exemple_sf: "WITH RECURSIVE cal AS (\n  SELECT TO_DATE('2026-03-01') AS jour\n  UNION ALL\n  SELECT DATEADD(day, 1, jour) FROM cal WHERE jour < '2026-03-06'\n)\nSELECT jour FROM cal;",
  essais: ["6 jours, le 4 mars compris.", "Ajoute : LEFT JOIN ca_jour c ON c.jour = cal.jour, et c.ca dans le SELECT.", "Le 4 mars a ca NULL : entoure-le de COALESCE(c.ca, 0)."],
  enonce: "Chaque jour du 1er au 6 mars avec son CA, 0 si aucune vente.",
  colonnes: ["jour", "ca"],
  indices: ["Garde le calendrier de l'exemple.", "SELECT cal.jour, COALESCE(c.ca, 0) FROM cal LEFT JOIN ca_jour c ON c.jour = cal.jour"],
  solution: "WITH RECURSIVE cal AS (\n  SELECT '2026-03-01' AS jour\n  UNION ALL\n  SELECT date(jour, '+1 day') FROM cal WHERE jour < '2026-03-06'\n)\nSELECT cal.jour, COALESCE(c.ca, 0) AS ca\nFROM cal\nLEFT JOIN ca_jour c ON c.jour = cal.jour;",
  solution_pg: "WITH RECURSIVE cal AS (\n  SELECT DATE '2026-03-01' AS jour\n  UNION ALL\n  SELECT jour + 1 FROM cal WHERE jour < DATE '2026-03-06'\n)\nSELECT cal.jour, COALESCE(c.ca, 0) AS ca\nFROM cal\nLEFT JOIN ca_jour c ON c.jour = cal.jour;",
  solution_sf: "WITH RECURSIVE cal AS (\n  SELECT TO_DATE('2026-03-01') AS jour\n  UNION ALL\n  SELECT DATEADD(day, 1, jour) FROM cal WHERE jour < '2026-03-06'\n)\nSELECT cal.jour, COALESCE(c.ca, 0) AS ca\nFROM cal\nLEFT JOIN ca_jour c ON c.jour = cal.jour;",
  explication: "<p>6 lignes, le 4 mars à 0. En PostgreSQL on peut aussi écrire generate_series ; en Snowflake, une table calendrier.</p>" });

add({ id: "x6-merge", titre: "MERGE : mettre à jour ou insérer", notion: "MERGE, upsert", tables: ["stock", "arrivage"],
  lecon: "MERGE compare une source à une table cible sur une clé : si la clé existe, UPDATE ; sinon, INSERT. Ici chaque exécution repart des données d'origine.",
  exemple: "INSERT INTO stock (produit, qte)\nSELECT produit, qte FROM arrivage WHERE true\nON CONFLICT (produit) DO UPDATE SET qte = stock.qte + excluded.qte;\n\nSELECT * FROM stock;",
  exemple_pg: "MERGE INTO stock s\nUSING arrivage a ON s.produit = a.produit\nWHEN MATCHED THEN UPDATE SET qte = s.qte + a.qte\nWHEN NOT MATCHED THEN INSERT (produit, qte) VALUES (a.produit, a.qte);\n\nSELECT * FROM stock;",
  exemple_sf: "-- En vrai Snowflake : MERGE (passe en PostgreSQL pour l'essayer ici).\n-- Le moteur du mode Snowflake n'a que l'upsert :\nINSERT INTO stock (produit, qte)\nSELECT produit, qte FROM arrivage WHERE true\nON CONFLICT (produit) DO UPDATE SET qte = stock.qte + excluded.qte;\n\nSELECT * FROM stock;",
  essais: ["Stylo passe de 10 à 15 (UPDATE), Gomme apparaît (INSERT).", "Remplace s.qte + a.qte par a.qte : on écrase au lieu d'ajouter.", "Ajoute avant le 1er WHEN : WHEN MATCHED AND a.qte = 0 THEN DELETE"],
  enonce: "Applique l'arrivage au stock en REMPLAÇANT la quantité (pas en l'ajoutant), puis affiche tout le stock.",
  colonnes: ["produit", "qte"],
  indices: ["WHEN MATCHED THEN UPDATE SET qte = a.qte", "Termine par SELECT * FROM stock; : c'est ce SELECT qui est corrigé."],
  solution: "INSERT INTO stock (produit, qte)\nSELECT produit, qte FROM arrivage WHERE true\nON CONFLICT (produit) DO UPDATE SET qte = excluded.qte;\nSELECT produit, qte FROM stock;",
  solution_pg: "MERGE INTO stock s\nUSING arrivage a ON s.produit = a.produit\nWHEN MATCHED THEN UPDATE SET qte = a.qte\nWHEN NOT MATCHED THEN INSERT (produit, qte) VALUES (a.produit, a.qte);\nSELECT produit, qte FROM stock;",
  solution_sf: "INSERT INTO stock (produit, qte)\nSELECT produit, qte FROM arrivage WHERE true\nON CONFLICT (produit) DO UPDATE SET qte = excluded.qte;\nSELECT produit, qte FROM stock;",
  explication: "<p>Stylo 5, Cahier 5, Sac 2, Gomme 8. En Data Engineering, MERGE sert à charger une table sans créer de doublons (chargement idempotent).</p>" });

add({ id: "x7-json", titre: "JSON : lire dans une colonne", notion: "JSON", tables: ["evenements"],
  lecon: "Lire un champ JSON : PostgreSQL data->>'type', Snowflake data:type::string, SQLite json_extract(data, '$.type'). Champ imbriqué : appareil puis os.",
  exemple: "SELECT id,\n       json_extract(data, '$.type') AS type,\n       json_extract(data, '$.montant') AS montant,\n       json_extract(data, '$.appareil.os') AS os\nFROM evenements;",
  exemple_pg: "SELECT id,\n       data->>'type' AS type,\n       (data->>'montant')::int AS montant,\n       data->'appareil'->>'os' AS os\nFROM evenements;",
  exemple_sf: "SELECT id,\n       data:type::string AS type,\n       data:montant::int AS montant,\n       data:appareil.os::string AS os\nFROM evenements;",
  essais: ["Les vues n'ont pas de montant : NULL.", "Ajoute WHERE type = 'achat' (en PostgreSQL : WHERE data->>'type' = 'achat').", "Lis un champ qui n'existe pas (par exemple prix) : NULL, pas d'erreur."],
  enonce: "Le montant total des achats par OS.",
  colonnes: ["os", "total"],
  indices: ["Filtre sur le type 'achat', groupe par l'OS.", "SUM du montant (en PostgreSQL : (data->>'montant')::int)."],
  solution: "SELECT json_extract(data, '$.appareil.os') AS os, SUM(json_extract(data, '$.montant')) AS total\nFROM evenements\nWHERE json_extract(data, '$.type') = 'achat'\nGROUP BY 1;",
  solution_pg: "SELECT data->'appareil'->>'os' AS os, SUM((data->>'montant')::int) AS total\nFROM evenements\nWHERE data->>'type' = 'achat'\nGROUP BY 1;",
  solution_sf: "SELECT data:appareil.os::string AS os, SUM(data:montant::int) AS total\nFROM evenements\nWHERE data:type::string = 'achat'\nGROUP BY 1;",
  explication: "<p>iOS 50, Android 50. En PostgreSQL, -> garde du JSON, ->> donne du texte.</p>" });

add({ id: "x8-sargable", titre: "Index et EXPLAIN : le WHERE qui va vite", notion: "sargabilité, EXPLAIN", tables: ["ventes"],
  lecon: "EXPLAIN montre comment la base lit la table. Une fonction sur la colonne dans le WHERE empêche d'utiliser l'index : la base lit tout. Écris une plage sur la colonne brute.",
  exemple: "CREATE INDEX idx_jour ON ventes (jour);\n\nEXPLAIN QUERY PLAN\nSELECT * FROM ventes\nWHERE jour >= '2026-03-02' AND jour < '2026-03-04';",
  exemple_pg: "CREATE INDEX idx_jour ON ventes (jour);\nSET enable_seqscan = off;  -- table minuscule : on force l'index pour la démo\n\nEXPLAIN\nSELECT * FROM ventes\nWHERE jour >= '2026-03-02' AND jour < '2026-03-04';",
  exemple_sf: "-- Snowflake n'a pas d'index : il élimine des micro-partitions (pruning) avec le même genre de WHERE.\n-- Démo ici avec le moteur du navigateur :\nCREATE INDEX idx_jour ON ventes (jour);\n\nEXPLAIN QUERY PLAN\nSELECT * FROM ventes\nWHERE jour >= '2026-03-02' AND jour < '2026-03-04';",
  essais: ["Lis le plan : Index Scan (PostgreSQL) ou SEARCH … USING INDEX (autres) : l'index sert.", "Remplace le WHERE par WHERE EXTRACT(DAY FROM jour) = 2 (SQLite : strftime('%d', jour) = '02') : Seq Scan / SCAN, l'index ne sert plus.", "Remets la plage : c'est ça, « sargable »."],
  enonce: "Les ventes de Cam du 2 au 3 mars inclus, avec une plage sur jour (aucune fonction sur la colonne).",
  colonnes: ["vendeur", "jour", "montant"],
  indices: ["jour >= '2026-03-02' AND jour < '2026-03-04'", "Plus AND vendeur = 'Cam'."],
  ...same("SELECT vendeur, jour, montant\nFROM ventes\nWHERE vendeur = 'Cam'\n  AND jour >= '2026-03-02' AND jour < '2026-03-04';"),
  explication: "<p>2 lignes. Réflexe : < le jour d'après plutôt que <= le dernier jour, ça marche aussi avec des heures.</p>" });

EXOS.push(...C);
}
