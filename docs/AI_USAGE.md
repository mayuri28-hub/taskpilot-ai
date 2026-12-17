# AI Assistant

The TaskPilot AI Assistant supports a deterministic Mock AI provider and an optional Gemini provider. The provider is selected from server configuration: Gemini is active only when `AI_PROVIDER=gemini` and `GEMINI_API_KEY` is configured; otherwise TaskPilot uses Mock AI. The UI and saved suggestion history identify which provider produced each result.

## Context-aware Mock AI

Mock AI classifies the task title by matching case-insensitive keywords against reusable templates. More specific categories are checked before the general fallback:

| Category | Example keywords |
| --- | --- |
| Interview preparation | interview, recruiter, behavioral, system design |
| Software development | React, JavaScript, API, code, bug, deploy |
| Education and study | study, course, exam, homework, assignment |
| Project management | project, sprint, milestone, roadmap, launch |
| Business and meetings | meeting, agenda, client, proposal, stakeholder |
| Health and fitness | workout, exercise, gym, doctor, nutrition |
| Personal tasks | groceries, errands, laundry, travel, appointment |
| General tasks | Used when no category keyword matches |

Descriptions include category-specific planning guidance. Breakdowns contain five or six practical steps tailored to the category; for example, an interview task includes topic review, React fundamentals, hooks, JavaScript and API integration, project examples, and timed mock practice. Productivity suggestions use the title and category to recommend priorities, focused time blocks, and a concrete completion check. The server may also add the user's aggregate overdue and due-today counts to prioritization advice.

These are **rule-based templates, not generative AI**. Mock AI does not understand the user's intent beyond matching title keywords, access task descriptions or personal skill level, or provide current facts. Ambiguous titles can match the wrong category; review and edit suggestions before using them.

## Gemini provider

When Gemini is configured, TaskPilot sends the task title and requests for descriptions, subtasks, or productivity suggestions to Gemini. Productivity requests also include aggregate overdue and due-today counts, not full task records. Structured Gemini responses that cannot be parsed or do not meet the expected format use the Mock AI template instead; the resulting provider is recorded and shown as Mock AI. Gemini request failures are reported rather than silently presented as mock output.

No password, JWT, database credential, or Gemini API key is sent in a prompt. AI output is treated as untrusted text and is never executed. Suggestions are saved to the signed-in user's history with their task title, type, provider, and creation time. Generated subtasks remain suggestions until the user saves them to a task.

## AI tools used during development

GitHub Copilot in VS Code and ChatGPT were used as development aids for coding support, debugging, documentation and review. Their use is separate from the application's runtime AI providers: Mock AI uses local keyword rules and templates, while Gemini is an optional backend integration. The candidate should review the final work and describe their personal contributions and AI assistance accurately; this disclosure does not claim independent implementation.

## Usage

1. Choose Description, Breakdown, or Productivity.
2. Enter a concise task title or focus area and generate a suggestion.
3. Review the provider badge and output; copy or regenerate as needed.
4. For a breakdown, add the suggested steps to a task only after reviewing them.

The authenticated endpoints are `GET /api/ai/provider`, `GET /api/ai/history`, `POST /api/ai/generate-description`, `POST /api/ai/breakdown-task`, and `POST /api/ai/productivity-suggestions`. The frontend sends the signed-in user's Bearer token to these routes. AI endpoints return non-cacheable responses so a browser cannot reuse another session's suggestion history.
