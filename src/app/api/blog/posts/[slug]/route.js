import { execute, query, queryOne } from '@/lib/db';
import { handle, json, HttpError } from '@/lib/http';
import { POST_LIST_COLUMNS, POST_LIST_FROM, serializeComment, serializePostList } from '@/lib/serializers';

export const GET = handle(async (request, { params }) => {
  const { slug } = await params;

  const bumped = await execute('UPDATE posts SET views = views + 1 WHERE slug = ? AND is_published = 1', [slug]);
  if (bumped.affectedRows === 0) throw new HttpError(404, 'Not found.');

  const post = await queryOne(
    `SELECT ${POST_LIST_COLUMNS}, p.content ${POST_LIST_FROM} WHERE p.slug = ?`,
    [slug]
  );
  const comments = await query(
    `SELECT cm.id, cm.content, cm.created_at, u.first_name, u.last_name, u.email
     FROM comments cm JOIN users u ON u.id = cm.user_id WHERE cm.post_id = ? ORDER BY cm.id`,
    [post.id]
  );
  return json({ ...serializePostList(post), content: post.content, comments: comments.map(serializeComment) });
});
