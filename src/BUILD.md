# Atelier SQL — sources
- exos.js : DATASETS + EXOS (ajouter un exo = un bloc en fin de tableau, id stable)
- compare.js : correction (colonnes, multiset de lignes, ordre si ordered)
- test.js : vérifie solutions + mauvaises réponses sous sql.js (npm i sql.js@1.10.3 codemirror@5.65.16)
- Build : template.html, remplacer /*__CMCSS__*/ (codemirror/lib/codemirror.css), /*__SQLJS__*/ (sql.js/dist/sql-asm.js, inliné : pas de wasm ni réseau), /*__EXOS__*/, /*__SF__*/ (snowflake.js), /*__COMPARE__*/ (sans les lignes module.exports). Tests Snowflake : sftest.js, sftest2.js.
- PostgreSQL (v10) : PGlite @electric-sql/pglite@0.3.15 (npm pack), publier dist/index.js + chunk-*.js + pglite.wasm sous `pglite/`, et pglite.data renommé `pglite/pglite-data.wasm` (.data n'est pas un type servi). Schéma par dataset, types via pgDatasetSql(). Test : pgtest.js.

## v31 (01/11) : pistes Python (Pyodide)
- Contenu : pyexos.js (Python entretien), pybases.js (bases), pyapi.js (Extraction d'API, `api` imite requests), pdexos.js (PYDATA + pandas entretien), pdbases.js (pandas pas à pas, insérés avant). Ordre de concaténation dans build.js (PYFILES).
- Moteur : pyengine.js (worker pyodide/worker.js = pyengine.js + pyworker-glue.js ; repli dans la page si le worker échoue ; localStorage `atelier-py-page`=1 force le repli). pyharness.py = exécution façon notebook + correction (inliné en PYHARNESS).
- Pyodide 0.27.7 (release GitHub pyodide-0.27.7.tar.bz2, jsdelivr bloqué). `.zip` n'est pas un type servi : publiés en `*.zip.wasm`, pyengine.js redirige les fetch ; lock réduit aux paquets publiés (numpy, pandas, dateutil, pytz, six, tzdata, jinja2, markupsafe, sqlite3).
- Build : `NM=<node_modules> node build.js <dist> <dossier pyodide extrait>` ; publier index.html + pyodide/* (pglite/ déjà publié, gardé).
- Tests : `node pydump.js > exos.json && python pytest_exos.py exos.json` (venv pandas 2.2.3) : solution passe, starter échoue, pièges (pieges.py) échouent. Puis test navigateur Playwright (toutes les solutions dans le vrai Pyodide).

## v41 (03/11) : piste « SQL : réflexes »
- Source de vérité = atelier-v40.html (la page publiée). `python3 build41.py` y applique les patchs v41 → atelier-v41.html.
- reflexes.js : dataset `bac` (customers, products, orders, order_items, orders_raw, logins, avec pièges), bac à sable (libre), 6 cours (lecon + exemple), 16 défis (chrono en s). Ajouter un défi = un R.push(...) avec solution / solution_pg / solution_sf.
- reflexes-ui.js : chrono + records (state.best, fusion = plus petit), labo des fenêtres, coloration des résultats (windowDeco), barre de mots-clés (#kwbar), fiche du bac à sable, mémo. reflexes.css.
- QUALIFY accepté en mode PostgreSQL (SF.qualifyOnly, forme A puis B).
- Test : node reflexes-test.js /chemin/s2p.js (s2p = bloc DATASETS…compareResults extrait de la page + qualifyOnly) avec sql.js 1.10.3 + @electric-sql/pglite 0.3.15.

## v42 (03/11) : boîte à outils
- `python3 build42.py` (remplace build41.py) : ajoute outils.js (table daily_revenue, OUTILS = 18 fiches, GUIDE, 19 défis variantes, tri de la piste), outils-ui.js (pages #boite-a-outils et #outil-<k>, couverture, lien « Outil » sur un défi après un essai), outils.css.
- Fiches outils : entrées libre + cache (hors liste). Ajouter un outil = une entrée OUTILS + son variantes[].
- Test : reflexes-test.js lit reflexes.js + outils.js.
- Reste à faire (v43) : ROLLUP/CUBE, CTE récursives, sous-requêtes corrélées, dates/calendrier, MERGE, pivot/unpivot, JSON, SCD2, EXPLAIN/index/sargabilité, Snowflake (pruning, clustering, coûts), transactions, modélisation, qualité, requêtes à corriger.

## v43 (04/11) : « SQL pas à pas » (une notion par page)
- Retour d'ilyass sur v41/v42 : « bourré d'infos, j'ai rien compris ; je veux apprendre une notion, la pratiquer, voir comment ça change ».
- `python3 build43.py` : + notions.js (dataset `mini` : ventes 8 lignes, connexions 8 lignes ; 8 notions n1…n8 : ROW_NUMBER, PARTITION BY, RANK/DENSE_RANK, top N, LAG, LEAD, cumul, îlots), notions-ui.js (fiche simple, exécution en direct pendant la frappe, cases changées en jaune, essais à cocher state.essais), notions.css (mode-notion : résultat juste sous l'éditeur, éditeur 150 px, sans Exécuter).
- Piste « SQL pas à pas » en premier dans le filtre Langage.

## v45-v47 (04/11)
- notions2.js (lot 1), notions3.js (lot 2), notions4.js (lot 3 : x1-x8, tables ca_jour, stock, arrivage, evenements JSONB).
- sfjson.js : en mode Snowflake, `col:champ.sous` → `json_extract(col, '$.champ.sous')` (enveloppe SF.translate, hors chaînes).
- v47 : en mode notion, poignée #vsplit visible sous l'éditeur, boutons #edSmall/#edBig (window.__editorBy, ±110 px), plus de hauteur forcée à 150 px.
- Tests : node /tmp/claude-0/w/rtest.js (multi-instructions, PG en transaction annulée) → « tout est bon ».

## v48 (04/11) : « Mots-clés → réflexe »
- Demande d'ilyass : après le pas à pas, des astuces « quand tu entends top 3, le plus récent, par rapport au meilleur… savoir quoi faire direct ».
- `python3 build48.py` (remplace build43.py, même base v40) : + motscles.js (MOTSCLES : groupes + lignes { k: mots-clés, o: outil, m: modèle, n: id de la notion } ; page libre `mots-cles` en fin de piste notions), motscles-ui.js (renderMotsCles, Coller dans l'éditeur, Copier, mode quiz qui cache les outils), motscles.css.
- La dernière notion (x8) a un bouton « Mots-clés → réflexe → ». Ajouter un mot-clé = une ligne dans MOTSCLES.

## v49 (04/11) : place sur iPad
- Demande d'ilyass : barre de mots-clés tactiles « à éliminer », et plus de commentaires pré-remplis dans l'espace requête des exos.
- #kwbar masquée (motscles.css), barre d'actions plus compacte. Starters sans commentaires (build48.py : starter() SQL, bouton « Écrire ma réponse », outils.js, motscles.js) ; les brouillons déjà enregistrés perdent les 2 lignes générées au chargement. La barre de symboles tactile (#keybar) est gardée.
- build48.py produit toujours atelier-v48.html (contenu v49).

## v50 (06/11) : seulement les tables utiles par exercice
- Demande d'ilyass : « pour chaque exo, les tables qu'il faut utiliser pour l'exo seulement ».
- tablesutiles.js : TABLES_UTILES = { id: [tables] } pour les 50 exos SQL + réflexes (cours et défis), déduit des solutions (toutes les tables citées dans solution / _pg / _sf / exemple). Pose ex.utiles. Ajouter un exo = une ligne ici.
- renderFiche : « Tables à utiliser (n) » + ligne discrète « Aussi dans la base, pas utiles ici : … ». Toute la base reste chargée dans l'éditeur. Modèle de départ = SELECT * FROM <dernière table utile> (les brouillons restés sur l'ancien modèle sont remplacés).
- Notions (champ tables) et Python/pandas (champ datasets) filtraient déjà ; bac à sable et fiches outils gardent toute la base.
- `python3 build50.py` (remplace build48.py) → atelier-v50.html (affiche v50).

## v51 (18/11) : notions peu demandées retirées
- Demande d'ilyass : « les moins demandés on les élimine de l'app ». Retirées de « SQL pas à pas » : s5-recursive, x1-first-last, x2-ntile, x3-frames, x7-json, x8-sargable (37 → 31 notions, total 147 → 141). Îlots (n8) gardée.
- `python3 build51.py` (remplace build50.py) : même build + bloc RETIREES (splice dans EXOS après tablesutiles.js) ; les sources notions*.js restent intactes (remettre une notion = l'enlever de RETIREES). Les ids des notions gardées ne changent pas (progression conservée), la numérotation affichée se recale seule.
- Mots-clés : la ligne reste, le bouton « Notion → » disparaît si la notion n'existe plus. Dernière notion = x6-merge, qui mène à « Mots-clés → réflexe ».

## v52 (18/11) : filtre Langage puis Piste
- Demande d'ilyass : « un filtre sur langage SQL ou Python », sans entrée vague (seulement les langages présents).
- `python3 build52.py` (remplace build51.py) : LANGUES = SQL (notions, sql, reflexes) et Python (bases, api, pandas, python). Nouveau select #fLangue « Langage » ; l'ancien #fLang devient « Piste » et ne liste que les pistes du langage choisi (+ « Toutes »). filt.langue stocké avec les filtres (déduit de filt.lang pour les anciens réglages). Colonne de la liste renommée « Piste ».
- Ajouter un langage (ex. PySpark) = une entrée LANGUES avec ses pistes.

## v53 (20/11) : piste « Python : boucles et fonctions »
- Demande d'ilyass : les exos Python faits dans le chat le 20/11 (son script fetch_meteo.py) dans l'Atelier, format règle courte + exemple chiffré + exo écrit seul.
- pyboucles.js : 13 exos bf-* (liste/dict, lire, liste de dicts, for, indentation, params Paris, params en boucle + append, ? SQL en une liste, def double, return vs print, recuperer_params, tous_les_params, jour le plus chaud). Exos « variable » : fn "_v" (setup S_VAR) ; exos « print » : fn "_sortie" (print enregistré) ; SQL : faux `con` qui vérifie le nombre de ? (fn "_inseres").
- Champs nouveaux : aecrire / attenduTxt (texte « À écrire »), case.montre = "" (cache le code d'appel), solApres (bouton « Voir la solution » seulement après le dernier indice).
- `python3 build53.py` : part de atelier-v52.html (= page publiée v52), insère pyboucles.js après pdbases, piste « boucles » en tête du langage Python → atelier-v53.html. Publiée (version 49).
- Tests : dump de pyboucles.js puis `python3 -I pytest_exos.py bf.json` (13/13, starters échouent) + pièges (virgule, Terminé dans la boucle, append hors boucle, return dans la boucle, print au lieu de return, villes au lieu du paramètre, mauvais nombre de ?).
