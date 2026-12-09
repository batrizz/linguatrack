// Database adapter: the same async API over SQLite (local) or Postgres (Supabase).
//   DATABASE_URL=postgres://...  -> Postgres (e.g. Supabase "Session pooler" connection string)
//   DATABASE_URL=pglite          -> in-memory Postgres (tests only; needs @electric-sql/pglite)
//   not set                      -> SQLite file (LT_DB or ./data/linguatrack.db)
// SQL is written in SQLite style with `?` placeholders; for Postgres the few
// dialect differences are translated here.
import fs from 'node:fs';
import path from 'node:path';

const PG_NOW = "to_char(now() at time zone 'utc', 'YYYY-MM-DD HH24:MI:SS')";
const PG_TODAY = "to_char(now() at time zone 'utc', 'YYYY-MM-DD')";

function toPg(sql) {
  let n = 0;
  return sql
    .replace(/datetime\('now'\)/g, PG_NOW)
    .replace(/date\('now'\)/g, PG_TODAY)
    .replace(/\bRANDOM\(\)/g, 'random()')
    .replace(/\?/g, () => '$' + ++n);
}
function schemaToPg(sql) {
  return toPg(sql
    .replace(/^PRAGMA.*$/gm, '')
    .replace(/\bINTEGER PRIMARY KEY\b(?!\s*\()/g, 'SERIAL PRIMARY KEY'));
}

// Parse a postgres URL whose password may contain unencoded symbols (@ # / ? % :),
// as people often paste it straight from the Supabase dashboard.
export function parsePgUrl(url) {
  const m = /^postgres(?:ql)?:\/\/(.*)$/s.exec(url.trim());
  if (!m) return { connectionString: url };
  const rest = m[1];
  // host part = after the last '@' that is followed by a host[:port]/db shape
  const at = rest.lastIndexOf('@');
  if (at < 0) return { connectionString: url };
  const userinfo = rest.slice(0, at), hostpart = rest.slice(at + 1);
  const colon = userinfo.indexOf(':');
  const dec = (v) => { try { return decodeURIComponent(v); } catch { return v; } };
  const user = dec(colon < 0 ? userinfo : userinfo.slice(0, colon));
  const password = colon < 0 ? undefined : dec(userinfo.slice(colon + 1));
  const u = new URL('postgres://x@' + hostpart);
  return { user, password, host: u.hostname, port: Number(u.port || 5432), database: dec(u.pathname.slice(1)) || 'postgres' };
}

export async function openDb({ url, sqlitePath }) {
  if (url) {
    let query, close;
    if (url === 'pglite') {
      const { PGlite } = await import('@electric-sql/pglite');
      const pgl = new PGlite();
      query = async (sql, params = []) => (await pgl.query(sql, params)).rows;
      const exec = async (sql) => pgl.exec(sql);
      close = () => pgl.close();
      return api('postgres', query, exec, close);
    }
    const pg = (await import('pg')).default;
    pg.types.setTypeParser(20, (v) => parseInt(v, 10));   // COUNT(*) etc. (bigint)
    pg.types.setTypeParser(1700, (v) => parseFloat(v));   // ROUND/AVG (numeric)
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
    const pool = new pg.Pool({ ...parsePgUrl(url), ssl: local ? false : { rejectUnauthorized: false }, max: 5 });
    query = async (sql, params = []) => (await pool.query(sql, params)).rows;
    close = () => pool.end();
    return api('postgres', query, (sql) => pool.query(sql), close);
  }
  const { DatabaseSync } = await import('node:sqlite');
  fs.mkdirSync(path.dirname(sqlitePath), { recursive: true });
  const db = new DatabaseSync(sqlitePath);
  return {
    dialect: 'sqlite',
    all: async (sql, ...p) => db.prepare(sql).all(...p),
    get: async (sql, ...p) => db.prepare(sql).get(...p),
    run: async (sql, ...p) => db.prepare(sql).run(...p),
    insert: async (sql, ...p) => Number(db.prepare(sql).run(...p).lastInsertRowid),
    exec: async (sql) => db.exec(sql),
    close: async () => db.close(),
  };
}

function api(dialect, query, exec, close) {
  return {
    dialect,
    all: (sql, ...p) => query(toPg(sql), p),
    get: async (sql, ...p) => (await query(toPg(sql), p))[0],
    run: async (sql, ...p) => { await query(toPg(sql), p); },
    insert: async (sql, ...p) => (await query(toPg(sql) + ' RETURNING id', p))[0].id,
    exec: (sql) => exec(schemaToPg(sql)),
    close,
  };
}
