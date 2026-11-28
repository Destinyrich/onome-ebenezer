import { execute, queryOne } from '@/lib/db';
import { handle, json, readJson, HttpError } from '@/lib/http';
import { hashPassword, issueTokens } from '@/lib/auth';
import { serializeUser } from '@/lib/serializers';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REQUIRED = 'This field is required.';

export const POST = handle(async (request) => {
  const b = await readJson(request);
  const username = String(b.username || '').trim();
  const email = String(b.email || '').trim().toLowerCase();
  const first_name = String(b.first_name || '').trim();
  const last_name = String(b.last_name || '').trim();
  const password = String(b.password || '');
  const password2 = String(b.password2 || '');

  const errors = {};
  if (!username) errors.username = [REQUIRED];
  else if (username.length > 150) errors.username = ['Ensure this field has no more than 150 characters.'];
  if (!email) errors.email = [REQUIRED];
  else if (!EMAIL_RE.test(email) || email.length > 254) errors.email = ['Enter a valid email address.'];
  if (first_name.length > 150) errors.first_name = ['Ensure this field has no more than 150 characters.'];
  if (last_name.length > 150) errors.last_name = ['Ensure this field has no more than 150 characters.'];
  if (!password) errors.password = [REQUIRED];
  else if (password.length < 8) errors.password = ['Ensure this field has at least 8 characters.'];
  else if (password !== password2) errors.password = ['Passwords do not match.'];

  if (!errors.username && (await queryOne('SELECT id FROM users WHERE username = ?', [username]))) {
    errors.username = ['A user with that username already exists.'];
  }
  if (!errors.email && (await queryOne('SELECT id FROM users WHERE email = ?', [email]))) {
    errors.email = ['A user with that email already exists.'];
  }
  if (Object.keys(errors).length) throw new HttpError(400, errors);

  let result;
  try {
    result = await execute(
      'INSERT INTO users (username, email, password_hash, first_name, last_name) VALUES (?, ?, ?, ?, ?)',
      [username, email, await hashPassword(password), first_name, last_name]
    );
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') throw new HttpError(400, { email: ['A user with that email or username already exists.'] });
    throw e;
  }

  const user = await queryOne('SELECT * FROM users WHERE id = ?', [result.insertId]);
  const tokens = await issueTokens(user.id);
  return json({ user: await serializeUser(user), refresh: tokens.refresh, access: tokens.access }, 201);
});
