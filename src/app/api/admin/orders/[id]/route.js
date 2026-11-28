import { execute, queryOne } from '@/lib/db';
import { handle, json, readJson, HttpError } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { loadOrderItems, serializeOrder } from '@/lib/serializers';
import { ORDER_STATUSES } from '@/lib/adminConfig';

async function payload(id) {
  const order = await queryOne(
    `SELECT o.*, u.email AS user_email, u.username AS user_username
     FROM orders o JOIN users u ON u.id = o.user_id WHERE o.id = ?`,
    [id]
  );
  if (!order) throw new HttpError(404, 'Not found.');
  const items = await loadOrderItems([id]);
  return { ...serializeOrder(order, items.get(id) || []), paystack_access_code: undefined, user_email: order.user_email };
}

export const GET = handle(async (request, { params }) => {
  await requireAdmin(request);
  const id = Number((await params).id);
  if (!Number.isInteger(id)) throw new HttpError(404, 'Not found.');
  return json(await payload(id));
});

export const PATCH = handle(async (request, { params }) => {
  await requireAdmin(request);
  const id = Number((await params).id);
  if (!Number.isInteger(id)) throw new HttpError(404, 'Not found.');
  const { status } = await readJson(request);
  if (!ORDER_STATUSES.some(([v]) => v === status)) throw new HttpError(400, 'Choose a valid status.');

  const order = await queryOne('SELECT id, paid_at FROM orders WHERE id = ?', [id]);
  if (!order) throw new HttpError(404, 'Not found.');
  await execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);

  // Marking an unpaid order as fulfilled by hand: record the payment time and start any rental clocks.
  if (['paid', 'processing', 'shipped', 'delivered'].includes(status) && !order.paid_at) {
    await execute('UPDATE orders SET paid_at = UTC_TIMESTAMP(6) WHERE id = ?', [id]);
    await execute(
      `UPDATE order_items
       SET rental_start = UTC_TIMESTAMP(6), rental_end = UTC_TIMESTAMP(6) + INTERVAL rental_duration DAY
       WHERE order_id = ? AND item_type = 'rent' AND rental_duration IS NOT NULL AND rental_start IS NULL`,
      [id]
    );
  }
  return json(await payload(id));
});
