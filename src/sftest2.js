const initSqlJs = require("sql.js/dist/sql-asm.js"); const SF=require('./snowflake.js'); const {DATASETS,EXOS}=require('./exos.js'); const {compareResults}=require('./compare.js');
initSqlJs().then(S=>{
 const lite=(ds,q)=>{const db=new S.Database(); db.exec(DATASETS[ds].sql); const r=db.exec(q); db.close(); return r[r.length-1];};
 const sf=(ds,q)=>{const db=new S.Database(); db.exec(DATASETS[ds].sql); SF.register(db); let r; try{ r=db.exec(SF.translate(q,'A'));}catch(e){ r=db.exec(SF.translate(q,'B')); } db.close(); const x=r[r.length-1]; const keep=x.columns.map((c,i)=>c.startsWith('__qualify')?-1:i).filter(i=>i>=0); return {columns:keep.map(i=>x.columns[i]), values:x.values.map(v=>keep.map(i=>v[i]))};};
 for(const ex of EXOS){ const exp=lite(ex.dataset,ex.solution); const got=sf(ex.dataset, ex.solution_sf||ex.solution); const c=compareResults(got,exp,ex.ordered); console.log(ex.id.padEnd(24), c.ok?'OK':'FAIL '+c.detail, ex.id==='plus-longue-serie'?JSON.stringify(exp.values):''); }
 // wrong answers on new exo
 const ex=EXOS.find(e=>e.id==='plus-longue-serie'); const exp=lite(ex.dataset,ex.solution);
 const wrong=[`WITH g AS (SELECT user_id, date(login_ts) jour, julianday(date(login_ts)) - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_ts) ilot FROM logins), s AS (SELECT user_id, MIN(jour) debut, MAX(jour) fin, COUNT(*) nb FROM g GROUP BY user_id, ilot), c AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY nb DESC, fin DESC) rn FROM s) SELECT user_id, debut, fin, nb FROM c WHERE rn=1 AND nb>=3`,
  `WITH jours AS (SELECT DISTINCT user_id, date(login_ts) jour FROM logins), g AS (SELECT user_id, jour, julianday(jour) - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY jour) ilot FROM jours), s AS (SELECT user_id, MIN(jour) debut, MAX(jour) fin, COUNT(*) nb FROM g GROUP BY user_id, ilot), c AS (SELECT *, RANK() OVER (PARTITION BY user_id ORDER BY nb DESC) rn FROM s) SELECT user_id, debut, fin, nb FROM c WHERE rn=1 AND nb>=3`];
 for(const w of wrong){const c=compareResults(lite(ex.dataset,w),exp,false); console.log('  wrong ->', c.ok?'!!! ACCEPTED':c.detail+' '+(c.lignes||[]).join(' '));}
});
