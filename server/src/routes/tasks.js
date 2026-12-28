import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import Task from '../models/Task.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const status = z.enum(['todo', 'in-progress', 'done']);
const priority = z.coerce.number().int().min(1).max(3);
const taskInput = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().max(2000).optional(),
  category: z.string().trim().min(1).max(40).optional(),
  priority: priority.optional(),
  status: status.optional(),
  deadline: z.coerce.date().nullable().optional(),
  subtasks: z.array(z.object({ title: z.string().min(1).max(200), done: z.boolean().optional() })).max(20).optional(),
});
const listQuery = z.object({
  search: z.string().max(100).optional(),
  status: status.optional(),
  priority: priority.optional(),
  category: z.string().max(40).optional(),
  sort: z.enum(['createdAt', 'deadline', 'priority', 'title']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const notFound = (res) => res.status(404).json({ message: 'Task not found' });

router.get('/', async (req, res) => {
  const { search, sort, order, ...filters } = listQuery.parse(req.query);
  const query = { ...filters, user: req.userId };
  if (search) query.title = new RegExp(escapeRegex(search), 'i');
  res.json(await Task.find(query).sort({ [sort]: order === 'asc' ? 1 : -1 }));
});

router.get('/stats', async (req, res) => {
  const user = new mongoose.Types.ObjectId(req.userId);
  const groups = await Task.aggregate([{ $match: { user } }, { $group: { _id: '$status', count: { $sum: 1 } } }]);
  const counts = { todo: 0, 'in-progress': 0, done: 0 };
  groups.forEach((g) => { counts[g._id] = g.count; });
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const overdue = await Task.countDocuments({ user, status: { $ne: 'done' }, deadline: { $lt: new Date() } });
  res.json({ ...counts, total, overdue, progress: total ? Math.round((counts.done / total) * 100) : 0 });
});

router.post('/', async (req, res) => {
  const task = await Task.create({ ...taskInput.parse(req.body), user: req.userId });
  res.status(201).json(task);
});

router.patch('/:id', async (req, res) => {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    taskInput.partial().parse(req.body),
    { new: true, runValidators: true },
  );
  task ? res.json(task) : notFound(res);
});

router.delete('/:id', async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
  task ? res.status(204).end() : notFound(res);
});

export default router;
