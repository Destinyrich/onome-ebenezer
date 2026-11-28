import { query, queryOne } from '@/lib/db';
import { handle, json, getPaging, pageResponse } from '@/lib/http';
import { requireUser } from '@/lib/auth';
import { loadOrderItems, serializeOrder } from '@/lib/serializers';

export const GET = handle(async (request) => {
  const user = await requireUser(request);
  const paging = getPaging(request);

  const { n } = await queryOne('SELECT COUNT(*) AS n FROM orders WHERE user_id = ?', [user.id]);
  const orders = await query(
    'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?',
    [user.id, paging.size, paging.offset]
  );
  const items = await loadOrderItems(orders.map((o) => o.id));
  const results = orders.map((o) => serializeOrder(o, items.get(o.id) || []));
  return json(pageResponse(request, Number(n), results, paging));
});
