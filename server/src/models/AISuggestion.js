import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
  input: { type: String, required: true, maxlength: 5000 },
  suggestionType: { type: String, enum: ['description','breakdown','productivity'], required: true },
  result: { type: mongoose.Schema.Types.Mixed, required: true },
  provider: { type: String, enum: ['mock','gemini'], required: true }
}, { timestamps: true });
export default mongoose.model('AISuggestion', schema);
