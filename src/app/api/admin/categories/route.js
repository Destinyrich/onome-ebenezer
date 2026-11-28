import { crud } from '@/lib/adminCrud';

const { collection } = crud('categories', {
  select: 't.*, (SELECT COUNT(*) FROM books b WHERE b.category_id = t.id) AS book_count',
  searchCols: ['t.name', 't.slug'],
  orderBy: 't.name',
});

export const GET = collection.GET;
export const POST = collection.POST;
