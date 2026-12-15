import mongoose from 'mongoose';
const subtask = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  completed: { type: Boolean, default: false }
});
const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, trim: true, maxlength: 5000, default: '' },
  priority: { type: String, enum: ['low','medium','high','urgent'], default: 'medium' },
  status: { type: String, enum: ['todo','in-progress','completed'], default: 'todo' },
  category: { type: String, enum: ['work','personal','study','health','other'], default: 'other' },
  dueDate: { type: Date, default: null },
  subtasks: { type: [subtask], default: [] },
  completedAt: { type: Date, default: null }
}, { timestamps: true });
schema.index({ userId: 1, title: 'text', description: 'text' });
schema.index({ userId: 1, status: 1, dueDate: 1 });
export default mongoose.model('Task', schema);
