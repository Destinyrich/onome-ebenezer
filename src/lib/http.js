import { NextResponse } from 'next/server';

export class HttpError extends Error {
  constructor(status, body) {
    super(typeof body === 'string' ? body : JSON.stringify(body));
    this.status = status;
    this.body = typeof body === 'string' ? { detail: body } : body;
  }
}

export const json = (data, status = 200) => NextResponse.json(data, { status });

/** Wrap a route handler: converts HttpError into JSON responses and hides unexpected errors. */
export function handle(fn) {
  return async (request, ctx) => {
    try {
      return await fn(request, ctx);
    } catch (e) {
      if (e instanceof HttpError) return NextResponse.json(e.body, { status: e.status });
      console.error(e);
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
  };
}

export async function readJson(request) {
  try {
    const body = await request.json();
    return body && typeof body === 'object' ? body : {};
  } catch {
    throw new HttpError(400, 'Invalid JSON body.');
  }
}

/** Page-number pagination compatible with the old DRF responses ({count,next,previous,results}). */
export function getPaging(request, defaultSize = 12) {
  const sp = request.nextUrl.searchParams;
  const page = Math.max(1, parseInt(sp.get('page') || '1', 10) || 1);
  const size = Math.min(100, Math.max(1, parseInt(sp.get('page_size') || String(defaultSize), 10) || defaultSize));
  return { page, size, offset: (page - 1) * size };
}

export function pageResponse(request, count, results, { page, size }) {
  const url = (p) => {
    const u = new URL(request.nextUrl);
    u.searchParams.set('page', String(p));
    return u.toString();
  };
  const lastPage = Math.max(1, Math.ceil(count / size));
  return {
    count,
    next: page < lastPage ? url(page + 1) : null,
    previous: page > 1 ? url(page - 1) : null,
    results,
  };
}

/** Escape LIKE wildcards in user-provided search text. */
export const likeTerm = (s) => `%${String(s).replace(/[\\%_]/g, '\\$&')}%`;
