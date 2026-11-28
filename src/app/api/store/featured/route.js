import { query } from '@/lib/db';
import { handle, json } from '@/lib/http';
import { BOOK_LIST_COLUMNS, BOOK_LIST_FROM, serializeBookList } from '@/lib/serializers';

export const GET = handle(async () => {
  const rows = await query(
    `SELECT ${BOOK_LIST_COLUMNS} ${BOOK_LIST_FROM}
     WHERE b.is_featured = 1 AND b.is_available = 1 ORDER BY b.id LIMIT 6`
  );
  return json(rows.map(serializeBookList));
});
