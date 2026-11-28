import { randomUUID } from 'node:crypto';
import { execute, query, transaction } from '@/lib/db';
import { handle, json, readJson, HttpError } from '@/lib/http';
import { requireUser } from '@/lib/auth';
import { initPayment } from '@/lib/paystack';

const SHIPPING_FIELDS = {
  shipping_name: 200,
  shipping_address: 65535,
  shipping_city: 100,
  shipping_country: 100,
  shipping_phone: 20,
};

export const POST = handle(async (request) => {
  const user = await requireUser(request);
  const body = await readJson(request);

  // Validate shipping details
  const errors = {};
  const shipping = {};
  for (const [field, max] of Object.entries(SHIPPING_FIELDS)) {
    const value = String(body[field] ?? '').trim();
    if (!value) errors[field] = ['This field is required.'];
    else if (value.length > max) errors[field] = [`Ensure this field has no more than ${max} characters.`];
    shipping[field] = value;
  }
  if (!Array.isArray(body.items) || body.items.length === 0) errors.items = ['This list may not be empty.'];
  if (Object.keys(errors).length) throw new HttpError(400, errors);

  // Price everything from the database; never trust prices sent by the client.
  const ids = [...new Set(body.items.map((i) => Number(i?.book_id)).filter(Number.isInteger))];
  const books = ids.length ? await query('SELECT * FROM books WHERE id IN (?)', [ids]) : [];
  const byId = new Map(books.map((b) => [b.id, b]));

  let totalCents = 0;
  const lines = [];
  for (const item of body.items) {
    const book = byId.get(Number(item?.book_id));
    if (!book) throw new HttpError(400, { error: `Book ${item?.book_id} not found` });
    if (!book.is_available) throw new HttpError(400, { error: `"${book.title}" is not currently available` });

    const type = item.type === 'rent' ? 'rent' : 'buy';
    let duration = null;
    let price;
    if (type === 'rent') {
      duration = Number(item.rental_duration);
      if (![7, 14, 30].includes(duration)) throw new HttpError(400, { error: 'Invalid rental duration' });
      price = book.is_rentable ? book[`rental_price_${duration}`] : null;
      if (price == null) throw new HttpError(400, { error: `"${book.title}" is not available for a ${duration}-day rental` });
    } else {
      price = book.buy_price;
    }
    totalCents += Math.round(Number(price) * 100);
    lines.push({ book_id: book.id, type, duration, price });
  }

  const reference = `SHELF-${randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`;
  const orderId = await transaction(async (tx) => {
    const res = await tx.query(
      `INSERT INTO orders (user_id, total_amount, shipping_name, shipping_address, shipping_city,
                           shipping_country, shipping_phone, paystack_reference)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [user.id, (totalCents / 100).toFixed(2), shipping.shipping_name, shipping.shipping_address,
       shipping.shipping_city, shipping.shipping_country, shipping.shipping_phone, reference]
    );
    for (const l of lines) {
      await tx.query(
        'INSERT INTO order_items (order_id, book_id, item_type, rental_duration, price) VALUES (?, ?, ?, ?, ?)',
        [res.insertId, l.book_id, l.type, l.duration, l.price]
      );
    }
    return res.insertId;
  });

  const baseUrl = (process.env.APP_URL || request.nextUrl.origin).replace(/\/$/, '');
  let ps;
  try {
    ps = await initPayment({
      email: user.email,
      amountKobo: totalCents,
      reference,
      callbackUrl: `${baseUrl}/payment/verify?ref=${reference}`,
      metadata: { order_id: orderId, user: user.email },
    });
  } catch (e) {
    console.error('Paystack init failed', e);
    ps = null;
  }

  if (!ps?.status) {
    await execute('DELETE FROM orders WHERE id = ?', [orderId]);
    throw new HttpError(400, { error: 'Payment initialization failed', detail: ps });
  }

  await execute('UPDATE orders SET paystack_access_code = ? WHERE id = ?', [ps.data?.access_code || '', orderId]);
  return json(
    {
      order_id: orderId,
      reference,
      payment_url: ps.data.authorization_url,
      access_code: ps.data.access_code,
    },
    201
  );
});
