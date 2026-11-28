import { queryOne } from '@/lib/db';
import { handle, json, readJson, HttpError } from '@/lib/http';
import { checkPassword, issueTokens } from '@/lib/auth';
import { serializeUser } from '@/lib/serializers';

export const POST = handle(async (request) => {
  const { email, password } = await readJson(request);
  const user = await queryOne('SELECT * FROM users WHERE email = ?', [String(email || '').trim().toLowerCase()]);
  const ok = user && (await checkPassword(String(password || ''), user.password_hash));
  if (!ok) throw new HttpError(401, { error: 'Invalid credentials' });

  const tokens = await issueTokens(user.id);
  return json({ user: await serializeUser(user), refresh: tokens.refresh, access: tokens.access });
});
