const taskContexts = [
  {
    name: 'interview',
    label: 'Interview preparation',
    keywords: ['interview', 'job search', 'job hunt', 'recruiter', 'behavioral', 'system design', 'resume'],
    description: title => matchesKeyword(title, 'react')
      ? `Prepare for "${title}" by reviewing React fundamentals and hooks, refreshing JavaScript concepts, and practicing API integration questions. Build a concise project walkthrough, then run a timed mock interview and note the topics to revisit.`
      : `Prepare for "${title}" by reviewing the role's core topics, practicing relevant technical and behavioral questions, and connecting your answers to clear examples from your experience. Finish with a timed mock interview and a short list of topics to revisit.`,
    breakdown: title => matchesKeyword(title, 'react') ? [
      `Review the role requirements for "${title}" and list the topics most likely to be assessed`,
      'Refresh React fundamentals, including components, props, state, rendering, and composition',
      'Practice React hooks, effect dependencies, and when to extract a custom hook',
      'Review JavaScript fundamentals and explain how you handle API integration and request states',
      'Prepare a project walkthrough that highlights a React feature you built and the trade-offs you made',
      'Run a timed mock interview, note gaps, and schedule a focused review'
    ] : [
      `Review the role requirements for "${title}" and list the topics most likely to be assessed`,
      'Refresh the relevant fundamentals and write down any concepts that need another pass',
      'Practice technical questions and explain your reasoning out loud',
      'Prepare concise project examples that show your decisions, impact, and lessons learned',
      'Rehearse behavioral answers using specific situations and outcomes',
      'Run a timed mock interview, note gaps, and schedule a focused review'
    ],
    productivity: title => matchesKeyword(title, 'react') ? ({
      prioritization: [`For "${title}", start with React fundamentals and identify gaps in components, state, rendering, or performance`, 'Keep one clear project example ready to support your technical answers'],
      timeManagement: ['Use one focused 25-minute block for React hooks and a second for JavaScript and API integration', 'Reserve the final 15 minutes for spoken practice rather than more note-taking'],
      completionPlan: ['Walk through a React project and explain the decisions you made', 'Finish with a timed mock interview and note the topics to revisit']
    }) : ({
      prioritization: [`Start with the two interview topics that feel least familiar for "${title}"`, 'Keep project stories and behavioral examples ready as supporting material'],
      timeManagement: ['Use two focused 25-minute review blocks, with a short break between them', 'Reserve the final 15 minutes for spoken practice rather than more note-taking'],
      completionPlan: ['Complete one timed mock interview', 'Write down three strengths and the next two topics to review']
    })
  },
  {
    name: 'software',
    label: 'Software development',
    keywords: ['react', 'javascript', 'typescript', 'software', 'code', 'coding', 'programming', 'api', 'frontend', 'backend', 'bug', 'feature', 'deploy', 'database', 'test suite', 'website', 'application'],
    description: title => `For "${title}", define the expected behavior and acceptance criteria, inspect the existing implementation, and make the smallest testable change. Run the relevant tests and checks, then review the diff for regressions before calling it done.`,
    breakdown: title => [
      `Write acceptance criteria for "${title}" and identify the affected behavior`,
      'Inspect the existing code path and choose focused tests for the expected result',
      'Implement the smallest change that satisfies the acceptance criteria',
      'Run the targeted tests, lint, or build checks and resolve failures',
      'Review the diff for edge cases, unintended changes, and missing documentation'
    ],
    productivity: title => ({
      prioritization: [`Define one testable outcome for "${title}" before opening unrelated work`, 'Run the narrowest relevant test first so feedback arrives quickly'],
      timeManagement: ['Protect a 30-minute implementation block with notifications muted', 'Separate coding from review: take a short break before checking the diff'],
      completionPlan: ['Confirm the acceptance criteria with a test or reproducible check', 'Record any follow-up issue instead of expanding the current task']
    })
  },
  {
    name: 'education',
    label: 'Education and study',
    keywords: ['study', 'learn', 'course', 'exam', 'homework', 'assignment', 'lecture', 'revision', 'quiz', 'lesson', 'flashcards', 'class notes'],
    description: title => `For "${title}", set a specific learning goal, gather the relevant course notes, and study the core ideas using active recall rather than rereading alone. Finish with practice questions, check your answers, and note the concepts that need another review.`,
    breakdown: title => [
      `Define the learning outcome for "${title}" and list the topics to cover`,
      'Gather the course notes, readings, and practice materials you will use',
      'Study one topic at a time and summarize it from memory',
      'Complete practice questions without looking at the answer key',
      'Check mistakes, correct your notes, and schedule a short follow-up review'
    ],
    productivity: title => ({
      prioritization: [`Start "${title}" with the topic that is least clear or most likely to be assessed`, 'Use practice questions to decide what deserves more study time'],
      timeManagement: ['Study in 25-minute blocks with a brief recall break between topics', 'End each block by writing one question to answer in the next session'],
      completionPlan: ['Complete a small set of practice questions', 'Review missed answers and write a concise summary from memory']
    })
  },
  {
    name: 'project',
    label: 'Project management',
    keywords: ['project', 'sprint', 'milestone', 'roadmap', 'launch', 'deliverable', 'timeline', 'workstream', 'risk register'],
    description: title => `Move "${title}" forward by confirming the intended deliverable, breaking it into owned steps, and checking milestones, dependencies, and risks. Share the next decision or blocker with the right people, then update the plan with owners and dates.`,
    breakdown: title => [
      `Confirm the outcome and acceptance criteria for "${title}"`,
      'Break the deliverable into clear work items and assign an owner to each',
      'Map dependencies, milestones, and dates against the current timeline',
      'Identify the highest-impact risk or blocker and agree on a mitigation',
      'Share the next actions, owners, and decision points with stakeholders'
    ],
    productivity: title => ({
      prioritization: [`For "${title}", resolve the dependency or decision that blocks the most downstream work`, 'Keep scope changes separate from the current committed deliverable'],
      timeManagement: ['Batch status updates into one short check-in instead of interrupting focus work', 'Schedule milestone reviews before the last day of each phase'],
      completionPlan: ['Publish an owner-and-date action list', 'Update milestone status and record any new risk or decision']
    })
  },
  {
    name: 'business',
    label: 'Business and meetings',
    keywords: ['meeting', 'agenda', 'client', 'sales', 'proposal', 'stakeholder', 'presentation', 'business', 'budget', 'workshop', 'quarterly', 'follow-up', 'follow up'],
    description: title => `Make "${title}" productive by clarifying the decision or outcome needed, preparing a concise agenda and supporting information, and identifying who needs to contribute. Close with named action owners and follow-up dates so decisions turn into work.`,
    breakdown: title => [
      `State the desired decision or outcome for "${title}"`,
      'Draft a short agenda with the topics in decision order',
      'Gather the relevant numbers, background, and questions before the discussion',
      'Confirm attendees and identify who owns each decision or input',
      'Capture decisions, action owners, and due dates, then send a concise follow-up'
    ],
    productivity: title => ({
      prioritization: [`For "${title}", identify the one decision that would unblock the most useful next step`, 'Move background updates to a short written note when live discussion is not needed'],
      timeManagement: ['Set a firm timebox for each agenda item', 'Send the pre-read early and reserve the meeting for questions and decisions'],
      completionPlan: ['Finish with a read-back of decisions and action owners', 'Send the follow-up while the discussion is still fresh']
    })
  },
  {
    name: 'health',
    label: 'Health and fitness',
    keywords: ['workout', 'exercise', 'fitness', 'gym', 'run', 'running', 'walk', 'doctor', 'medication', 'health', 'meal plan', 'yoga', 'nutrition', 'physio'],
    description: title => `For "${title}", choose a clear and realistic goal, prepare the time and equipment you need, and follow the plan that is appropriate for you. Record what you completed and how it felt, then decide on one sensible next step.`,
    breakdown: title => [
      `Choose a realistic, measurable goal for "${title}"`,
      'Check the plan and prepare the time, equipment, or supplies you need',
      'Complete the planned activity at a comfortable, appropriate pace',
      'Record what you completed and any useful observations',
      'Put away equipment and choose a suitable next session or follow-up'
    ],
    productivity: title => ({
      prioritization: [`Schedule "${title}" as a specific calendar block rather than leaving it for spare time`, 'Keep the goal manageable and consistent with any guidance you already follow'],
      timeManagement: ['Prepare clothes or equipment in advance to reduce setup friction', 'Choose a duration that fits the day and leave time for recovery'],
      completionPlan: ['Record completion and a brief note about how it felt', 'Choose the next realistic session or follow-up']
    })
  },
  {
    name: 'personal',
    label: 'Personal tasks',
    keywords: ['personal', 'groceries', 'grocery', 'errands', 'laundry', 'clean', 'home', 'birthday', 'travel', 'appointment', 'pay bills', 'organize', 'family'],
    description: title => `Complete "${title}" by deciding what finished looks like, gathering anything you need, and setting aside a realistic time. Work through the main steps in order, then check the result and note any follow-up.`,
    breakdown: title => [
      `Define what done looks like for "${title}"`,
      'Gather the items, information, or contacts needed before starting',
      'Choose a realistic time and put the task on your calendar or list',
      'Complete the main steps in order and handle any small blocker',
      'Check the result and record any follow-up that remains'
    ],
    productivity: title => ({
      prioritization: [`Fit "${title}" into a realistic window and handle any time-sensitive part first`, 'Group related errands or household steps to avoid repeated setup'],
      timeManagement: ['Prepare a short checklist before starting', 'Use one contained block and stop when the agreed outcome is complete'],
      completionPlan: ['Verify the task is finished before moving it off your list', 'Capture a reminder if another person or date is involved']
    })
  },
  {
    name: 'general',
    label: 'General tasks',
    keywords: [],
    description: title => `Make progress on "${title}" by defining a clear finish line, gathering the information or materials you need, and choosing the next concrete action. Complete the work in a focused block, check the outcome, and record any follow-up.`,
    breakdown: title => [
      `Define the finish line for "${title}"`,
      'Gather the information, materials, or people needed to begin',
      'Choose the smallest useful first action and complete it',
      'Continue through the remaining steps in a focused work block',
      'Check the outcome and write down any follow-up action'
    ],
    productivity: title => ({
      prioritization: [`Turn "${title}" into one observable outcome and start with its highest-impact step`, 'If a blocker appears, write down the specific decision or input needed'],
      timeManagement: ['Set a 25-minute focus block and keep the next action visible', 'Leave a short buffer to review and close out the task'],
      completionPlan: ['Check the result against the finish line', 'Record the next action or mark the task complete']
    })
  }
];

function taskText(title) {
  return String(title ?? '').trim() || 'your task';
}

function matchesKeyword(title, keyword) {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  return new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, 'i').test(title);
}

export function classifyTask(title) {
  const text = taskText(title);
  return taskContexts.find(context => context.keywords.some(keyword => matchesKeyword(text, keyword)))
    || taskContexts[taskContexts.length - 1];
}

export function mockDescription(title) {
  const text = taskText(title);
  return classifyTask(text).description(text);
}

export function mockBreakdown(title) {
  const text = taskText(title);
  return classifyTask(text).breakdown(text);
}

export function mockProductivity(stats = {}, taskName = '') {
  const title = taskText(taskName);
  const context = classifyTask(title);
  const recommendations = context.productivity(title);
  const priorities = [];
  const overdue = Number(stats.overdue) || 0;
  const dueToday = Number(stats.dueToday) || 0;

  if (overdue) priorities.push(`Review ${overdue} overdue task(s) and address the one with the highest consequence first`);
  if (dueToday) priorities.push(`Protect time for ${dueToday} task(s) due today before optional work`);
  priorities.push(...recommendations.prioritization);

  return {
    category: context.label,
    prioritization: priorities,
    timeManagement: recommendations.timeManagement,
    completionPlan: recommendations.completionPlan
  };
}
