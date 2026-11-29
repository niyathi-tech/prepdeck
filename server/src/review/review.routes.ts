import { Router } from 'express';
import { z } from 'zod';
import { currentUserId, requireAuth } from '../auth/require-auth.js';
import { prisma } from '../db.js';
import { previewIntervals, schedule } from '../lib/sm2.js';

const QUEUE_SIZE = 50;

const rateBody = z.object({ rating: z.enum(['again', 'hard', 'good', 'easy']) });

export const reviewRouter = Router();

reviewRouter.use(requireAuth);

reviewRouter.get('/queue', async (_req, res) => {
  const userId = currentUserId(res);
  const due = { userId, dueAt: { lte: new Date() } };

  const [cards, dueCount] = await Promise.all([
    prisma.card.findMany({
      where: due,
      orderBy: { dueAt: 'asc' },
      take: QUEUE_SIZE,
      select: {
        id: true,
        front: true,
        back: true,
        ease: true,
        intervalDays: true,
        repetitions: true,
        topic: { select: { name: true } },
      },
    }),
    prisma.card.count({ where: due }),
  ]);

  res.json({
    dueCount,
    cards: cards.map((card) => ({
      id: card.id,
      front: card.front,
      back: card.back,
      topicName: card.topic.name,
      nextIntervals: previewIntervals(card),
    })),
  });
});

reviewRouter.post('/:cardId', async (req, res) => {
  const userId = currentUserId(res);
  const { rating } = rateBody.parse(req.body);

  const card = await prisma.card.findFirst({ where: { id: req.params.cardId, userId } });
  if (!card) {
    res.status(404).json({ error: 'Card not found' });
    return;
  }

  const next = schedule(card, rating);

  await prisma.$transaction([
    prisma.card.update({ where: { id: card.id }, data: next }),
    prisma.review.create({
      data: {
        cardId: card.id,
        userId,
        rating,
        intervalBefore: card.intervalDays,
        intervalAfter: next.intervalDays,
      },
    }),
  ]);

  res.json({ dueAt: next.dueAt });
});
