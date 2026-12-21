import { pathToFileURL } from 'node:url';
import express from 'express';
import dotenv from 'dotenv';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { connectDB } from './config/db.js';
import Technology from './models/Technology.js';
import { runSeed } from './seed/seedRunner.js';
import { getOverview } from './controllers/overviewController.js';
import {
  technologyController,
  indiaProgressController,
  futureController,
  researchController,
} from './controllers/resourceControllers.js';
import { buildResourceRouter } from './routes/resourceRouterFactory.js';
import authRoutes from './routes/authRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// Security & request parsing middleware
app.use(helmet());
app.use(
  cors({
    origin: [CLIENT_ORIGIN, 'http://127.0.0.1:5173', 'http://localhost:4173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again shortly.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts, try again later.' },
});

app.use('/api', apiLimiter);

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    service: 'Next-Generation Railway Systems API',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/overview', getOverview);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/technologies', buildResourceRouter(technologyController));
app.use('/api/india-progress', buildResourceRouter(indiaProgressController));
app.use('/api/future-innovations', buildResourceRouter(futureController));
app.use('/api/research', buildResourceRouter(researchController));
app.use('/api/analytics', analyticsRoutes);
app.use('/api/feedback', feedbackRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/railway_tech_platform';
  try {
    await connectDB(uri);
    console.log('Connected to MongoDB');

    const count = await Technology.countDocuments();
    if (count === 0) {
      console.log('Empty database detected — seeding PPT presentation data...');
      await runSeed({ closeAfter: false });
      console.log('Initial PPT seed completed.');
    }

    app.listen(PORT, () => {
      console.log(`Railway Tech API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start backend server:', err.message);
    process.exit(1);
  }
}

export default app;
if (!process.env.VERCEL && process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) startServer();

