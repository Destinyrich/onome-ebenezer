import { listHandler } from '@/lib/adminCrud';

export const GET = listHandler({
  select: 't.id, t.rating, t.comment, t.created_at, b.title AS book_title, u.email AS user_email',
  from: 'reviews t JOIN books b ON b.id = t.book_id JOIN users u ON u.id = t.user_id',
  searchCols: ['b.title', 'u.email', 't.comment'],
  orderBy: 't.created_at DESC, t.id DESC',
});
