import { execute, queryOne } from '@/lib/db';
import { handle, json, readJson, HttpError } from '@/lib/http';
import { requireUser } from '@/lib/auth';
import { serializeUser } from '@/lib/serializers';

const EDITABLE = { first_name: 150, last_name: 150, phone: 20, address: 65535, city: 100, country: 100 };

export const GET = handle(async (request) => {
  const user = await requireUser(request);
  return json(await serializeUser(user));
});

export const PATCH = handle(async (request) => {
  const user = await requireUser(request);
  const body = await readJson(request);

  const sets = [];
  const args = [];
  const errors = {};
  for (const [field, max] of Object.entries(EDITABLE)) {
    if (body[field] === undefined) continue;
    const value = String(body[field] ?? '').trim();
    if (value.length > max) {
      errors[field] = [`Ensure this field has no more than ${max} characters.`];
      continue;
    }
    sets.push(`${field} = ?`);
    args.push(value);
  }
  if (Object.keys(errors).length) throw new HttpError(400, errors);
  if (sets.length) await execute(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`, [...args, user.id]);

  const u = await queryOne('SELECT * FROM users WHERE id = ?', [user.id]);
  return json({
    first_name: u.first_name,
    last_name: u.last_name,
    phone: u.phone,
    address: u.address ?? '',
    city: u.city,
    country: u.country,
    avatar: u.avatar || null,
  });
});
