// v50 : tables utiles par exercice (l'énoncé n'affiche que celles-ci ; toute la base reste chargée dans l'éditeur)
// Ajouter un exo = une ligne ici. Les pages notions ont déjà leur propre champ tables.
const TABLES_UTILES = {
  "dept-effectifs": ["departments","employees"], // Effectifs par département
  "dept-having": ["departments","employees"], // Départements bien payés
  "self-join-manager": ["employees"], // Plus payé que son manager
  "second-salaire": ["departments","employees"], // 2e salaire par département
  "lag-commandes": ["orders"], // Jours depuis la commande précédente
  "trois-mois-consecutifs": ["customers","orders"], // Clients actifs 3 mois d'affilée
  "supercloud": ["products","customer_contracts"], // Clients Supercloud
  "plus-longue-serie": ["logins"], // Plus longue série de connexions
  "series-commandes": ["customers","orders"], // Séries de commandes consécutives
  "cours-1-row-number": ["products"], // Cours 1 · ROW_NUMBER et ORDER BY
  "cours-2-partition": ["products","orders"], // Cours 2 · PARTITION BY
  "cours-3-sum-over": ["products","orders"], // Cours 3 · SUM OVER : total ou cumul
  "cours-4-filtrer-fenetre": ["products"], // Cours 4 · Filtrer sur rn : CTE ou QUALIFY
  "cours-5-jointures": ["customers","orders"], // Cours 5 · LEFT JOIN et ses pièges
  "cours-6-ilots": ["logins"], // Cours 6 · Îlots : jour moins rn
  "defi-count-null": ["customers"], // COUNT(*) vs COUNT(col)
  "defi-derniere-commande": ["orders"], // Dernière commande par client
  "defi-trois-rangs": ["products"], // ROW_NUMBER, RANK, DENSE_RANK côte à côte
  "defi-top3-strict": ["products"], // Top 3 par catégorie (exactement 3)
  "defi-top3-prix": ["products"], // Top 3 des prix, ex aequo inclus
  "defi-cumul": ["orders"], // CA cumulé par client
  "defi-ecart-jours": ["orders"], // Jours depuis la commande précédente
  "defi-part-pays": ["customers","orders"], // Part du client dans le CA de son pays
  "defi-top2-pays": ["customers","orders"], // Top 2 clients par pays
  "defi-dedoublonner": ["orders_raw"], // Dédoublonner une table d'ingestion
  "defi-not-in-null": ["customers","orders"], // Clients sans commande (piège NOT IN)
  "defi-left-join-where": ["customers","orders"], // LEFT JOIN + filtre : ON ou WHERE ?
  "defi-jamais-vendus": ["products","order_items"], // Produits jamais vendus
  "defi-fan-out": ["orders","order_items"], // Fan-out : CA et nombre d'articles
  "defi-series": ["logins"], // Séries de jours de connexion
  "defi-plus-longue-serie": ["logins"], // Plus longue série par client
  "defi-rn-montant": ["orders"], // Numéroter par montant
  "defi-deuxieme-prix": ["products"], // 2e prix le plus élevé par catégorie
  "defi-premiere-connexion": ["logins"], // Première connexion de chaque client
  "defi-lag-veille": ["daily_revenue"], // CA de la veille et écart
  "defi-lag-hausse": ["orders"], // Commandes en hausse
  "defi-lead-suivante": ["orders"], // Jours jusqu'à la prochaine commande
  "defi-first-value": ["orders"], // Écart avec la première commande
  "defi-last-value": ["orders"], // Dernier montant sur chaque ligne (piège)
  "defi-ntile": ["products"], // Quartiles de prix
  "defi-cumul-jour": ["daily_revenue"], // CA cumulé jour après jour
  "defi-cumul-global": ["orders"], // CA payé cumulé, toutes commandes
  "defi-part-categorie": ["products","orders","order_items"], // Part de chaque catégorie dans le CA
  "defi-au-dessus-moyenne": ["products"], // Plus cher que la moyenne de sa catégorie
  "defi-mm3": ["daily_revenue"], // Moyenne mobile sur 3 lignes
  "defi-somme-2": ["orders"], // Cette commande + la précédente
  "defi-mom": ["orders"], // CA mensuel vs mois précédent
  "defi-trois-jours": ["logins"], // Au moins 3 jours d'affilée
  "defi-trous": ["daily_revenue"], // Trous dans le CA journalier
  "defi-pivot-statut": ["customers","orders"], // Statuts en colonnes par pays
};
EXOS.forEach(x => { if (TABLES_UTILES[x.id]) x.utiles = TABLES_UTILES[x.id]; });
