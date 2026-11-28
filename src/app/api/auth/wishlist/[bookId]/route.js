import { execute, queryOne } from '@/lib/db';
import { handle, json, HttpError } from '@/lib/http';
import { requireUser } from '@/lib/auth';

export const POST = handle(async (request, { params }) => {
  const user = await requireUser(request);
  const { bookId } = await params;
  const id = Number(bookId);
  const book = Number.isInteger(id) ? await queryOne('SELECT id FROM books WHERE id = ?', [id]) : null;
  if (!book) throw new HttpError(404, { error: 'Book not found' });

  const removed = await execute('DELETE FROM wishlist WHERE user_id = ? AND book_id = ?', [user.id, id]);
  if (removed.affectedRows > 0) return json({ status: 'removed' });

  await execute('INSERT IGNORE INTO wishlist (user_id, book_id) VALUES (?, ?)', [user.id, id]);
  return json({ status: 'added' });
});
