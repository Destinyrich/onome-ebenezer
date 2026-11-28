import { queryOne } from '@/lib/db';
import { handle, json, HttpError } from '@/lib/http';
import { requireUser } from '@/lib/auth';
import { loadOrderItems, serializeOrder } from '@/lib/serializers';

export const GET = handle(async (request, { params }) => {
  const user = await requireUser(request);
  const { id } = await params;
  const order = Number.isInteger(Number(id))
    ? await queryOne('SELECT * FROM orders WHERE id = ? AND user_id = ?', [Number(id), user.id])
    : null;
  if (!order) throw new HttpError(404, 'Not found.');
  const items = await loadOrderItems([order.id]);
  return json(serializeOrder(order, items.get(order.id) || []));
});
