const initSqlJs = require("sql.js/dist/sql-asm.js");
const { DATASETS, EXOS } = require("./exos.js");
const { compareResults } = require("./compare.js");
const WRONG = {
  "dept-effectifs": [`SELECT d.department_name, COUNT(*), COALESCE(SUM(e.salary),0) FROM departments d LEFT JOIN employees e ON e.department_id=d.department_id GROUP BY 1`,
    `SELECT d.department_name, COUNT(e.employee_id), SUM(e.salary) FROM departments d LEFT JOIN employees e ON e.department_id=d.department_id GROUP BY 1`,
    `SELECT d.department_name, COUNT(*), SUM(e.salary) FROM departments d JOIN employees e ON e.department_id=d.department_id GROUP BY 1`],
  "dept-having": [`SELECT d.department_name, COUNT(*), ROUND(AVG(e.salary),2) FROM employees e JOIN departments d USING(department_id) GROUP BY 1 HAVING AVG(salary)>6000`],
  "self-join-manager": [`SELECT e.name,e.salary,m.name,m.salary FROM employees e JOIN employees m ON m.employee_id=e.manager_id WHERE e.salary>=m.salary`],
  "second-salaire": [`WITH r AS (SELECT d.department_name,e.name,e.salary,RANK() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) rk FROM employees e JOIN departments d USING(department_id)) SELECT department_name,name,salary FROM r WHERE rk=2`,
    `WITH r AS (SELECT d.department_name,e.name,e.salary,ROW_NUMBER() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) rk FROM employees e JOIN departments d USING(department_id)) SELECT department_name,name,salary FROM r WHERE rk=2`],
  "lag-commandes": [`SELECT order_id,customer_id,order_date,CAST(julianday(order_date)-julianday(LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id)) AS INTEGER) FROM orders ORDER BY order_id DESC`,
    `SELECT order_id,customer_id,order_date,CAST(julianday(order_date)-julianday(LAG(order_date) OVER (ORDER BY customer_id, order_date, order_id)) AS INTEGER) FROM orders ORDER BY customer_id, order_date, order_id`],
  "trois-mois-consecutifs": [`WITH m AS (SELECT DISTINCT customer_id, CAST(strftime('%m',order_date) AS INT) idx FROM orders), s AS (SELECT customer_id, idx, LAG(idx,2) OVER (PARTITION BY customer_id ORDER BY idx) p FROM m) SELECT DISTINCT s.customer_id, c.name FROM s JOIN customers c USING(customer_id) WHERE idx-p=2`,
    `WITH m AS (SELECT customer_id, CAST(strftime('%Y',order_date) AS INT)*12+CAST(strftime('%m',order_date) AS INT) idx FROM orders), s AS (SELECT customer_id, idx, LAG(idx,2) OVER (PARTITION BY customer_id ORDER BY idx) p FROM m) SELECT DISTINCT s.customer_id, c.name FROM s JOIN customers c USING(customer_id) WHERE idx-p<=2`],
  "supercloud": [`SELECT customer_id FROM customer_contracts JOIN products USING(product_id) GROUP BY customer_id HAVING COUNT(*)>=3`],
};
initSqlJs().then(SQL => {
  console.log("sqlite", new SQL.Database().exec("select sqlite_version()")[0].values[0][0]);
  for (const ex of EXOS) {
    const run = q => { const db = new SQL.Database(); db.exec(DATASETS[ex.dataset].sql); const r = db.exec(q); db.close(); return r[r.length - 1]; };
    const exp = run(ex.solution);
    console.log("\n##", ex.id, exp.columns.join(","), "==", ex.colonnes.join(","));
    exp.values.forEach(v => console.log("  ", JSON.stringify(v)));
    for (const w of WRONG[ex.id] || []) { const c = compareResults(run(w), exp, ex.ordered); console.log("  wrong ->", c.ok ? "!!! ACCEPTED" : c.titre + " | " + c.detail + " " + (c.lignes || []).join(" ")); }
  }
  // alt solution: islands
  const db = new SQL.Database(); db.exec(DATASETS.commandes.sql);
  console.log(JSON.stringify(db.exec(`WITH mois AS (SELECT DISTINCT customer_id, CAST(strftime('%Y', order_date) AS INTEGER)*12+CAST(strftime('%m', order_date) AS INTEGER) idx FROM orders), grp AS (SELECT customer_id, idx, idx - ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY idx) AS ilot FROM mois) SELECT customer_id FROM grp GROUP BY customer_id, ilot HAVING COUNT(*) >= 3`)[0].values));
  const d2 = new SQL.Database(); d2.exec(DATASETS.supercloud.sql);
  console.log(JSON.stringify(d2.exec(`SELECT DISTINCT c.customer_id FROM customer_contracts c WHERE NOT EXISTS (SELECT 1 FROM products p WHERE NOT EXISTS (SELECT 1 FROM customer_contracts c2 JOIN products p2 ON p2.product_id = c2.product_id WHERE c2.customer_id = c.customer_id AND p2.product_category = p.product_category))`)[0].values));
});
