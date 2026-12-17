import {
  classifyTask,
  mockBreakdown,
  mockDescription,
  mockProductivity
} from '../src/services/ai/mock.provider.js';
import { providerName } from '../src/services/ai/ai.service.js';

test.each([
  ['Prepare React interview', 'Interview preparation'],
  ['Fix a React API bug', 'Software development'],
  ['Study for the history exam', 'Education and study'],
  ['Plan the sprint roadmap', 'Project management'],
  ['Prepare the client meeting agenda', 'Business and meetings'],
  ['Buy groceries and plan meals', 'Personal tasks'],
  ['Schedule a weekly workout', 'Health and fitness'],
  ['Think through a new idea', 'General tasks']
])('classifies "%s" as %s', (title, expected) => {
  expect(classifyTask(title).label).toBe(expected);
});

test('React interview suggestions include relevant, actionable preparation steps', () => {
  const title = 'Prepare React interview';
  const description = mockDescription(title).toLowerCase();
  const breakdown = mockBreakdown(title);
  const combined = `${description} ${breakdown.join(' ')}`.toLowerCase();

  expect(description).toContain(title.toLowerCase());
  expect(breakdown.length).toBeGreaterThanOrEqual(4);
  expect(breakdown.length).toBeLessThanOrEqual(6);
  for (const topic of ['react', 'hooks', 'javascript', 'api integration', 'project', 'mock interview']) {
    expect(combined).toContain(topic);
  }
});

test('productivity advice uses category, task title and current deadline counts', () => {
  const result = mockProductivity(
    { overdue: 2, dueToday: 1 },
    'Prepare React interview'
  );

  expect(result.category).toBe('Interview preparation');
  expect(result.prioritization[0]).toContain('2 overdue');
  expect(result.prioritization[1]).toContain('1 task(s) due today');
  expect(result.prioritization.join(' ')).toContain('interview');
  expect(result.timeManagement.join(' ')).toContain('focused');
  expect(result.completionPlan.join(' ')).toContain('mock interview');
  const advice = [
    ...result.prioritization,
    ...result.timeManagement,
    ...result.completionPlan
  ].join(' ').toLowerCase();
  for (const topic of ['react fundamentals', 'hooks', 'javascript', 'api integration', 'project', 'mock interview']) {
    expect(advice).toContain(topic);
  }
});

test('Gemini is selected only when both the provider and API key are configured', () => {
  const previousProvider = process.env.AI_PROVIDER;
  const previousKey = process.env.GEMINI_API_KEY;
  try {
    process.env.AI_PROVIDER = 'gemini';
    delete process.env.GEMINI_API_KEY;
    expect(providerName()).toBe('mock');
    process.env.GEMINI_API_KEY = 'test-key';
    expect(providerName()).toBe('gemini');
  } finally {
    if (previousProvider === undefined) delete process.env.AI_PROVIDER;
    else process.env.AI_PROVIDER = previousProvider;
    if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousKey;
  }
});
