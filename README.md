# Atelier SQL

Plateforme d'entraînement SQL et Python qui tourne entièrement dans le navigateur : pas de serveur, pas de compte, rien à installer.

**Ouvrir l'atelier :** https://ilyass-rq.github.io/atelier-sql-python/

## Ce qu'il y a dedans

- **SQL** : exercices façon entretien (Run / Submit avec correction automatique), « SQL pas à pas » (une notion par page : ROW_NUMBER, PARTITION BY, top N, LAG/LEAD, cumuls, îlots…), défis chronométrés, boîte à outils.
- **Trois dialectes** : SQLite (sql.js), PostgreSQL 17 (PGlite) et un mode Snowflake (QUALIFY, `col:champ`, DATEDIFF…).
- **Python** : bases, boucles et fonctions, extraction d'API, pandas, exercices d'entretien, exécutés avec Pyodide.

La progression est gardée dans le navigateur (localStorage).

## Comment c'est fait

- `index.html` : l'application complète (CSS, JS, sql.js et les exercices sont inlinés).
- `pglite/` : PostgreSQL compilé en WebAssembly (PGlite 0.3.15).
- `pyodide/` : Python 3.12 en WebAssembly (Pyodide 0.27.7), avec numpy et pandas. Les `.zip` sont publiés en `.zip.wasm`, le moteur redirige les requêtes.
- `src/` : sources (exercices, interface, moteur de correction, tests) et `src/BUILD.md` pour reconstruire la page.

## Lancer en local

```bash
python3 -m http.server 8000
# puis http://localhost:8000
```

Un serveur est nécessaire (pas `file://`) pour PostgreSQL et Python.

---

Construit avec l'aide de Claude (Anthropic), comme outil personnel d'entraînement.
