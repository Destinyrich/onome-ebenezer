import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { UPLOAD_ROOT } from '@/lib/uploads';

const TYPES = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif' };

export async function GET(request, { params }) {
  const parts = (await params).path;
  const file = path.resolve(UPLOAD_ROOT, ...parts);
  const type = TYPES[path.extname(file).toLowerCase()];
  if (!type || !file.startsWith(UPLOAD_ROOT + path.sep)) return new Response('Not found', { status: 404 });
  try {
    const data = await readFile(file);
    return new Response(data, {
      headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable' },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
