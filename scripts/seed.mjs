import './env.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(fs.readFileSync(path.join(here, '..', 'db', 'seed-data.json'), 'utf8'));
const force = process.argv.includes('--force');

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const sample = (arr, n) => [...arr].sort(() => Math.random() - 0.5).slice(0, n);
const pick = (arr) => arr[rand(0, arr.length - 1)];
const daysFromNow = (d) => new Date(Date.now() + d * 86400000);

const conn = await mysql.createConnection({ uri: process.env.DATABASE_URL, timezone: 'Z' });
await conn.query("SET time_zone = '+00:00'");
const q = async (sql, params) => (await conn.query(sql, params))[0];

try {
  const [{ n }] = await q('SELECT COUNT(*) AS n FROM users');
  if (n > 0 && !force) {
    console.error('The database already has users. Refusing to seed (this would wipe existing data).');
    console.error('Use `npm run db:reset` for a fresh start, or `node scripts/seed.mjs --force` to wipe and re-seed.');
    process.exit(1);
  }
  if (n > 0) {
    await q('SET FOREIGN_KEY_CHECKS = 0');
    for (const t of ['comments', 'posts', 'blog_categories', 'order_items', 'orders', 'wishlist', 'reviews', 'books', 'categories', 'users']) {
      await q(`TRUNCATE TABLE \`${t}\``);
    }
    await q('SET FOREIGN_KEY_CHECKS = 1');
  }

  console.log('🌱 Seeding The Shelf database...');

  // ── Users ──
  console.log('  → Users...');
  const adminHash = await bcrypt.hash('admin1234', 10);
  const userHash = await bcrypt.hash('password123', 10);
  const adminId = (await q(
    "INSERT INTO users (username, email, password_hash, first_name, last_name, is_admin) VALUES ('admin', 'admin@theshelf.com', ?, 'Admin', 'User', 1)",
    [adminHash]
  )).insertId;

  const readers = [
    ['Amaka', 'Okafor', 'amaka@example.com'],
    ['Chidi', 'Nwosu', 'chidi@example.com'],
    ['Ngozi', 'Adeyemi', 'ngozi@example.com'],
    ['Emeka', 'Obi', 'emeka@example.com'],
    ['Fatima', 'Bello', 'fatima@example.com'],
    ['Tunde', 'Afolabi', 'tunde@example.com'],
  ];
  const cities = ['Lagos', 'Abuja', 'Kano', 'Port Harcourt', 'Ibadan', 'Onitsha'];
  const users = [];
  for (const [first, last, email] of readers) {
    const city = pick(cities);
    const phone = '+234 80' + rand(10000000, 99999999);
    const res = await q(
      `INSERT INTO users (username, email, password_hash, first_name, last_name, phone, city, country, address)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Nigeria', ?)`,
      [email.split('@')[0], email, userHash, first, last, phone, city, `${rand(1, 100)} Sample Street`]
    );
    users.push({ id: res.insertId, first_name: first, last_name: last, city, phone });
  }

  // ── Book categories ──
  console.log('  → Book categories...');
  const categoryIds = {};
  for (const c of data.categories) {
    const res = await q('INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)', [c.name, c.slug, c.description]);
    categoryIds[c.slug] = res.insertId;
  }

  // ── Books ──
  console.log('  → Books...');
  const books = [];
  for (const b of data.books) {
    const res = await q(
      `INSERT INTO books (title, slug, author_name, description, category_id, format, buy_price,
         rental_price_7, rental_price_14, rental_price_30, is_rentable, pages, duration_minutes,
         language, published_date, is_featured, is_available, stock)
       VALUES (?, ?, '[Author Name]', ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 'English', '2023-01-01', ?, 1, ?)`,
      [b.title, b.slug, b.description, categoryIds[b.category], b.format, b.buy_price,
       b.rental_price_7, b.rental_price_14, b.rental_price_30, b.pages, b.duration_minutes,
       b.is_featured ? 1 : 0, rand(5, 30)]
    );
    books.push({ id: res.insertId, ...b });
  }

  // ── Reviews ──
  console.log('  → Reviews...');
  let reviewCount = 0;
  for (const [bookIndex, book] of books.entries()) {
    for (const [i, user] of sample(users, rand(2, 5)).entries()) {
      const r = data.reviewComments[(i + bookIndex) % data.reviewComments.length];
      await q('INSERT INTO reviews (book_id, user_id, rating, comment) VALUES (?, ?, ?, ?)', [book.id, user.id, r.rating, r.comment]);
      reviewCount++;
    }
  }

  // ── Blog ──
  console.log('  → Blog categories & posts...');
  const blogCatIds = {};
  for (const c of data.blogCategories) {
    blogCatIds[c.slug] = (await q('INSERT INTO blog_categories (name, slug) VALUES (?, ?)', [c.name, c.slug])).insertId;
  }
  let commentCount = 0;
  for (const p of data.posts) {
    const res = await q(
      `INSERT INTO posts (title, slug, author_id, category_id, excerpt, content, tags, is_published, views)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.title, p.slug, adminId, blogCatIds[p.category], p.excerpt, p.content, p.tags, p.is_published ? 1 : 0, rand(120, 2400)]
    );
    for (const [i, user] of sample(users, rand(2, 4)).entries()) {
      await q('INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)', [
        res.insertId, user.id, data.commentTexts[i % data.commentTexts.length],
      ]);
      commentCount++;
    }
  }

  // ── Orders ──
  console.log('  → Sample orders...');
  const statuses = ['paid', 'paid', 'paid', 'shipped', 'delivered', 'processing'];
  let orderCount = 0;
  for (const [i, user] of users.slice(0, 4).entries()) {
    const selected = sample(books, rand(1, 3));
    const total = selected.reduce((s, b) => s + Number(b.buy_price), 0);
    const res = await q(
      `INSERT INTO orders (user_id, status, total_amount, shipping_name, shipping_address, shipping_city,
         shipping_country, shipping_phone, paystack_reference, paid_at)
       VALUES (?, ?, ?, ?, ?, ?, 'Nigeria', ?, ?, ?)`,
      [user.id, statuses[i], total.toFixed(2), `${user.first_name} ${user.last_name}`, `${rand(1, 50)} Sample Street`,
       user.city, user.phone, `SHELF-SEED-${String(i).padStart(4, '0')}`, daysFromNow(-rand(1, 30))]
    );
    for (const b of selected) {
      await q("INSERT INTO order_items (order_id, book_id, item_type, price) VALUES (?, ?, 'buy', ?)", [res.insertId, b.id, b.buy_price]);
    }
    orderCount++;
  }

  // An active rental for the first reader
  const renter = users[0];
  const rentalBook = books[0];
  const rentalOrder = await q(
    `INSERT INTO orders (user_id, status, total_amount, shipping_name, shipping_address, shipping_city,
       shipping_country, shipping_phone, paystack_reference, paid_at)
     VALUES (?, 'paid', ?, ?, '12 Test Lane', 'Lagos', 'Nigeria', '+234 800 000 0000', 'SHELF-RENT-0001', ?)`,
    [renter.id, rentalBook.rental_price_14, `${renter.first_name} ${renter.last_name}`, daysFromNow(-5)]
  );
  await q(
    `INSERT INTO order_items (order_id, book_id, item_type, rental_duration, price, rental_start, rental_end)
     VALUES (?, ?, 'rent', 14, ?, ?, ?)`,
    [rentalOrder.insertId, rentalBook.id, rentalBook.rental_price_14, daysFromNow(-5), daysFromNow(9)]
  );
  orderCount++;

  // ── Wishlists ──
  console.log('  → Wishlists...');
  for (const user of users) {
    for (const b of sample(books, rand(2, 5))) {
      await q('INSERT INTO wishlist (user_id, book_id) VALUES (?, ?)', [user.id, b.id]);
    }
  }

  console.log('\n✅ All done!');
  console.log(`   👤 Users:      ${users.length + 1} (1 admin + ${users.length} readers)`);
  console.log(`   📚 Categories: ${data.categories.length}`);
  console.log(`   📖 Books:      ${books.length}`);
  console.log(`   ⭐ Reviews:    ${reviewCount}`);
  console.log(`   ✍️  Blog posts: ${data.posts.length} (${data.posts.filter((p) => p.is_published).length} published)`);
  console.log(`   💬 Comments:   ${commentCount}`);
  console.log(`   🛒 Orders:     ${orderCount}`);
  console.log('\n   Admin login:  admin@theshelf.com / admin1234');
  console.log('   Reader login: amaka@example.com / password123');
} finally {
  await conn.end();
}
