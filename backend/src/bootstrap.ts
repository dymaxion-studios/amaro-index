import 'dotenv/config';

// Set READ_ONLY=true to serve the catalog without accepting any writes.
export const READ_ONLY = process.env.READ_ONLY === 'true';

// Reviewing submissions needs this key; with none set, the review endpoints are off.
export const ADMIN_KEY = process.env.ADMIN_KEY || '';
