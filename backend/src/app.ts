import { READ_ONLY } from './bootstrap';
import express from 'express';
import cors from 'cors';
import amaroRoutes from './routes/amaro';
import manufacturerRoutes from './routes/manufacturer';
import locationRoutes from './routes/location';
import styleCategoryRoutes from './routes/styleCategory';
import reviewerRoutes from './routes/reviewer';
import authRoutes from './routes/auth';
import userTastingRoutes from './routes/userTasting';
import recipeRoutes from './routes/recipe';

const app = express();
app.set('trust proxy', 1); // so rate limits see the visitor's address behind a proxy

// Middleware
app.use(cors());
app.use(express.json({ limit: '20kb' }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Amaro Index API is running', readOnly: READ_ONLY });
});

// The hosted demo serves the catalog only: no accounts, no edits.
if (READ_ONLY) {
  app.use('/api', (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    res.status(403).json({ error: 'This hosted demo is read-only. Run the project locally to sign up or edit data.' });
  });
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/my-tastings', userTastingRoutes);
app.use('/api/amaros', amaroRoutes);
app.use('/api/manufacturers', manufacturerRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/style-categories', styleCategoryRoutes);
app.use('/api/reviewers', reviewerRoutes);
app.use('/api/recipes', recipeRoutes);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

export default app;
