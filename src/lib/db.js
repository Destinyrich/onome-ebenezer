import mysql from 'mysql2/promise';

// Reuse one pool across hot reloads in development.
const g = globalThis;

function createPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.');
  }
  return mysql.createPool({
    uri: process.env.DATABASE_URL,
    connectionLimit: 10,
    timezone: 'Z',
    dateStrings: ['DATE'], // DATE columns as 'YYYY-MM-DD'; DATETIME as JS Date (ISO in JSON)
  });
}

export function getPool() {
  if (!g.__shelfPool) {
    const pool = createPool();
    // Make CURRENT_TIMESTAMP / UTC_TIMESTAMP and JS dates agree: everything is stored in UTC.
    pool.pool.on('connection', (conn) => conn.query("SET time_zone = '+00:00'"));
    g.__shelfPool = pool;
  }
  return g.__shelfPool;
}

/** Run a query and return the rows. */
export async function query(sql, params = []) {
  const [rows] = await getPool().query(sql, params);
  return rows;
}

/** Run a query and return the first row (or null). */
export async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  return rows[0] ?? null;
}

/** INSERT/UPDATE/DELETE: returns the mysql2 result header (insertId, affectedRows...). */
export async function execute(sql, params = []) {
  const [result] = await getPool().query(sql, params);
  return result;
}

/** Run several statements atomically. `fn` receives a connection with the same query() shape. */
export async function transaction(fn) {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const tx = {
      query: async (sql, params = []) => (await conn.query(sql, params))[0],
    };
    const result = await fn(tx);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
