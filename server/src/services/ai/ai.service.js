import * as mock from './mock.provider.js';
import { geminiGenerate } from './gemini.provider.js';

export function providerName() {
  return process.env.AI_PROVIDER === 'gemini' && process.env.GEMINI_API_KEY ? 'gemini' : 'mock';
}

function parseGeminiJson(text) {
  const json = String(text).replace(/```(?:json)?/gi, '').trim();
  try {
    return JSON.parse(json);
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }
}

function validStringList(value, minimum, maximum) {
  return Array.isArray(value)
    && value.length >= minimum
    && value.length <= maximum
    && value.every(item => typeof item === 'string' && item.trim());
}

function validProductivity(value) {
  return value
    && validStringList(value.prioritization, 1, 5)
    && validStringList(value.timeManagement, 1, 5)
    && validStringList(value.completionPlan, 1, 5);
}

export async function generateDescription(title) {
  if (providerName() === 'gemini') {
    const text = await geminiGenerate(`Write a practical professional task description (2-3 sentences) for: ${title}`);
    const result = String(text).trim().slice(0, 5000);
    if (result) return { provider: 'gemini', result };
  }
  return { provider: 'mock', result: mock.mockDescription(title) };
}

export async function generateBreakdown(title) {
  if (providerName() === 'gemini') {
    const text = await geminiGenerate(`Return only a JSON array of 4 to 6 concise, actionable subtasks for "${title}". Each item must be a string and specific to the task. No markdown.`);
    const result = parseGeminiJson(text);
    if (validStringList(result, 4, 6)) {
      return { provider: 'gemini', result: result.map(item => item.trim()) };
    }
  }
  return { provider: 'mock', result: mock.mockBreakdown(title) };
}

export async function generateProductivity(title, stats) {
  if (providerName() === 'gemini') {
    const context = JSON.stringify({
      taskTitle: title,
      overdueTasks: Number(stats.overdue) || 0,
      tasksDueToday: Number(stats.dueToday) || 0
    });
    const text = await geminiGenerate(
      `Create concise, actionable productivity advice for this task and task context: ${context}. Return only a JSON object with three string-array fields: "prioritization", "timeManagement", and "completionPlan". Give 1 to 5 items per field. Do not invent task details. No markdown.`
    );
    const result = parseGeminiJson(text);
    if (validProductivity(result)) {
      return { provider: 'gemini', result };
    }
  }
  return { provider: 'mock', result: mock.mockProductivity(stats, title) };
}
