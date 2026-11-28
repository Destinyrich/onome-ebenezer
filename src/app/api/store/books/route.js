import { query, queryOne } from '@/lib/db';
import { handle, json, getPaging, pageResponse, likeTerm } from '@/lib/http';
import { BOOK_LIST_COLUMNS, BOOK_LIST_FROM, serializeBookList } from '@/lib/serializers';

const ORDERINGS = {
  buy_price: 'b.buy_price',
  created_at: 'b.created_at',
  title: 'b.title',
};

export const GET = handle(async (request) => {
  const sp = request.nextUrl.searchParams;
  const where = ['b.is_available = 1'];
  const args = [];

  if (sp.get('format')) { where.push('b.format = ?'); args.push(sp.get('format')); }
  if (sp.get('category')) { where.push('c.slug = ?'); args.push(sp.get('category')); }
  if (sp.get('featured') === 'true') where.push('b.is_featured = 1');
  if (sp.get('rentable') === 'true') where.push('b.is_rentable = 1');

  const search = sp.get('search');
  if (search) {
    for (const term of search.split(/[\s,]+/).filter(Boolean)) {
      where.push('(b.title LIKE ? OR b.author_name LIKE ? OR b.description LIKE ?)');
      const t = likeTerm(term);
      args.push(t, t, t);
    }
  }

  const ordering = sp.get('ordering') || '';
  const column = ORDERINGS[ordering.replace(/^-/, '')];
  const orderBy = column ? `${column} ${ordering.startsWith('-') ? 'DESC' : 'ASC'}, b.id DESC` : 'b.id ASC';

  const paging = getPaging(request);
  const whereSql = `WHERE ${where.join(' AND ')}`;
  const { n } = await queryOne(`SELECT COUNT(*) AS n ${BOOK_LIST_FROM} ${whereSql}`, args);
  const rows = await query(
    `SELECT ${BOOK_LIST_COLUMNS} ${BOOK_LIST_FROM} ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
    [...args, paging.size, paging.offset]
  );
  return json(pageResponse(request, Number(n), rows.map(serializeBookList), paging));
});
