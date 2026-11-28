import { execute, queryOne } from '@/lib/db';
import { handle, json, readJson, HttpError } from '@/lib/http';
import { requireUser } from '@/lib/auth';
import { serializeComment } from '@/lib/serializers';

export const POST = handle(async (request, { params }) => {
  const user = await requireUser(request);
  const { slug } = await params;
  const { content } = await readJson(request);

  const text = String(content || '').trim();
  if (!text) throw new HttpError(400, { content: ['This field may not be blank.'] });

  const post = await queryOne('SELECT id FROM posts WHERE slug = ? AND is_published = 1', [slug]);
  if (!post) throw new HttpError(404, 'Not found.');

  const result = await execute('INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)', [post.id, user.id, text]);
  const row = await queryOne('SELECT * FROM comments WHERE id = ?', [result.insertId]);
  return json(serializeComment({ ...row, first_name: user.first_name, last_name: user.last_name, email: user.email }), 201);
});
