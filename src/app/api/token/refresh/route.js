import { queryOne } from '@/lib/db';
import { handle, json, readJson, HttpError } from '@/lib/http';
import { issueTokens, verifyToken } from '@/lib/auth';

export const POST = handle(async (request) => {
  const { refresh } = await readJson(request);
  const id = refresh ? await verifyToken(String(refresh), 'refresh') : null;
  const user = id ? await queryOne('SELECT id FROM users WHERE id = ?', [id]) : null;
  if (!user) throw new HttpError(401, { detail: 'Token is invalid or expired', code: 'token_not_valid' });

  const tokens = await issueTokens(user.id);
  return json({ access: tokens.access, refresh: tokens.refresh });
});
