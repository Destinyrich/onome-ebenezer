import { query } from '@/lib/db';
import { handle, json } from '@/lib/http';
import { requireUser } from '@/lib/auth';
import { BOOK_LIST_COLUMNS, serializeOrderItem } from '@/lib/serializers';

export const GET = handle(async (request) => {
  const user = await requireUser(request);
  const rows = await query(
    `SELECT oi.id AS item_id, oi.order_id, oi.item_type, oi.rental_duration, oi.price,
            oi.rental_start, oi.rental_end, oi.is_returned, ${BOOK_LIST_COLUMNS}
     FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     JOIN books b ON b.id = oi.book_id
     LEFT JOIN categories c ON c.id = b.category_id
     WHERE o.user_id = ? AND oi.item_type = 'rent' AND oi.is_returned = 0
       AND oi.rental_end >= UTC_TIMESTAMP(6)
     ORDER BY oi.rental_end`,
    [user.id]
  );
  return json(rows.map(serializeOrderItem));
});
