/* v47 : mode Snowflake, chemins JSON « col:champ.sous_champ » → json_extract(col, '$.champ.sous_champ') (hors chaînes) */
(() => {
  if (!SF || SF.__json) return; SF.__json = true;
  const re = /(?<![:\w.])([A-Za-z_]\w*):(?!:)([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*)/g;
  const fix = sql => sql.split(/('(?:[^']|'')*')/).map((p, i) => i % 2 ? p : p.replace(re, (m, c, path) => `json_extract(${c}, '$.${path}')`)).join("");
  const t = SF.translate; SF.translate = (sql, mode) => t(fix(sql), mode);
})();
