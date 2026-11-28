import './env.mjs';
import mysql from 'mysql2/promise';

// Usage: npm run make-admin -- someone@example.com   (add --remove to take admin access away)
const email = process.argv[2];
const remove = process.argv.includes('--remove');
if (!email || email.startsWith('--')) {
  console.error('Usage: npm run make-admin -- user@example.com [--remove]');
  process.exit(1);
}

const conn = await mysql.createConnection({ uri: process.env.DATABASE_URL });
try {
  const [res] = await conn.query('UPDATE users SET is_admin = ? WHERE email = ?', [remove ? 0 : 1, email.trim().toLowerCase()]);
  if (res.affectedRows === 0) {
    console.error(`No user found with email ${email}. Register the account first.`);
    process.exit(1);
  }
  console.log(`✅ ${email} ${remove ? 'is no longer an admin' : 'is now an admin'}.`);
} finally {
  await conn.end();
}
