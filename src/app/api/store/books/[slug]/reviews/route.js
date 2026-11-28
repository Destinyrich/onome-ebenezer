import { execute, queryOne } from '@/lib/db';
import { handle, json, readJson, HttpError } from '@/lib/http';
import { requireUser } from '@/lib/auth';
import { serializeReview } from '@/lib/serializers';

export const POST = handle(async (request, { params }) => {
  const user = await requireUser(request);
  const { slug } = await params;
  const body = await readJson(request);

  const rating = Number(body.rating);
  const comment = String(body.comment || '').trim();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new HttpError(400, 'Rating must be a whole number from 1 to 5.');
  if (!comment) throw new HttpError(400, 'Please write a comment.');

  const book = await queryOne('SELECT id FROM books WHERE slug = ?', [slug]);
  if (!book) throw new HttpError(404, 'Not found.');

  let result;
  try {
    result = await execute('INSERT INTO reviews (book_id, user_id, rating, comment) VALUES (?, ?, ?, ?)', [
      book.id, user.id, rating, comment,
    ]);
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') throw new HttpError(400, 'You have already reviewed this book.');
    throw e;
  }

  const row = await queryOne('SELECT * FROM reviews WHERE id = ?', [result.insertId]);
  return json(serializeReview({ ...row, first_name: user.first_name, last_name: user.last_name, email: user.email }), 201);
});
