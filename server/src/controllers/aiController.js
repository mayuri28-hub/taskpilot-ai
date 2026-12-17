import Task from '../models/Task.js';
import AISuggestion from '../models/AISuggestion.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import {
  generateBreakdown,
  generateDescription,
  generateProductivity,
  providerName
} from '../services/ai/ai.service.js';

export const provider = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    message: 'AI provider loaded',
    data: { provider: providerName() }
  });
});

function requiredTitle(value) {
  const title = String(value || '').trim();
  if (!title || title.length > 180) throw new AppError('A valid task title is required', 400);
  return title;
}

export const description = asyncHandler(async (req, res) => {
  const title = requiredTitle(req.body.title);
  const { provider, result } = await generateDescription(title);
  await AISuggestion.create({
    userId: req.user._id,
    input: title,
    suggestionType: 'description',
    result,
    provider
  });
  res.json({ success: true, message: 'Description generated', data: { provider, result } });
});

export const breakdown = asyncHandler(async (req, res) => {
  const title = requiredTitle(req.body.title);
  const { provider, result } = await generateBreakdown(title);
  await AISuggestion.create({
    userId: req.user._id,
    taskId: req.body.taskId || null,
    input: title,
    suggestionType: 'breakdown',
    result,
    provider
  });
  res.json({ success: true, message: 'Subtasks generated', data: { provider, result } });
});

export const productivity = asyncHandler(async (req, res) => {
  const submittedTitle = String(req.body.taskTitle || '').trim();
  if (submittedTitle.length > 180) throw new AppError('A valid task title is required', 400);
  const title = submittedTitle || 'Productivity review';
  const tasks = await Task.find({ userId: req.user._id }).lean();
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const tomorrow = new Date(now.getTime() + 86400000);
  const stats = {
    overdue: tasks.filter(task => (
      task.status !== 'completed' && task.dueDate && new Date(task.dueDate) < now
    )).length,
    dueToday: tasks.filter(task => (
      task.status !== 'completed'
      && task.dueDate
      && new Date(task.dueDate) >= now
      && new Date(task.dueDate) < tomorrow
    )).length
  };
  const { provider, result } = await generateProductivity(title, stats);
  await AISuggestion.create({
    userId: req.user._id,
    input: title,
    suggestionType: 'productivity',
    result,
    provider
  });
  res.json({ success: true, message: 'Productivity suggestions generated', data: { provider, result } });
});

export const history = asyncHandler(async (req, res) => {
  const items = await AISuggestion.find({ userId: req.user._id }).sort('-createdAt').limit(50);
  res.json({
    success: true,
    message: 'Suggestion history loaded',
    data: items,
    provider: providerName()
  });
});
