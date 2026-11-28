import path from 'node:path';

// Uploaded images live outside /public so they are served at runtime (see app/media/[...path]).
// Set UPLOAD_DIR to a persistent folder/volume in production.
export const UPLOAD_ROOT = path.resolve(/* turbopackIgnore: true */ process.env.UPLOAD_DIR || './uploads');
