import { Router } from 'express';
import { z } from 'zod';
import { currentUserId, requireAuth } from '../auth/require-auth.js';
import { prisma } from '../db.js';
import { wouldCreateCycle } from './topic-tree.js';

const topicName = z
  .string()
  .trim()
  .min(1, 'Topic name is required')
  .max(80, 'Topic name is too long');

const createBody = z.object({
  name: topicName,
  parentId: z.string().nullable().optional(),
});

const updateBody = z
  .object({
    name: topicName.optional(),
    parentId: z.string().nullable().optional(),
  })
  .refine((body) => body.name !== undefined || body.parentId !== undefined, 'Nothing to update');

const topicSelect = {
  id: true,
  name: true,
  parentId: true,
  _count: { select: { notes: true, cards: true } },
} as const;

function findOwnTopic(userId: string, id: string) {
  return prisma.topic.findFirst({ where: { id, userId }, select: { id: true } });
}

export const topicsRouter = Router();

topicsRouter.use(requireAuth);

topicsRouter.get('/', async (_req, res) => {
  const topics = await prisma.topic.findMany({
    where: { userId: currentUserId(res) },
    select: topicSelect,
    orderBy: { name: 'asc' },
  });

  res.json({ topics });
});

topicsRouter.post('/', async (req, res) => {
  const userId = currentUserId(res);
  const { name, parentId } = createBody.parse(req.body);

  if (parentId && !(await findOwnTopic(userId, parentId))) {
    res.status(404).json({ error: 'Parent topic not found' });
    return;
  }

  const topic = await prisma.topic.create({
    data: { userId, name, parentId: parentId ?? null },
    select: topicSelect,
  });

  res.status(201).json({ topic });
});

topicsRouter.patch('/:id', async (req, res) => {
  const userId = currentUserId(res);
  const { id } = req.params;
  const { name, parentId } = updateBody.parse(req.body);

  if (!(await findOwnTopic(userId, id))) {
    res.status(404).json({ error: 'Topic not found' });
    return;
  }

  if (parentId) {
    const allTopics = await prisma.topic.findMany({
      where: { userId },
      select: { id: true, parentId: true },
    });

    if (!allTopics.some((topic) => topic.id === parentId)) {
      res.status(404).json({ error: 'Parent topic not found' });
      return;
    }

    if (wouldCreateCycle(allTopics, id, parentId)) {
      res.status(400).json({ error: "A topic can't go inside itself" });
      return;
    }
  }

  const topic = await prisma.topic.update({
    where: { id },
    data: { name, parentId },
    select: topicSelect,
  });

  res.json({ topic });
});

topicsRouter.delete('/:id', async (req, res) => {
  // Subtopics, notes and cards go too (onDelete: Cascade in the schema)
  const { count } = await prisma.topic.deleteMany({
    where: { id: req.params.id, userId: currentUserId(res) },
  });

  if (count === 0) {
    res.status(404).json({ error: 'Topic not found' });
    return;
  }

  res.status(204).end();
});
