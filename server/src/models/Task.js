import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  category: { type: String, default: 'General', trim: true },
  priority: { type: Number, enum: [1, 2, 3], default: 2 }, // 1 low, 3 high (sorts correctly)
  status: { type: String, enum: ['todo', 'in-progress', 'done'], default: 'todo' },
  deadline: { type: Date, default: null },
  subtasks: [{ title: String, done: { type: Boolean, default: false } }],
}, { timestamps: true });

export default mongoose.model('Task', taskSchema);
