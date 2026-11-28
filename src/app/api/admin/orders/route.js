import { listHandler } from '@/lib/adminCrud';

export const GET = listHandler({
  select: `t.id, t.status, t.total_amount, t.created_at, t.paystack_reference,
           COALESCE(NULLIF(t.shipping_name, ''), u.email) AS customer, u.email AS user_email,
           (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = t.id) AS item_count`,
  from: 'orders t JOIN users u ON u.id = t.user_id',
  searchCols: ['CAST(t.id AS CHAR)', 'u.email', 't.shipping_name', 't.paystack_reference'],
  orderBy: 't.created_at DESC, t.id DESC',
  filters: { status: 't.status' },
});
