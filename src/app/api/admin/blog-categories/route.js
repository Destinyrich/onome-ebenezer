import { crud } from '@/lib/adminCrud';

const { collection } = crud('blog-categories', {
  select: 't.*, (SELECT COUNT(*) FROM posts p WHERE p.category_id = t.id) AS post_count',
  searchCols: ['t.name', 't.slug'],
  orderBy: 't.name',
});

export const GET = collection.GET;
export const POST = collection.POST;
