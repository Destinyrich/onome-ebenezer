import { execute } from '@/lib/db';
import { handle, json, readJson, HttpError } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';

// Mark a rented book as returned (or not).
export const PATCH = handle(async (request, { params }) => {
  await requireAdmin(request);
  const id = Number((await params).id);
  const { is_returned } = await readJson(request);
  if (typeof is_returned !== 'boolean') throw new HttpError(400, 'is_returned must be true or false.');
  const res = await execute("UPDATE order_items SET is_returned = ? WHERE id = ? AND item_type = 'rent'", [is_returned ? 1 : 0, id]);
  if (res.affectedRows === 0) throw new HttpError(404, 'Not found.');
  return json({ id, is_returned });
});
