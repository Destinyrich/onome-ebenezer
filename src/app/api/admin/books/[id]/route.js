import { crud } from '@/lib/adminCrud';

const { item } = crud('books', {
  select: 't.*, c.name AS category_name',
  from: 'books t LEFT JOIN categories c ON c.id = t.category_id',
  searchCols: ['t.title', 't.author_name'],
  orderBy: 't.created_at DESC, t.id DESC',
  filters: { format: 't.format' },
});

export const GET = item.GET;
export const PUT = item.PUT;
export const PATCH = item.PATCH;
export const DELETE = item.DELETE;
