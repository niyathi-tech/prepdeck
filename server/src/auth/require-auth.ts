import type { RequestHandler, Response } from 'express';
import { readSession, SESSION_COOKIE } from './session.js';

export const requireAuth: RequestHandler = (req, res, next) => {
  const userId = readSession(req.cookies?.[SESSION_COOKIE]);

  if (!userId) {
    res.status(401).json({ error: 'Not logged in' });
    return;
  }

  res.locals.userId = userId;
  next();
};

export function currentUserId(res: Response): string {
  return res.locals.userId as string;
}
