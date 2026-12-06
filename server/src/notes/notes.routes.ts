import { Router } from 'express';
import { z } from 'zod';
import { currentUserId, requireAuth } from '../auth/require-auth.js';
import { prisma } from '../db.js';

const noteTitle = z.string().trim().min(1, 'Title is required').max(120, 'Title is too long');
const noteContent = z.string().max(50_000, 'Note is too long');

const createBody = z.object({
  topicId: z.string(),
  title: noteTitle,
  contentMd: noteContent.default(''),
});

const updateBody = z
  .object({ title: noteTitle.optional(), contentMd: noteContent.optional() })
  .refine((body) => body.title !== undefined || body.contentMd !== undefined, 'Nothing to update');

const listSelect = { id: true, title: true, topicId: true, updatedAt: true } as const;

export const notesRouter = Router();

notesRouter.use(requireAuth);

// Without ?topicId this lists every note, for moving between notes across subtopics
notesRouter.get('/', async (req, res) => {
  const topicId = z.string().optional().parse(req.query.topicId);

  const notes = await prisma.note.findMany({
    where: { userId: currentUserId(res), ...(topicId && { topicId }) },
    select: listSelect,
    orderBy: { title: 'asc' },
  });

  res.json({ notes });
});

notesRouter.get('/:id', async (req, res) => {
  const note = await prisma.note.findFirst({
    where: { id: req.params.id, userId: currentUserId(res) },
  });

  if (!note) {
    res.status(404).json({ error: 'Note not found' });
    return;
  }

  res.json({ note });
});

notesRouter.post('/', async (req, res) => {
  const userId = currentUserId(res);
  const { topicId, title, contentMd } = createBody.parse(req.body);

  const topic = await prisma.topic.findFirst({ where: { id: topicId, userId } });
  if (!topic) {
    res.status(404).json({ error: 'Topic not found' });
    return;
  }

  const note = await prisma.note.create({ data: { userId, topicId, title, contentMd } });
  res.status(201).json({ note });
});

notesRouter.patch('/:id', async (req, res) => {
  const data = updateBody.parse(req.body);

  const { count } = await prisma.note.updateMany({
    where: { id: req.params.id, userId: currentUserId(res) },
    data,
  });

  if (count === 0) {
    res.status(404).json({ error: 'Note not found' });
    return;
  }

  res.status(204).end();
});

notesRouter.delete('/:id', async (req, res) => {
  const { count } = await prisma.note.deleteMany({
    where: { id: req.params.id, userId: currentUserId(res) },
  });

  if (count === 0) {
    res.status(404).json({ error: 'Note not found' });
    return;
  }

  res.status(204).end();
});
