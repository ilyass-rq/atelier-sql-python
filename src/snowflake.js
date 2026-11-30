/* ==========================================================================
   SYNTAXE SNOWFLAKE
   Le moteur reste SQLite : chaque instruction est réécrite (QUALIFY, ::,
   CAST, LISTAGG, ILIKE, division décimale…) et les fonctions Snowflake
   courantes sont ajoutées au moteur (DATEDIFF, DATEADD, DATE_TRUNC, IFF…).
   ========================================================================== */
const SF = (() => {
  /* ---------- découpage en jetons ---------- */
  function tokenize(s) {
    const out = []; let i = 0;
    while (i < s.length) {
      const c = s[i], d = s[i + 1], st = i;
      let type;
      if (/\s/.test(c)) { while (i < s.length && /\s/.test(s[i])) i++; type = "ws"; }
      else if (c === "-" && d === "-") { const k = s.indexOf("\n", i); i = k < 0 ? s.length : k; type = "cmt"; }
      else if (c === "/" && d === "*") { const k = s.indexOf("*/", i + 2); i = k < 0 ? s.length : k + 2; type = "cmt"; }
      else if (c === "'" || c === '"' || c === "`") {
        i++;
        while (i < s.length) { if (s[i] === c) { if (s[i + 1] === c) { i += 2; continue; } i++; break; } i++; }
        type = c === "'" ? "str" : "qid";
      }
      else if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(d || ""))) { while (i < s.length && /[0-9.eE]/.test(s[i])) i++; type = "num"; }
      else if (/[A-Za-z_$]/.test(c)) { while (i < s.length && /[A-Za-z0-9_$]/.test(s[i])) i++; type = "word"; }
      else if ((c === ":" && d === ":") || (c === "|" && d === "|") || ((c === "<" || c === ">" || c === "!") && d === "=") || (c === "<" && d === ">")) { i += 2; type = "op"; }
      else { i++; type = "op"; }
      out.push({ t: type, v: s.slice(st, i) });
    }
    return out;
  }
  const join = toks => toks.map(t => t.v).join("");
  const W = (tok, w) => tok && tok.t === "word" && tok.v.toUpperCase() === w;
  const isOp = (tok, v) => tok && tok.t === "op" && tok.v === v;
  function nextSig(toks, i) { i++; while (i < toks.length && (toks[i].t === "ws" || toks[i].t === "cmt")) i++; return i; }
  function prevSig(toks, i) { i--; while (i >= 0 && (toks[i].t === "ws" || toks[i].t === "cmt")) i--; return i; }
  function matchParen(toks, i) { let d = 0; for (let k = i; k < toks.length; k++) { if (isOp(toks[k], "(")) d++; else if (isOp(toks[k], ")")) { d--; if (d === 0) return k; } } return toks.length - 1; }
  function matchParenBack(toks, i) { let d = 0; for (let k = i; k >= 0; k--) { if (isOp(toks[k], ")")) d++; else if (isOp(toks[k], "(")) { d--; if (d === 0) return k; } } return 0; }
  // indices des virgules de niveau 0 entre deux parenthèses
  function topLevelCommas(toks, a, b) { const r = []; let d = 0; for (let k = a + 1; k < b; k++) { if (isOp(toks[k], "(")) d++; else if (isOp(toks[k], ")")) d--; else if (d === 0 && isOp(toks[k], ",")) r.push(k); } return r; }
  const splice = (toks, a, b, text) => { toks.splice(a, b - a + 1, ...tokenize(text)); };

  const DATE_FUNCS = new Set(["DATEDIFF", "DATEADD", "TIMESTAMPDIFF", "TIMESTAMPADD", "DATE_TRUNC", "DATE_PART", "TIMEADD", "TIMEDIFF"]);
  function castType(t) {
    const u = t.toUpperCase().replace(/\s+/g, " ").trim();
    if (u === "DATE") return { fn: "TO_DATE" };
    if (/^(TIMESTAMP|DATETIME)/.test(u)) return { fn: "TO_TIMESTAMP" };
    if (/^(VARCHAR|STRING|TEXT|CHAR|CHARACTER)/.test(u)) return { as: "TEXT" };
    if (/^(NUMBER|NUMERIC|DECIMAL)\s*\(\s*\d+\s*,\s*([1-9]\d*)\s*\)/.test(u)) return { as: "REAL" };
    if (/^(NUMBER|NUMERIC|DECIMAL|INT|INTEGER|BIGINT|SMALLINT|TINYINT|BYTEINT)/.test(u)) return { as: "INTEGER" };
    if (/^(FLOAT|DOUBLE|REAL)/.test(u)) return { as: "REAL" };
    if (/^BOOLEAN/.test(u)) return { as: "INTEGER" };
    return { as: t };
  }

  /* ---------- réécritures simples ---------- */
  function rewriteBasics(toks) {
    for (let i = 0; i < toks.length; i++) {
      const tk = toks[i];
      if (tk.t !== "word" && tk.t !== "op") continue;
      const U = tk.v.toUpperCase();
      // ILIKE -> LIKE (SQLite : LIKE insensible à la casse pour l'ASCII)
      if (U === "ILIKE") { tk.v = "LIKE"; continue; }
      // CURRENT_DATE() / CURRENT_TIMESTAMP() / GETDATE()
      if (["CURRENT_DATE", "CURRENT_TIMESTAMP", "SYSDATE", "GETDATE", "CURRENT_TIME"].includes(U)) {
        const j = nextSig(toks, i);
        if (isOp(toks[j], "(") && isOp(toks[nextSig(toks, j)], ")")) { const k = nextSig(toks, j); toks.splice(i + 1, k - i); }
        if (U === "SYSDATE" || U === "GETDATE") tk.v = "CURRENT_TIMESTAMP";
        continue;
      }
      // DATE '2026-01-01' / TIMESTAMP '...'
      if ((U === "DATE" || U === "TIMESTAMP") && toks[nextSig(toks, i)] && toks[nextSig(toks, i)].t === "str") {
        const j = nextSig(toks, i); tk.v = (U === "DATE" ? "TO_DATE(" : "TO_TIMESTAMP(") + toks[j].v + ")"; toks.splice(i + 1, j - i); continue;
      }
      // DATEDIFF(day, ...) : la partie de date devient une chaîne
      if (DATE_FUNCS.has(U) || U === "LAST_DAY") {
        const p = nextSig(toks, i); if (!isOp(toks[p], "(")) continue;
        if (U === "LAST_DAY") {
          const e = matchParen(toks, p), cs = topLevelCommas(toks, p, e);
          if (cs.length) { const a = nextSig(toks, cs[0]); if (toks[a] && toks[a].t === "word") toks[a] = { t: "str", v: "'" + toks[a].v + "'" }; }
          continue;
        }
        const a = nextSig(toks, p);
        if (toks[a] && toks[a].t === "word" && isOp(toks[nextSig(toks, a)], ",")) toks[a] = { t: "str", v: "'" + toks[a].v + "'" };
        continue;
      }
      // EXTRACT(year FROM d) -> DATE_PART('year', d)
      if (U === "EXTRACT") {
        const p = nextSig(toks, i); if (!isOp(toks[p], "(")) continue;
        const e = matchParen(toks, p), a = nextSig(toks, p), f = nextSig(toks, a);
        if (toks[a].t === "word" && W(toks[f], "FROM")) {
          const expr = join(toks.slice(f + 1, e));
          splice(toks, i, e, `DATE_PART('${toks[a].v}', ${expr})`);
        }
        continue;
      }
    }
  }
  // expr::type et CAST(expr AS type)
  function rewriteCasts(toks) {
    for (let guard = 0; guard < 500; guard++) {
      let i = toks.findIndex(t => isOp(t, "::"));
      if (i < 0) break;
      // opérande gauche
      let l = prevSig(toks, i), a;
      if (isOp(toks[l], ")")) { a = matchParenBack(toks, l); const f = prevSig(toks, a); if (f >= 0 && toks[f].t === "word") a = f; }
      else { a = l; while (isOp(toks[a - 1], ".") && toks[a - 2] && (toks[a - 2].t === "word" || toks[a - 2].t === "qid")) a -= 2; }
      // type à droite
      let r = nextSig(toks, i), b = r;
      const n2 = nextSig(toks, b);
      if (isOp(toks[n2], "(")) b = matchParen(toks, n2);
      const left = join(toks.slice(a, l + 1)), type = join(toks.slice(r, b + 1));
      const ct = castType(type);
      splice(toks, a, b, ct.fn ? `${ct.fn}(${left})` : `CAST(${left} AS ${ct.as})`);
    }
    for (let i = 0; i < toks.length; i++) {
      if (!W(toks[i], "CAST") && !W(toks[i], "TRY_CAST")) continue;
      const p = nextSig(toks, i); if (!isOp(toks[p], "(")) continue;
      const e = matchParen(toks, p);
      let d = 0, asIdx = -1;
      for (let k = p + 1; k < e; k++) { if (isOp(toks[k], "(")) d++; else if (isOp(toks[k], ")")) d--; else if (d === 0 && W(toks[k], "AS")) asIdx = k; }
      if (asIdx < 0) continue;
      const expr = join(toks.slice(p + 1, asIdx)).trim(), type = join(toks.slice(asIdx + 1, e)).trim();
      const ct = castType(type);
      const rep = ct.fn ? `${ct.fn}(${expr})` : `CAST(${expr} AS ${ct.as})`;
      if (rep !== join(toks.slice(i, e + 1))) splice(toks, i, e, rep);
    }
  }
  // LISTAGG(x, sep) WITHIN GROUP (ORDER BY o) -> group_concat(x, sep ORDER BY o)
  function rewriteListagg(toks) {
    for (let i = 0; i < toks.length; i++) {
      if (!W(toks[i], "LISTAGG")) continue;
      const p = nextSig(toks, i); if (!isOp(toks[p], "(")) continue;
      const e = matchParen(toks, p);
      let args = join(toks.slice(p + 1, e)).trim();
      if (!topLevelCommas(toks, p, e).length) args += ", ''";
      let end = e, order = "";
      const w = nextSig(toks, e);
      if (W(toks[w], "WITHIN")) {
        const g = nextSig(toks, w), q = nextSig(toks, g);
        if (W(toks[g], "GROUP") && isOp(toks[q], "(")) { const qe = matchParen(toks, q); order = " " + join(toks.slice(q + 1, qe)).trim(); end = qe; }
      }
      splice(toks, i, end, `group_concat(${args}${order})`);
    }
  }
  // Snowflake : 5 / 2 = 2.5 (SQLite ferait une division entière)
  function rewriteDivision(toks) {
    for (let i = 0; i < toks.length; i++) if (isOp(toks[i], "/")) { toks.splice(i, 1, ...tokenize("* 1.0 /")); i += 4; }
  }

  /* ---------- QUALIFY ---------- */
  function depths(toks) { const ds = []; let d = 0; for (const t of toks) { if (isOp(t, ")")) d--; ds.push(d); if (isOp(t, "(")) d++; } return ds; }
  function rewriteQualify(toks, mode, counter) {
    for (let guard = 0; guard < 20; guard++) {
      const ds = depths(toks);
      const q = toks.findIndex(t => W(t, "QUALIFY"));
      if (q < 0) return true;
      const d = ds[q];
      let s0 = 0, s1 = toks.length;
      if (d > 0) {
        for (let k = q - 1; k >= 0; k--) if (isOp(toks[k], "(") && ds[k] === d - 1) { s0 = k + 1; break; }
        s1 = matchParen(toks, s0 - 1);
      }
      let sel = -1; for (let k = q - 1; k >= s0; k--) if (ds[k] === d && W(toks[k], "SELECT")) { sel = k; break; }
      if (sel < 0) return false;
      let from = -1; for (let k = sel + 1; k < q; k++) if (ds[k] === d && W(toks[k], "FROM")) { from = k; break; }
      let ce = s1; for (let k = q + 1; k < s1; k++) if (ds[k] === d && (W(toks[k], "ORDER") || W(toks[k], "LIMIT") || isOp(toks[k], ";"))) { ce = k; break; }
      const S = join(toks.slice(sel + 1, from < 0 ? q : from)).trim();
      const rest = from < 0 ? "" : join(toks.slice(from, q)).trim();
      const cond = join(toks.slice(q + 1, ce)).trim();
      const tail = join(toks.slice(ce, s1)).replace(/\b[A-Za-z_]\w*\.([A-Za-z_]\w*)/g, "$1");
      const k = counter.n++, qc = `__qualify_${k}`;
      const rep = mode === "A"
        ? `SELECT * FROM (SELECT ${S}, (${cond}) AS ${qc} ${rest}) AS __qq_${k} WHERE ${qc} ${tail}`
        : `SELECT * FROM (SELECT *, (${cond}) AS ${qc} FROM (SELECT ${S} ${rest}) AS __qb_${k}) AS __qq_${k} WHERE ${qc} ${tail}`;
      toks.splice(sel, s1 - sel, ...tokenize(rep + (s1 === toks.length ? "" : "")));
    }
    return true;
  }

  /* ---------- traduction d'une instruction ---------- */
  function translate(sql, mode = "A") {
    const toks = tokenize(sql);
    rewriteBasics(toks);
    rewriteCasts(toks);
    rewriteListagg(toks);
    rewriteDivision(toks);
    rewriteQualify(toks, mode, { n: 0 });
    return join(toks);
  }
  function hasQualify(sql) { return tokenize(sql).some(t => W(t, "QUALIFY")); }

  /* ---------- dates ---------- */
  const pad = (n, w = 2) => String(n).padStart(w, "0");
  function parse(v) {
    if (v === null || v === undefined) return null;
    if (typeof v === "number") { const d = new Date(Date.UTC(1970, 0, 1) + (v - 2440587.5) * 864e5); return { d, time: true }; }
    const m = String(v).trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?/);
    if (!m) return null;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)));
    return { d, time: m[4] !== undefined };
  }
  const fmtDate = d => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  const fmtTs = d => `${fmtDate(d)} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
  const out = (d, time) => time ? fmtTs(d) : fmtDate(d);
  function part(p) {
    const u = String(p).toLowerCase().replace(/^'|'$/g, "");
    const map = { y: "year", yy: "year", yyyy: "year", yr: "year", years: "year", year: "year", q: "quarter", qtr: "quarter", quarters: "quarter", quarter: "quarter",
      mm: "month", mon: "month", mons: "month", months: "month", month: "month", w: "week", wk: "week", weeks: "week", week: "week", weekofyear: "week",
      d: "day", dd: "day", days: "day", day: "day", dayofmonth: "day", h: "hour", hh: "hour", hours: "hour", hour: "hour", m: "minute", mi: "minute", min: "minute", minutes: "minute", minute: "minute",
      s: "second", sec: "second", seconds: "second", second: "second", dow: "dayofweek", dayofweek: "dayofweek", doy: "dayofyear", dayofyear: "dayofyear", dayofweekiso: "dayofweekiso", epoch_second: "epoch" };
    const r = map[u]; if (!r) throw new Error(`partie de date inconnue : ${p}`); return r;
  }
  const DAY = 864e5;
  const daysSinceEpoch = d => Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / DAY);
  function addMonths(d, n) {
    const y = d.getUTCFullYear(), m = d.getUTCMonth() + n, day = d.getUTCDate();
    const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return new Date(Date.UTC(y, m, Math.min(day, last), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()));
  }
  function trunc(p, d) {
    const y = d.getUTCFullYear(), m = d.getUTCMonth();
    switch (p) {
      case "year": return new Date(Date.UTC(y, 0, 1));
      case "quarter": return new Date(Date.UTC(y, m - m % 3, 1));
      case "month": return new Date(Date.UTC(y, m, 1));
      case "week": { const dow = (d.getUTCDay() + 6) % 7; return new Date(Date.UTC(y, m, d.getUTCDate() - dow)); }
      case "day": return new Date(Date.UTC(y, m, d.getUTCDate()));
      case "hour": return new Date(Date.UTC(y, m, d.getUTCDate(), d.getUTCHours()));
      case "minute": return new Date(Date.UTC(y, m, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes()));
      default: return d;
    }
  }
  function isoWeek(d) { const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); const dn = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - dn + 3); const fy = new Date(Date.UTC(t.getUTCFullYear(), 0, 4)); return 1 + Math.round(((t - fy) / DAY - 3 + ((fy.getUTCDay() + 6) % 7)) / 7); }
  function datePart(p, v) {
    const x = parse(v); if (!x) return null; const d = x.d;
    switch (part(p)) {
      case "year": return d.getUTCFullYear();
      case "quarter": return Math.floor(d.getUTCMonth() / 3) + 1;
      case "month": return d.getUTCMonth() + 1;
      case "week": return isoWeek(d);
      case "day": return d.getUTCDate();
      case "dayofweek": return d.getUTCDay();
      case "dayofweekiso": return (d.getUTCDay() + 6) % 7 + 1;
      case "dayofyear": return Math.round((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 1)) / DAY) + 1;
      case "hour": return d.getUTCHours();
      case "minute": return d.getUTCMinutes();
      case "second": return d.getUTCSeconds();
      case "epoch": return Math.floor(d / 1000);
    }
  }
  function dateDiff(p, a, b) {
    const x = parse(a), y = parse(b); if (!x || !y) return null;
    const A = x.d, B = y.d;
    switch (part(p)) {
      case "year": return B.getUTCFullYear() - A.getUTCFullYear();
      case "quarter": return (B.getUTCFullYear() * 4 + Math.floor(B.getUTCMonth() / 3)) - (A.getUTCFullYear() * 4 + Math.floor(A.getUTCMonth() / 3));
      case "month": return (B.getUTCFullYear() * 12 + B.getUTCMonth()) - (A.getUTCFullYear() * 12 + A.getUTCMonth());
      case "week": return Math.floor((daysSinceEpoch(B) + 3) / 7) - Math.floor((daysSinceEpoch(A) + 3) / 7);
      case "day": return daysSinceEpoch(B) - daysSinceEpoch(A);
      case "hour": return Math.floor(trunc("hour", B) / 36e5) - Math.floor(trunc("hour", A) / 36e5);
      case "minute": return Math.floor(trunc("minute", B) / 6e4) - Math.floor(trunc("minute", A) / 6e4);
      case "second": return Math.floor(B / 1e3) - Math.floor(A / 1e3);
      default: throw new Error(`DATEDIFF : partie non gérée ${p}`);
    }
  }
  function dateAdd(p, n, v) {
    const x = parse(v); if (!x || n === null) return null;
    const d = x.d; n = Math.trunc(Number(n)); let r, time = x.time;
    switch (part(p)) {
      case "year": r = addMonths(d, 12 * n); break;
      case "quarter": r = addMonths(d, 3 * n); break;
      case "month": r = addMonths(d, n); break;
      case "week": r = new Date(+d + 7 * n * DAY); break;
      case "day": r = new Date(+d + n * DAY); break;
      case "hour": r = new Date(+d + n * 36e5); time = true; break;
      case "minute": r = new Date(+d + n * 6e4); time = true; break;
      case "second": r = new Date(+d + n * 1e3); time = true; break;
      default: throw new Error(`DATEADD : partie non gérée ${p}`);
    }
    return out(r, time);
  }

  /* ---------- fonctions ajoutées au moteur ---------- */
  function register(db) {
    // sql.js déduit le nombre d'arguments de fn.length : on enregistre une version par arité
    const f = (name, fn, ...arities) => {
      if (!arities.length) { db.create_function(name, fn); return; }
      for (const n of arities) { const impl = fn; const w = [a => impl(a), (a, b) => impl(a, b), (a, b, c) => impl(a, b, c), (a, b, c, d) => impl(a, b, c, d), (a, b, c, d, e) => impl(a, b, c, d, e), (a, b, c, d, e, g) => impl(a, b, c, d, e, g)][n - 1]; db.create_function(name, w); }
    };
    f("DATEDIFF", dateDiff); f("TIMESTAMPDIFF", dateDiff); f("TIMEDIFF", dateDiff);
    f("DATEADD", dateAdd); f("TIMESTAMPADD", dateAdd); f("TIMEADD", dateAdd);
    f("DATE_TRUNC", (p, v) => { const x = parse(v); if (!x) return null; const pp = part(p); return out(trunc(pp, x.d), x.time); });
    f("DATE_PART", datePart);
    f("YEAR", v => datePart("year", v)); f("QUARTER", v => datePart("quarter", v)); f("MONTH", v => datePart("month", v));
    f("DAY", v => datePart("day", v)); f("DAYOFMONTH", v => datePart("day", v)); f("DAYOFWEEK", v => datePart("dayofweek", v));
    f("DAYOFWEEKISO", v => datePart("dayofweekiso", v)); f("DAYOFYEAR", v => datePart("dayofyear", v));
    f("WEEK", v => datePart("week", v)); f("WEEKOFYEAR", v => datePart("week", v)); f("WEEKISO", v => datePart("week", v));
    f("HOUR", v => datePart("hour", v)); f("MINUTE", v => datePart("minute", v)); f("SECOND", v => datePart("second", v));
    f("DAYNAME", v => { const x = parse(v); return x ? ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][x.d.getUTCDay()] : null; });
    f("MONTHNAME", v => { const x = parse(v); return x ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][x.d.getUTCMonth()] : null; });
    f("LAST_DAY", (v, p) => { const x = parse(v); if (!x) return null; const pp = p ? part(p) : "month"; const s = trunc(pp, x.d);
      const e = pp === "year" ? addMonths(s, 12) : pp === "quarter" ? addMonths(s, 3) : pp === "week" ? new Date(+s + 7 * DAY) : addMonths(s, 1); return fmtDate(new Date(+e - DAY)); }, 1, 2);
    f("TO_DATE", v => { const x = parse(v); return x ? fmtDate(x.d) : null; });
    f("TRY_TO_DATE", v => { const x = parse(v); return x ? fmtDate(x.d) : null; });
    f("TO_TIMESTAMP", v => { const x = parse(v); return x ? fmtTs(x.d) : null; });
    f("DATE_FROM_PARTS", (y, m, d) => fmtDate(new Date(Date.UTC(y, m - 1, d))));
    f("IFF", (c, a, b) => c ? a : b);
    f("NVL", (a, b) => a === null ? b : a); f("NVL2", (a, b, c) => a === null ? c : b);
    f("ZEROIFNULL", a => a === null ? 0 : a); f("NULLIFZERO", a => a === 0 ? null : a);
    f("DIV0", (a, b) => b === 0 ? 0 : (a === null || b === null ? null : a / b));
    f("DIV0NULL", (a, b) => (b === 0 || b === null) ? 0 : (a === null ? null : a / b));
    f("SQUARE", a => a === null ? null : a * a);
    f("TRUNCATE", (a, n) => { if (a === null) return null; const k = Math.pow(10, n || 0); return Math.trunc(a * k) / k; }, 1, 2);
    f("TRUNC", (a, n) => { if (a === null) return null; if (typeof a === "string" && parse(a)) { const x = parse(a); return out(trunc(part(n || "day"), x.d), false); } const k = Math.pow(10, n || 0); return Math.trunc(a * k) / k; }, 1, 2);
    f("GREATEST", (...a) => a.some(x => x === null) ? null : a.reduce((m, x) => x > m ? x : m), 2, 3, 4, 5, 6);
    f("LEAST", (...a) => a.some(x => x === null) ? null : a.reduce((m, x) => x < m ? x : m), 2, 3, 4, 5, 6);
    f("LEFT", (s, n) => s === null ? null : String(s).slice(0, n)); f("RIGHT", (s, n) => s === null ? null : (n <= 0 ? "" : String(s).slice(-n)));
    f("LEN", s => s === null ? null : String(s).length);
    f("SPLIT_PART", (s, sep, n) => { if (s === null) return null; const p = String(s).split(sep); const i = n < 0 ? p.length + n : n - 1; return p[i === -1 ? 0 : i] ?? ""; });
    f("CHARINDEX", (a, b, st) => b === null ? null : String(b).indexOf(a, (st || 1) - 1) + 1, 2, 3);
    f("CONTAINS", (a, b) => a === null || b === null ? null : (String(a).includes(b) ? 1 : 0));
    f("STARTSWITH", (a, b) => a === null || b === null ? null : (String(a).startsWith(b) ? 1 : 0));
    f("ENDSWITH", (a, b) => a === null || b === null ? null : (String(a).endsWith(b) ? 1 : 0));
    f("INITCAP", s => s === null ? null : String(s).toLowerCase().replace(/(^|[^\p{L}\p{N}])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()));
    f("LPAD", (s, n, p) => s === null ? null : String(s).padStart(n, p ?? " ").slice(0, n), 2, 3);
    f("RPAD", (s, n, p) => s === null ? null : String(s).padEnd(n, p ?? " ").slice(0, n), 2, 3);
    f("REGEXP_LIKE", (s, re) => s === null ? null : (new RegExp("^(?:" + re + ")$").test(s) ? 1 : 0));
    f("RLIKE", (s, re) => s === null ? null : (new RegExp("^(?:" + re + ")$").test(s) ? 1 : 0));
    f("REGEXP_SUBSTR", (s, re) => { if (s === null) return null; const m = String(s).match(new RegExp(re)); return m ? m[0] : null; });
    f("REGEXP_REPLACE", (s, re, r) => s === null ? null : String(s).replace(new RegExp(re, "g"), r ?? ""), 2, 3);
    f("REGEXP_COUNT", (s, re) => s === null ? null : (String(s).match(new RegExp(re, "g")) || []).length);
    f("TO_VARCHAR", v => v === null ? null : String(v)); f("TO_CHAR", v => v === null ? null : String(v));
    f("TO_NUMBER", v => v === null ? null : Number(v)); f("TO_DECIMAL", v => v === null ? null : Number(v));
    const agg = (name, init, step, fin) => db.create_aggregate(name, { init, step, finalize: fin });
    agg("MEDIAN", () => [], (s, v) => { if (v !== null) s.push(v); return s; }, s => { if (!s || !s.length) return null; s.sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; });
    agg("COUNT_IF", () => 0, (s, v) => s + (v ? 1 : 0), s => s || 0);
    agg("ANY_VALUE", () => null, (s, v) => s === null ? v : s, s => s);
    agg("BOOLOR_AGG", () => 0, (s, v) => s || (v ? 1 : 0), s => s);
    agg("BOOLAND_AGG", () => 1, (s, v) => s && (v ? 1 : 0), s => s);
  }

  return { translate, hasQualify, register, tokenize };
})();
if (typeof module !== "undefined") module.exports = SF;
