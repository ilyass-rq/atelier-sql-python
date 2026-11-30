const initSqlJs = require("sql.js/dist/sql-asm.js"); const {PGlite}=require('../pg/x/package/dist/index.cjs');
const {DATASETS,EXOS,pgDatasetSql}=require('./exos.js'); const {compareResults}=require('./compare.js');
const T={1082:'date',1114:'ts'};
(async()=>{ const S=await initSqlJs();
 const pg=await PGlite.create({parsers:{1082:s=>s,1114:s=>s,1184:s=>s,1700:s=>Number(s),20:s=>Number(s)}});
 for(const k in DATASETS){ await pg.exec(`CREATE SCHEMA ${k}; SET search_path TO ${k}; ${pgDatasetSql(DATASETS[k].sql)}`); }
 for(const ex of EXOS){ const db=new S.Database(); db.exec(DATASETS[ex.dataset].sql); const r=db.exec(ex.solution); db.close(); const exp=r[r.length-1];
   await pg.exec('BEGIN'); await pg.exec(`SET LOCAL search_path TO ${ex.dataset}`);
   let got; try{ const q=await pg.query(ex.solution_pg||ex.solution,[],{rowMode:'array'}); got={columns:q.fields.map(f=>f.name), values:q.rows}; }catch(e){ got=null; console.log(ex.id,'ERR',e.message);} await pg.exec('ROLLBACK');
   if(got){const c=compareResults(got,exp,ex.ordered); console.log(ex.id.padEnd(24), c.ok?'OK':'FAIL '+c.detail+' '+JSON.stringify(got.values.slice(0,3)));}
 }
 // savepoint flow + error isolation
 await pg.exec('BEGIN; SET LOCAL search_path TO rh');
 for (const q of ['select 5/2, 5/2.0, now() is not null','select bad from employees','update employees set salary=0','select sum(salary) from employees']) { await pg.exec('SAVEPOINT sp'); try{ const r=await pg.query(q,[],{rowMode:'array'}); console.log(q,'->',JSON.stringify(r.rows), r.fields.length); await pg.exec('RELEASE SAVEPOINT sp'); }catch(e){ console.log(q,'ERR',e.message); await pg.exec('ROLLBACK TO SAVEPOINT sp'); } }
 await pg.exec('ROLLBACK'); const z=await pg.query('select sum(salary) from rh.employees'); console.log('after rollback', z.rows);
})();
