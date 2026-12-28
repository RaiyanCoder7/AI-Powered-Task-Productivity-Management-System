import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { breakIntoSteps } from '../services/ai.js';

const router = Router();
const input = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().max(2000).default(''),
});

router.post('/steps', requireAuth, rateLimit({ windowMs: 60 * 1000, limit: 10, message: { message: 'Too many AI requests. Wait a minute.' } }), async (req, res) => {
  const { title, description } = input.parse(req.body);
  res.json(await breakIntoSteps(title, description));
});

export default router;
