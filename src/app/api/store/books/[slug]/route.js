import { query, queryOne } from '@/lib/db';
import { handle, json, HttpError } from '@/lib/http';
import { BOOK_LIST_COLUMNS, BOOK_LIST_FROM, serializeBookList, serializeReview } from '@/lib/serializers';

export const GET = handle(async (request, { params }) => {
  const { slug } = await params;
  const row = await queryOne(
    `SELECT ${BOOK_LIST_COLUMNS}, b.description, b.pages, b.duration_minutes, b.language, b.isbn,
            b.published_date, b.stock, b.created_at
     ${BOOK_LIST_FROM} WHERE b.slug = ?`,
    [slug]
  );
  if (!row) throw new HttpError(404, 'Not found.');

  const reviews = await query(
    `SELECT r.id, r.rating, r.comment, r.created_at, u.first_name, u.last_name, u.email
     FROM reviews r JOIN users u ON u.id = r.user_id WHERE r.book_id = ? ORDER BY r.id`,
    [row.id]
  );

  return json({
    ...serializeBookList(row),
    description: row.description,
    pages: row.pages,
    duration_minutes: row.duration_minutes,
    language: row.language,
    isbn: row.isbn,
    published_date: row.published_date,
    stock: row.stock,
    reviews: reviews.map(serializeReview),
    created_at: row.created_at,
  });
});
