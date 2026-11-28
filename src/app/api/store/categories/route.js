import { query } from '@/lib/db';
import { handle, json } from '@/lib/http';

export const GET = handle(async () => {
  const rows = await query('SELECT id, name, slug, description FROM categories ORDER BY id');
  return json(rows.map((c) => ({ ...c, description: c.description ?? '' })));
});
