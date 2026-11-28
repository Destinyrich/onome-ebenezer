import { crud } from '@/lib/adminCrud';

const { item } = crud('categories', {
  select: 't.*, (SELECT COUNT(*) FROM books b WHERE b.category_id = t.id) AS book_count',
  searchCols: ['t.name', 't.slug'],
  orderBy: 't.name',
});

export const GET = item.GET;
export const PUT = item.PUT;
export const PATCH = item.PATCH;
export const DELETE = item.DELETE;
