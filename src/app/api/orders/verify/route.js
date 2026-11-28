import { execute, queryOne } from '@/lib/db';
import { handle, json, readJson, HttpError } from '@/lib/http';
import { requireUser } from '@/lib/auth';
import { verifyPayment } from '@/lib/paystack';
import { loadOrderItems, serializeOrder } from '@/lib/serializers';

async function orderPayload(orderId) {
  const order = await queryOne('SELECT * FROM orders WHERE id = ?', [orderId]);
  const items = await loadOrderItems([orderId]);
  return serializeOrder(order, items.get(orderId) || []);
}

export const POST = handle(async (request) => {
  const user = await requireUser(request);
  const { reference } = await readJson(request);
  if (!reference) throw new HttpError(400, { error: 'Reference required' });

  const order = await queryOne('SELECT * FROM orders WHERE paystack_reference = ? AND user_id = ?', [
    String(reference),
    user.id,
  ]);
  if (!order) throw new HttpError(404, { error: 'Order not found' });

  if (order.status !== 'pending') {
    return json({ status: 'already_paid', order: await orderPayload(order.id) });
  }

  const ps = await verifyPayment(order.paystack_reference).catch((e) => {
    console.error('Paystack verify failed', e);
    return null;
  });
  const paidKobo = Number(ps?.data?.amount);
  const expectedKobo = Math.round(Number(order.total_amount) * 100);

  if (ps?.status && ps.data?.status === 'success' && paidKobo >= expectedKobo) {
    // Only the request that flips pending → paid starts the rental clocks.
    const res = await execute(
      "UPDATE orders SET status = 'paid', paid_at = UTC_TIMESTAMP(6) WHERE id = ? AND status = 'pending'",
      [order.id]
    );
    if (res.affectedRows > 0) {
      await execute(
        `UPDATE order_items
         SET rental_start = UTC_TIMESTAMP(6), rental_end = UTC_TIMESTAMP(6) + INTERVAL rental_duration DAY
         WHERE order_id = ? AND item_type = 'rent' AND rental_duration IS NOT NULL`,
        [order.id]
      );
    }
    return json({ status: 'success', order: await orderPayload(order.id) });
  }

  throw new HttpError(400, { status: 'failed', detail: ps });
});
