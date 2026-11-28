import { listHandler } from '@/lib/adminCrud';

export const GET = listHandler({
  select: 't.id, t.content, t.created_at, p.title AS post_title, u.email AS user_email',
  from: 'comments t JOIN posts p ON p.id = t.post_id JOIN users u ON u.id = t.user_id',
  searchCols: ['p.title', 'u.email', 't.content'],
  orderBy: 't.created_at DESC, t.id DESC',
});
