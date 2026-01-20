import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import amaroRoutes from './routes/amaro';
import manufacturerRoutes from './routes/manufacturer';
import locationRoutes from './routes/location';
import styleCategoryRoutes from './routes/styleCategory';
import reviewerRoutes from './routes/reviewer';
import authRoutes from './routes/auth';
import userTastingRoutes from './routes/userTasting';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Amaro Index API is running' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/my-tastings', userTastingRoutes);
app.use('/api/amaros', amaroRoutes);
app.use('/api/manufacturers', manufacturerRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/style-categories', styleCategoryRoutes);
app.use('/api/reviewers', reviewerRoutes);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
});
