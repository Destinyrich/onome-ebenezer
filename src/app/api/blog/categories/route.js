import { query } from '@/lib/db';
import { handle, json } from '@/lib/http';

export const GET = handle(async () => json(await query('SELECT id, name, slug FROM blog_categories ORDER BY id')));
