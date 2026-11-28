import './env.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';

const here = path.dirname(fileURLToPath(import.meta.url));
const schema = fs.readFileSync(path.join(here, '..', 'db', 'schema.sql'), 'utf8');
const fresh = process.argv.includes('--fresh');

const TABLES = ['comments', 'posts', 'blog_categories', 'order_items', 'orders', 'wishlist', 'reviews', 'books', 'categories', 'users'];

const conn = await mysql.createConnection({ uri: process.env.DATABASE_URL, multipleStatements: true });
try {
  if (fresh) {
    console.log('Dropping existing tables…');
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const t of TABLES) await conn.query(`DROP TABLE IF EXISTS \`${t}\``);
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');
  }
  await conn.query(schema);
  console.log('✅ Database schema is up to date.');
} finally {
  await conn.end();
}
