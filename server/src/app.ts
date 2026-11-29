import cookieParser from 'cookie-parser';
import express, { type ErrorRequestHandler } from 'express';
import helmet from 'helmet';
import { ZodError } from 'zod';
import { authRouter } from './auth/auth.routes.js';
import { cardsRouter } from './cards/cards.routes.js';
import { prisma } from './db.js';
import { env } from './env.js';
import { notesRouter } from './notes/notes.routes.js';
import { reviewRouter } from './review/review.routes.js';
import { topicsRouter } from './topics/topics.routes.js';

export function createApp() {
  const app = express();

  // In production requests come through Vercel's proxy, then Render's load balancer.
  // Trusting both hops gives the real client IP, which the login rate limiter needs.
  if (env.NODE_ENV === 'production') app.set('trust proxy', 2);

  app.use(helmet());
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/health/db', async (_req, res) => {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', database: 'connected' });
  });

  app.use('/auth', authRouter);
  app.use('/topics', topicsRouter);
  app.use('/notes', notesRouter);
  app.use('/cards', cardsRouter);
  app.use('/review', reviewRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof ZodError) {
      res.status(400).json({ error: err.issues[0]?.message ?? 'Invalid input' });
      return;
    }
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  };
  app.use(errorHandler);

  return app;
}
