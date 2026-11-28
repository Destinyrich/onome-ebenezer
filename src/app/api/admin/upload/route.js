import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { handle, json, HttpError } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { UPLOAD_ROOT } from '@/lib/uploads';

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
const MAX_BYTES = 5 * 1024 * 1024;

export const POST = handle(async (request) => {
  await requireAdmin(request);
  let form;
  try {
    form = await request.formData();
  } catch {
    throw new HttpError(400, 'Upload a file using multipart form data.');
  }
  const file = form.get('file');
  if (!file || typeof file === 'string') throw new HttpError(400, 'No file was uploaded.');
  const ext = TYPES[file.type];
  if (!ext) throw new HttpError(400, 'Only JPG, PNG, WebP or GIF images are allowed.');
  if (file.size > MAX_BYTES) throw new HttpError(400, 'Images must be 5 MB or smaller.');

  const name = `${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`;
  await mkdir(UPLOAD_ROOT, { recursive: true });
  await writeFile(path.join(UPLOAD_ROOT, name), Buffer.from(await file.arrayBuffer()));
  return json({ url: `/media/${name}` }, 201);
});
