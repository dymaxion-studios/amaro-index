import { READ_ONLY } from './bootstrap';
import express from 'express';
import cors from 'cors';
import amaroRoutes from './routes/amaro';
import manufacturerRoutes from './routes/manufacturer';
import locationRoutes from './routes/location';
import styleCategoryRoutes from './routes/styleCategory';
import reviewerRoutes from './routes/reviewer';
import recipeRoutes from './routes/recipe';
import bottleSubmissionRoutes from './routes/bottleSubmission';
import noteSubmissionRoutes from './routes/noteSubmission';

const app = express();
app.set('trust proxy', 1); // so rate limits see the visitor's address behind a proxy

// Middleware
app.use(cors());
app.use(express.json({ limit: '20kb' }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Amaro Index API is running', readOnly: READ_ONLY });
});

// Optional catalog-only mode.
if (READ_ONLY) {
  app.use('/api', (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    res.status(403).json({ error: 'This site is read-only.' });
  });
}

// Routes. There are no accounts: the only public write is a recipe submission, which waits for review.
// The catalog itself is edited by scripts, so its write endpoints stay closed.
app.use(['/api/amaros', '/api/manufacturers', '/api/locations', '/api/style-categories', '/api/reviewers'], (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  res.status(403).json({ error: 'The catalog is not editable through the API.' });
});
app.use('/api/amaros', amaroRoutes);
app.use('/api/manufacturers', manufacturerRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/style-categories', styleCategoryRoutes);
app.use('/api/reviewers', reviewerRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/bottle-submissions', bottleSubmissionRoutes);
app.use('/api/note-submissions', noteSubmissionRoutes);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

export default app;
