import { query, queryOne } from '@/lib/db';
import { handle, json } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';

export const GET = handle(async (request) => {
  await requireAdmin(request);
  const n = async (sql) => Number((await queryOne(sql)).n);

  const revenue = await queryOne(
    "SELECT COALESCE(SUM(total_amount), 0) AS total FROM orders WHERE status IN ('paid','processing','shipped','delivered')"
  );
  const byStatus = await query('SELECT status, COUNT(*) AS n FROM orders GROUP BY status');
  const recent = await query(
    `SELECT o.id, o.status, o.total_amount, o.created_at, COALESCE(NULLIF(o.shipping_name, ''), u.email) AS customer
     FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.created_at DESC, o.id DESC LIMIT 6`
  );
  return json({
    books: await n('SELECT COUNT(*) AS n FROM books'),
    users: await n('SELECT COUNT(*) AS n FROM users'),
    orders: await n('SELECT COUNT(*) AS n FROM orders'),
    pending_orders: await n("SELECT COUNT(*) AS n FROM orders WHERE status = 'pending'"),
    active_rentals: await n("SELECT COUNT(*) AS n FROM order_items WHERE item_type = 'rent' AND is_returned = 0 AND rental_end >= UTC_TIMESTAMP(6)"),
    published_posts: await n('SELECT COUNT(*) AS n FROM posts WHERE is_published = 1'),
    revenue: revenue.total,
    orders_by_status: Object.fromEntries(byStatus.map((r) => [r.status, Number(r.n)])),
    recent_orders: recent,
  });
});
