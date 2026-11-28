import { crud } from '@/lib/adminCrud';

const { collection } = crud('posts', {
  select: 't.*, bc.name AS category_name',
  from: 'posts t LEFT JOIN blog_categories bc ON bc.id = t.category_id',
  searchCols: ['t.title', 't.tags'],
  orderBy: 't.created_at DESC, t.id DESC',
  filters: { is_published: 't.is_published' },
  onCreate: (admin) => ({ author_id: admin.id }),
});

export const GET = collection.GET;
export const POST = collection.POST;
