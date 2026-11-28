import { handle, json } from '@/lib/http';

// Tokens are stateless JWTs, so logging out just means the client discards them.
export const POST = handle(async () => json({ message: 'Logged out successfully' }));
