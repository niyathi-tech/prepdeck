import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from '../db.js';
import { currentUserId, requireAuth } from './require-auth.js';
import { endSession, startSession } from './session.js';

const registerBody = z.object({
  name: z.string().trim().min(1, 'Enter your name').max(60, 'Name is too long'),
  email: z.email('Enter a valid email'),
  // bcrypt ignores everything after 72 bytes
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be 72 characters or less'),
});

const loginBody = z.object({
  email: z.email('Enter a valid email'),
  password: z.string().min(1, 'Enter your password'),
});

const publicUser = { id: true, name: true, email: true, isDemo: true } as const;

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many attempts. Try again in a few minutes.' },
});

export const authRouter = Router();

authRouter.post('/register', authLimiter, async (req, res) => {
  const { name, email, password } = registerBody.parse(req.body);
  const normalizedEmail = email.toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists' });
    return;
  }

  const user = await prisma.user.create({
    data: { name, email: normalizedEmail, passwordHash: await bcrypt.hash(password, 12) },
    select: publicUser,
  });

  startSession(res, user.id);
  res.status(201).json({ user });
});

authRouter.post('/login', authLimiter, async (req, res) => {
  const { email, password } = loginBody.parse(req.body);

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });

  // One message for both cases, so nobody can check which emails have accounts
  if (!user || user.isDemo || !(await bcrypt.compare(password, user.passwordHash))) {
    res.status(401).json({ error: 'Wrong email or password' });
    return;
  }

  startSession(res, user.id);
  res.json({ user: { id: user.id, name: user.name, email: user.email, isDemo: user.isDemo } });
});

authRouter.post('/demo', authLimiter, async (_req, res) => {
  const demoUser = await prisma.user.findFirst({ where: { isDemo: true }, select: publicUser });

  if (!demoUser) {
    res.status(503).json({ error: 'The demo account is not set up yet' });
    return;
  }

  startSession(res, demoUser.id);
  res.json({ user: demoUser });
});

authRouter.post('/logout', (_req, res) => {
  endSession(res);
  res.status(204).end();
});

authRouter.get('/me', requireAuth, async (_req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: currentUserId(res) },
    select: publicUser,
  });

  if (!user) {
    endSession(res);
    res.status(401).json({ error: 'Not logged in' });
    return;
  }

  res.json({ user });
});
