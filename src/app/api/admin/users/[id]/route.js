import { execute } from '@/lib/db';
import { handle, json, readJson, HttpError } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { deleteHandler } from '@/lib/adminCrud';

export const PATCH = handle(async (request, { params }) => {
  const admin = await requireAdmin(request);
  const id = Number((await params).id);
  const { is_admin } = await readJson(request);
  if (typeof is_admin !== 'boolean') throw new HttpError(400, 'is_admin must be true or false.');
  if (id === admin.id) throw new HttpError(400, 'You can’t change your own admin access.');
  const res = await execute('UPDATE users SET is_admin = ? WHERE id = ?', [is_admin ? 1 : 0, id]);
  if (res.affectedRows === 0) throw new HttpError(404, 'Not found.');
  return json({ id, is_admin });
});

export const DELETE = deleteHandler('users', {
  guard: async (id, admin) => {
    if (id === admin.id) throw new HttpError(400, 'You can’t delete your own account.');
  },
});
