// Vercel serverless entry point: every /api/* request is rewritten here
// (see vercel.json) and handled by the Express app.
import app from '../backend/src/app';

export default app;
