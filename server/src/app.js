import express from 'express';
import helmet from 'helmet';
import authRoutes from './routes/auth.js';
import aiRoutes from './routes/ai.js';
import taskRoutes from './routes/tasks.js';
import { fileURLToPath } from 'node:url';
import { errorHandler } from './middleware/error.js';

const app = express();
app.set('trust proxy', 1); // needed behind Render's proxy for rate limiting
app.use(helmet());
app.use(express.json({ limit: '20kb' }));

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(express.static(fileURLToPath(new URL('../../client/dist', import.meta.url))));
app.use(errorHandler);

export default app;
