/* ==========================================================================
   v48 : « Mots-clés → réflexe » : la dernière page de « SQL pas à pas ».
   L'énoncé dit X → l'outil → un mini-modèle à copier → la notion qui l'explique.
   t = ta table ; les noms de colonnes sont à adapter.
   ========================================================================== */
const MOTSCLES = [
  { g: "Classer, garder les meilleurs" },
  { k: ["top 3", "les 3 meilleurs de chaque…"], o: "ROW_NUMBER + QUALIFY <= 3", n: "n4-top-n",
    m: "SELECT *\nFROM t\nQUALIFY ROW_NUMBER() OVER (PARTITION BY groupe ORDER BY montant DESC) <= 3;" },
  { k: ["ex aequo inclus", "tous ceux qui ont le max"], o: "RANK = 1", n: "n3-rank",
    m: "SELECT *\nFROM t\nQUALIFY RANK() OVER (PARTITION BY groupe ORDER BY montant DESC) = 1;" },
  { k: ["le plus récent", "la dernière version", "dédoublonner"], o: "ROW_NUMBER … ORDER BY date DESC = 1", n: "w1-dedoublonner",
    m: "SELECT *\nFROM t\nQUALIFY ROW_NUMBER() OVER (PARTITION BY cle ORDER BY date_maj DESC) = 1;" },
  { k: ["top 10 %", "quartile", "décile"], o: "NTILE", n: "x2-ntile",
    m: "SELECT *, NTILE(4) OVER (ORDER BY montant DESC) AS quartile\nFROM t;" },

  { g: "Comparer à une autre ligne" },
  { k: ["par rapport au meilleur", "écart au max du groupe"], o: "MAX() OVER (PARTITION BY)", n: "n2-partition-by",
    m: "SELECT *,\n       MAX(montant) OVER (PARTITION BY groupe) - montant AS ecart_au_max\nFROM t;" },
  { k: ["part du total", "% du total"], o: "x / SUM(x) OVER (PARTITION BY)", n: "n2-partition-by",
    m: "SELECT *,\n       100.0 * montant / SUM(montant) OVER (PARTITION BY groupe) AS pct\nFROM t;" },
  { k: ["par rapport à la précédente", "évolution", "variation"], o: "LAG", n: "n5-lag",
    m: "SELECT *,\n       montant - LAG(montant) OVER (PARTITION BY groupe ORDER BY jour) AS evolution\nFROM t;" },
  { k: ["la suivante", "temps jusqu'au prochain"], o: "LEAD", n: "n6-lead",
    m: "SELECT *,\n       LEAD(jour) OVER (PARTITION BY groupe ORDER BY jour) AS jour_suivant\nFROM t;" },
  { k: ["premier achat", "dernier achat, sur chaque ligne"], o: "FIRST_VALUE (ORDER BY … DESC pour le dernier)", n: "x1-first-last",
    m: "SELECT *,\n       FIRST_VALUE(montant) OVER (PARTITION BY groupe ORDER BY jour) AS premier\nFROM t;" },
  { k: ["plus que la moyenne"], o: "AVG() OVER, puis filtrer", n: "s1-sous-requete",
    m: "SELECT *\nFROM t\nQUALIFY montant > AVG(montant) OVER (PARTITION BY groupe);" },

  { g: "Suites et cumuls" },
  { k: ["cumul", "depuis le début", "running total"], o: "SUM() OVER (ORDER BY)", n: "n7-cumul",
    m: "SELECT *,\n       SUM(montant) OVER (PARTITION BY groupe ORDER BY jour) AS cumul\nFROM t;" },
  { k: ["moyenne mobile", "sur les 7 derniers jours"], o: "ROWS BETWEEN 6 PRECEDING", n: "x3-frames",
    m: "SELECT *,\n       AVG(ca) OVER (ORDER BY jour ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS moy_7j\nFROM t;" },
  { k: ["consécutifs", "d'affilée", "série"], o: "Îlots : jour − ROW_NUMBER", n: "n8-ilots",
    m: "WITH n AS (\n  SELECT client, jour,\n         ROW_NUMBER() OVER (PARTITION BY client ORDER BY jour) AS rn\n  FROM t\n)\nSELECT client, MIN(jour) AS debut, COUNT(*) AS nb_jours\nFROM n\nGROUP BY client, jour - rn;   -- Snowflake : DATEADD(day, -rn, jour)" },

  { g: "Jointures" },
  { k: ["sans commande", "jamais", "qui n'ont pas"], o: "NOT EXISTS (ou LEFT JOIN … IS NULL)", n: "j6-not-in-null",
    m: "SELECT c.*\nFROM clients c\nWHERE NOT EXISTS (\n  SELECT 1 FROM commandes o WHERE o.client_id = c.id\n);" },
  { k: ["y compris ceux à 0", "tous les clients, même…"], o: "LEFT JOIN + COUNT(colonne de droite)", n: "j2-left-join",
    m: "SELECT c.id, COUNT(o.id) AS nb\nFROM clients c\nLEFT JOIN commandes o ON o.client_id = c.id\nGROUP BY c.id;" },
  { k: ["tous les jours, même vides"], o: "Calendrier + LEFT JOIN", n: "x5-calendrier",
    m: "SELECT cal.jour, COALESCE(t.ca, 0) AS ca\nFROM calendrier cal\nLEFT JOIN t ON t.jour = cal.jour;" },
  { k: ["paires", "comparer deux lignes de la même table"], o: "Self-join", n: "j5-self-join",
    m: "SELECT a.nom, b.nom AS manager\nFROM employes a\nJOIN employes b ON b.id = a.manager_id;" },
  { k: ["hiérarchie", "tous les niveaux sous un chef"], o: "WITH RECURSIVE", n: "s5-recursive",
    m: "WITH RECURSIVE h AS (\n  SELECT id, nom, 1 AS niveau FROM employes WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.id, e.nom, h.niveau + 1\n  FROM employes e JOIN h ON e.manager_id = h.id\n)\nSELECT * FROM h;" },

  { g: "Compter et regrouper" },
  { k: ["au moins N", "plus de N commandes"], o: "GROUP BY + HAVING", n: "g2-having",
    m: "SELECT client_id, COUNT(*) AS nb\nFROM t\nGROUP BY client_id\nHAVING COUNT(*) >= 3;" },
  { k: ["combien de … différents"], o: "COUNT(DISTINCT)", n: "g3-count",
    m: "SELECT COUNT(DISTINCT client_id) AS nb_clients\nFROM t;" },
  { k: ["taux de…", "combien parmi eux"], o: "SUM(CASE WHEN) ou COUNT_IF", n: "g5-case-when",
    m: "SELECT 100.0 * SUM(CASE WHEN statut = 'payee' THEN 1 ELSE 0 END) / COUNT(*) AS taux\nFROM t;" },
  { k: ["par mois", "mensuel"], o: "DATE_TRUNC + GROUP BY", n: "x4-dates",
    m: "SELECT DATE_TRUNC('month', jour) AS mois, SUM(montant) AS ca\nFROM t\nGROUP BY 1\nORDER BY 1;" },

  { g: "Écrire dans une table" },
  { k: ["mettre à jour ou insérer", "upsert"], o: "MERGE", n: "x6-merge",
    m: "MERGE INTO cible c\nUSING source s ON c.cle = s.cle\nWHEN MATCHED THEN UPDATE SET qte = s.qte\nWHEN NOT MATCHED THEN INSERT (cle, qte) VALUES (s.cle, s.qte);" }
];

EXOS.push({
  id: "mots-cles", piste: "notions", libre: true, motscles: true,
  titre: "Mots-clés → réflexe", niveau: "Libre", notion: "L'énoncé dit… → quoi écrire",
  dataset: "mini", ordered: false, colonnes: [], indices: [], solution: "", explication: "",
  starter: "SELECT * FROM ventes;\n"
});
