const initSqlJs = require("sql.js/dist/sql-asm.js"); const SF=require('./snowflake.js'); const {DATASETS}=require('./exos.js');
initSqlJs().then(S=>{
 const run=(ds,q)=>{const db=new S.Database(); db.exec(DATASETS[ds].sql); SF.register(db); let t=SF.translate(q,'A'), r;
   try{ r=db.exec(t);}catch(e){ const t2=SF.translate(q,'B'); try{ r=db.exec(t2); t=t2;}catch(e2){ db.close(); return 'ERR '+e.message+' | '+t; } }
   db.close(); const x=r[r.length-1]; if(!x) return '(vide)'; const keep=x.columns.map((c,i)=>c.startsWith('__qualify')?-1:i).filter(i=>i>=0);
   return JSON.stringify(x.values.map(v=>keep.map(i=>v[i])));};
 const T=[
  ['rh',"select 5/2, 7/2*2, 10 / 4.0"],
  ['rh',"select DATEDIFF(day, '2026-01-30', '2026-03-01'), DATEDIFF('month','2025-12-31','2026-01-01'), DATEDIFF(year,'2025-12-31','2026-01-01'), DATEDIFF(week,'2026-10-25','2026-10-26')"],
  ['rh',"select DATEADD(month, 1, '2026-01-31'), DATEADD(day,-1,'2026-03-01'), DATEADD(year,1,'2024-02-29'), DATEADD(hour, 2, '2026-01-01')"],
  ['rh',"select DATE_TRUNC('month','2026-05-17'), DATE_TRUNC(week,'2026-10-30'), DATE_TRUNC(quarter,'2026-11-03'), LAST_DAY('2024-02-10'), YEAR(hire_date), MONTH(hire_date) from employees limit 1"],
  ['rh',"select '2026-01-05 10:22:00'::date, CAST('12.5' AS NUMBER(10,2)), 3::varchar || 'x', CAST(hire_date AS DATE), TO_DATE('2026-02-01'), DATE '2026-03-04', EXTRACT(year FROM hire_date) from employees limit 1"],
  ['rh',"select IFF(salary > 7000, 'haut', 'bas'), NVL(manager_id, 0), ZEROIFNULL(NULL), DIV0(1,0) from employees limit 2"],
  ['rh',"select department_id, LISTAGG(name, ', ') WITHIN GROUP (ORDER BY name) from employees group by department_id order by 1 limit 2"],
  ['rh',"select name from employees where name ILIKE '%LÉA%' or name ilike 'sophie%'"],
  ['rh',"select name, salary from employees qualify row_number() over (order by salary desc) <= 2"],
  ['rh',"select e.name, e.salary from employees e qualify row_number() over (partition by e.department_id order by e.salary desc) = 1 order by e.salary desc"],
  ['rh',"select name, salary, rank() over (order by salary desc) as rk from employees qualify rk = 1"],
  ['rh',"with t as (select * from employees qualify dense_rank() over (order by salary desc) = 2) select count(*) from t"],
  ['rh',"select department_id, avg(salary) a from employees group by department_id qualify rank() over (order by avg(salary) desc) = 1"],
  ['rh',"select CURRENT_DATE() is not null, MEDIAN(salary), COUNT_IF(salary > 7000) from employees"],
  ['rh',"select LEFT(name, 3), RIGHT(name,2), SPLIT_PART(name, ' ', 2), INITCAP('jean-paul dupont') from employees limit 1"],
  ['rh',"select concat('a','b'), 'x;y'"],
 ];
 for(const [ds,q] of T) console.log(q.slice(0,70).padEnd(72), '=>', run(ds,q));
});
