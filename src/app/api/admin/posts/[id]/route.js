import { crud } from '@/lib/adminCrud';

const { item } = crud('posts', {
  select: 't.*, bc.name AS category_name',
  from: 'posts t LEFT JOIN blog_categories bc ON bc.id = t.category_id',
  searchCols: ['t.title', 't.tags'],
  orderBy: 't.created_at DESC, t.id DESC',
  filters: { is_published: 't.is_published' },
  onCreate: (admin) => ({ author_id: admin.id }),
});

export const GET = item.GET;
export const PUT = item.PUT;
export const PATCH = item.PATCH;
export const DELETE = item.DELETE;
