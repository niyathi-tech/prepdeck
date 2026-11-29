import { Router } from 'express';
import { z } from 'zod';
import { currentUserId, requireAuth } from '../auth/require-auth.js';
import { prisma } from '../db.js';

const front = z.string().trim().min(1, 'Add a question').max(500, 'Question is too long');
const back = z.string().trim().min(1, 'Add an answer').max(5000, 'Answer is too long');

const createBody = z.object({
  topicId: z.string(),
  noteId: z.string().nullable().optional(),
  front,
  back,
});

const updateBody = z
  .object({ front: front.optional(), back: back.optional() })
  .refine((body) => body.front !== undefined || body.back !== undefined, 'Nothing to update');

const cardSelect = {
  id: true,
  topicId: true,
  noteId: true,
  front: true,
  back: true,
  dueAt: true,
} as const;

export const cardsRouter = Router();

cardsRouter.use(requireAuth);

cardsRouter.get('/', async (req, res) => {
  const topicId = z.string().parse(req.query.topicId);

  const cards = await prisma.card.findMany({
    where: { topicId, userId: currentUserId(res) },
    select: cardSelect,
    orderBy: { createdAt: 'desc' },
  });

  res.json({ cards });
});

cardsRouter.post('/', async (req, res) => {
  const userId = currentUserId(res);
  const { topicId, noteId, ...content } = createBody.parse(req.body);

  const [topic, note] = await Promise.all([
    prisma.topic.findFirst({ where: { id: topicId, userId }, select: { id: true } }),
    noteId ? prisma.note.findFirst({ where: { id: noteId, userId }, select: { id: true } }) : null,
  ]);

  if (!topic || (noteId && !note)) {
    res.status(404).json({ error: 'Topic or note not found' });
    return;
  }

  const card = await prisma.card.create({
    data: { userId, topicId, noteId: noteId ?? null, ...content },
    select: cardSelect,
  });

  res.status(201).json({ card });
});

cardsRouter.patch('/:id', async (req, res) => {
  const data = updateBody.parse(req.body);

  const { count } = await prisma.card.updateMany({
    where: { id: req.params.id, userId: currentUserId(res) },
    data,
  });

  if (count === 0) {
    res.status(404).json({ error: 'Card not found' });
    return;
  }

  res.status(204).end();
});

cardsRouter.delete('/:id', async (req, res) => {
  const { count } = await prisma.card.deleteMany({
    where: { id: req.params.id, userId: currentUserId(res) },
  });

  if (count === 0) {
    res.status(404).json({ error: 'Card not found' });
    return;
  }

  res.status(204).end();
});
