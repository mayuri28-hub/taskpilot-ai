export function mockDescription(title) {
  const clean=String(title).trim();
  return `Plan and complete "${clean}" by defining the expected result, breaking it into a small checklist, completing the highest-impact steps first, and reviewing the final outcome before marking it done.`;
}
export function mockBreakdown(title) {
  const t=String(title).trim();
  const base=[
    `Clarify the exact outcome for "${t}"`,
    'List the required resources and dependencies',
    'Complete the highest-impact preparation step',
    'Perform the main work in focused time blocks',
    'Review and verify the final result'
  ];
  return base;
}
export function mockProductivity(stats, taskName) {
  return {
    priorities: stats.overdue ? [`Resolve ${stats.overdue} overdue task(s) before starting new work`] : ['Start with your highest-priority active task'],
    deadlines: stats.dueToday ? [`You have ${stats.dueToday} task(s) due today`] : ['No tasks are due today; use the next three days to schedule upcoming work'],
    overdue: stats.overdue ? 'Re-estimate overdue items and move clear next steps into today.' : 'No overdue tasks are currently detected.',
    improvements: ['Use 25-minute focus blocks','Keep completed subtasks small and measurable', taskName ? `Next, advance "${taskName}"` : 'Review progress at the end of the day']
  };
}
