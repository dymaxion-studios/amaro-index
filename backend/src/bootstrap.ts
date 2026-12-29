import 'dotenv/config';
import fs from 'fs';
import path from 'path';

// On Vercel the deployment filesystem is read-only, and SQLite needs a writable
// location for its lock and journal files. Copy the bundled catalog to /tmp on
// cold start and point Prisma at the copy. Nothing written there persists, so
// the hosted API also runs in read-only mode (see app.ts).
if (process.env.VERCEL) {
  const bundled = path.join(process.cwd(), 'backend', 'prisma', 'dev.db');
  const target = '/tmp/amaro-index.db';
  if (!fs.existsSync(target)) {
    fs.copyFileSync(bundled, target);
  }
  process.env.DATABASE_URL = `file:${target}`;
}

export const READ_ONLY = process.env.READ_ONLY
  ? process.env.READ_ONLY === 'true'
  : Boolean(process.env.VERCEL);

// Reviewing submissions needs this key; with none set, the review endpoints are off.
export const ADMIN_KEY = process.env.ADMIN_KEY || '';
