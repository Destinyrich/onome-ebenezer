import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { queryOne } from './db';
import { HttpError } from './http';

const ACCESS_TTL = '1d';
const REFRESH_TTL = '30d';

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 16) {
    throw new Error('JWT_SECRET is not set (use a long random string). See .env.example.');
  }
  return new TextEncoder().encode(s);
}

export const hashPassword = (pw) => bcrypt.hash(pw, 10);
export const checkPassword = (pw, hash) => bcrypt.compare(pw, hash);

async function signToken(userId, type) {
  return new SignJWT({ type })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime(type === 'access' ? ACCESS_TTL : REFRESH_TTL)
    .sign(secret());
}

export async function issueTokens(userId) {
  const [access, refresh] = await Promise.all([signToken(userId, 'access'), signToken(userId, 'refresh')]);
  return { access, refresh };
}

/** Returns the user id inside a valid token of the given type, or null. */
export async function verifyToken(token, type) {
  try {
    const { payload } = await jwtVerify(token, secret());
    if (payload.type !== type) return null;
    const id = Number(payload.sub);
    return Number.isInteger(id) ? id : null;
  } catch {
    return null;
  }
}

/** The logged-in user row (or null) based on the Authorization: Bearer header. */
export async function getUser(request) {
  const header = request.headers.get('authorization') || '';
  const [scheme, token] = header.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) return null;
  const id = await verifyToken(token, 'access');
  if (!id) return null;
  return queryOne('SELECT * FROM users WHERE id = ?', [id]);
}

export async function requireUser(request) {
  const header = request.headers.get('authorization');
  const user = await getUser(request);
  if (!user) {
    throw new HttpError(401, header ? 'Given token not valid for any token type.' : 'Authentication credentials were not provided.');
  }
  return user;
}

/** Like requireUser, but only for accounts with is_admin = 1. */
export async function requireAdmin(request) {
  const user = await requireUser(request);
  if (!user.is_admin) throw new HttpError(403, 'You do not have permission to perform this action.');
  return user;
}
