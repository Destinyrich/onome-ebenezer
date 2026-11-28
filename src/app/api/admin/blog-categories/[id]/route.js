import { crud } from '@/lib/adminCrud';

const { item } = crud('blog-categories', {
  select: 't.*, (SELECT COUNT(*) FROM posts p WHERE p.category_id = t.id) AS post_count',
  searchCols: ['t.name', 't.slug'],
  orderBy: 't.name',
});

export const GET = item.GET;
export const PUT = item.PUT;
export const PATCH = item.PATCH;
export const DELETE = item.DELETE;
