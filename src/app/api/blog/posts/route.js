import { query, queryOne } from '@/lib/db';
import { handle, json, getPaging, pageResponse, likeTerm } from '@/lib/http';
import { POST_LIST_COLUMNS, POST_LIST_FROM, serializePostList } from '@/lib/serializers';

export const GET = handle(async (request) => {
  const sp = request.nextUrl.searchParams;
  const where = ['p.is_published = 1'];
  const args = [];

  if (sp.get('category')) { where.push('bc.slug = ?'); args.push(sp.get('category')); }
  const search = sp.get('search');
  if (search) {
    for (const term of search.split(/[\s,]+/).filter(Boolean)) {
      where.push('(p.title LIKE ? OR p.excerpt LIKE ? OR p.tags LIKE ?)');
      const t = likeTerm(term);
      args.push(t, t, t);
    }
  }

  const paging = getPaging(request);
  const whereSql = `WHERE ${where.join(' AND ')}`;
  const { n } = await queryOne(`SELECT COUNT(*) AS n ${POST_LIST_FROM} ${whereSql}`, args);
  const rows = await query(
    `SELECT ${POST_LIST_COLUMNS} ${POST_LIST_FROM} ${whereSql}
     ORDER BY p.created_at DESC, p.id DESC LIMIT ? OFFSET ?`,
    [...args, paging.size, paging.offset]
  );
  return json(pageResponse(request, Number(n), rows.map(serializePostList), paging));
});
