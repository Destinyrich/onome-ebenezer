import { listHandler } from '@/lib/adminCrud';

export const GET = listHandler({
  select: `t.id, t.username, t.email, t.first_name, t.last_name, t.city, t.is_admin, t.created_at,
           TRIM(CONCAT(t.first_name, ' ', t.last_name)) AS full_name,
           (SELECT COUNT(*) FROM orders o WHERE o.user_id = t.id) AS order_count`,
  from: 'users t',
  searchCols: ['t.email', 't.username', 't.first_name', 't.last_name'],
  orderBy: 't.created_at DESC, t.id DESC',
});
