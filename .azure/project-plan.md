# TaskPilot AI — Project Plan

**Status:** Approved
**Created:** 2026-12-15
**Mode:** MERN application
**Author:** Mayuri Mahanam Ramteke
**Project Name:** TaskPilot AI
**Source of Truth:** Pasted text #1.txt attachment
**Repository:** C:\Users\mayur\taskpilot-ai

## 1. Project Overview

TaskPilot AI is an original, responsive AI-powered task and productivity management system built as a JavaScript MERN application. It provides JWT-authenticated task management, subtasks, a Kanban board, database-derived dashboard analytics, mock and Gemini AI providers, protected user-specific data, responsive themes, documentation, tests, and deployment configuration.

The implementation remains MERN: React/Vite/Tailwind on the frontend and Node.js/Express/Mongoose on the backend. MongoDB is the application datastore. No Azure runtime or Azure datastore substitution is included because the source-of-truth brief explicitly requests Vercel, Render, and MongoDB Atlas.

## 2. Architecture and Technology Stack

- **Frontend:** React with Vite, JavaScript, Tailwind CSS, React Router DOM, Axios, Lucide React, Recharts, React Hook Form, React Hot Toast, and Context API.
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, dotenv, CORS, Helmet, express-rate-limit, express-validator, Morgan, and centralized error handling.
- **Database:** MongoDB and Mongoose.
- **AI:** Configurable provider architecture with a default rule-based mock provider and optional Gemini provider. Gemini API calls occur only on the backend.
- **Testing:** Vitest or Jest, Supertest, and frontend browser/manual responsive checks.
- **Deployment:** Vercel frontend, Render backend, MongoDB Atlas.

## 3. Project Structure and Modules

The application will use a modular `client/` and `server/` layout:

- `client/src/components/common/`, `layout/`, `dashboard/`, `tasks/`, and `ai/`
- `client/src/pages/`, `context/`, `hooks/`, `services/`, `utils/`, `routes/`
- `server/src/config/`, `controllers/`, `models/`, `routes/`, `middleware/`, `services/ai/`, `validators/`, and `utils/`
- `server/tests/`, `docs/`, `postman/`, root scripts, and environment examples

Responsibility boundaries will remain explicit: routes map HTTP methods, controllers coordinate requests, validators enforce input, services implement AI/provider logic, models own persistence, and middleware owns authentication and cross-cutting concerns.

## 4. Features and User Experience

Public and authenticated experiences:

- Landing, registration, login, and protected dashboard routes.
- Responsive desktop sidebar and mobile navigation drawer.
- Light/dark theme, user initials avatar, active navigation states, loading, empty, and error states.
- Dashboard welcome summary, real statistics, completion/activity charts, deadlines, recent tasks, quick actions, and AI recommendations.
- Task table/card views, search, filters, sorting, pagination, CRUD, status changes, subtasks, confirmation dialogs, and toast feedback.
- Kanban board with To Do, In Progress, and Completed columns and accessible status controls.
- AI tools for description generation, task breakdown, productivity advice, provider mode, copy/retry/apply actions, and history.
- Analytics and settings for profile updates, password changes, theme, logout, and real task metrics.

## 5. Backend API and Data Model

Authentication:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PATCH /api/auth/profile`
- `PATCH /api/auth/change-password`

Tasks:

- `POST /api/tasks`
- `GET /api/tasks`
- `GET /api/tasks/:id`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `PATCH /api/tasks/:id/status`
- `PATCH /api/tasks/:id/subtasks/:subtaskId`

Dashboard, AI, and health:

- `GET /api/dashboard/stats`
- `GET /api/dashboard/activity`
- `POST /api/ai/generate-description`
- `POST /api/ai/breakdown-task`
- `POST /api/ai/productivity-suggestions`
- `GET /api/ai/history`
- `GET /api/health`

Mongoose models:

- **User:** name, normalized unique email, excluded password hash, timestamps.
- **Task:** userId, title, description, low/medium/high/urgent priority, todo/in-progress/completed status, work/personal/study/health/other category, dueDate, titled subtasks with identifiers/completion state, completedAt, timestamps.
- **AI Suggestion:** userId, optional taskId, input, suggestionType, result, provider, createdAt.

All task and AI reads/writes will be scoped to the authenticated user. ObjectIds, query parameters, allowed update fields, request bodies, and response formats will be validated. The API will use consistent success/message/data JSON responses and appropriate 400, 401, 404, 409, 429, and 500 handling.

## 6. Design System & UI

**Component Library:** Tailwind CSS with original reusable React components

- **Primary:** Indigo `#6366F1`
- **Secondary:** Purple `#8B5CF6`
- **Light background:** `#F8FAFC`
- **Dark background:** `#0F172A`
- **Status colors:** green success, orange warning, red overdue
- **Typography:** Inter or an equivalent modern sans-serif
- **Layout:** rounded cards, subtle shadows, consistent spacing, lightweight transitions, accessible labels, keyboard interactions, and restrained visual treatment.

Reusable primitives include Sidebar, Header, Button, Input, Select, Modal, ConfirmDialog, Badge, Loader, Skeleton, EmptyState, ErrorState, StatCard, ProgressBar, TaskCard, TaskTable, TaskForm, SearchBar, FilterBar, Pagination, AIResultCard, and ProtectedRoute.

## 7. Security and Authorization

- Hash passwords with bcryptjs and never return password hashes.
- Generate expiring JWT sessions and reject expired or invalid credentials.
- Prefer protected HttpOnly cookies with Secure and SameSite settings and CSRF controls where deployable; otherwise document bearer-token trade-offs and avoid unnecessary persistent token storage.
- Use normalized emails, strong-password validation, duplicate-email prevention, generic login errors, authentication rate limits, Helmet, CORS allowlists, request limits, Morgan logging, and centralized errors.
- Prevent arbitrary update fields and cross-user task/AI access.
- Keep Gemini keys and all external AI provider calls exclusively on the server. Send only necessary, untrusted-text-safe task context.

## 8. Testing and Quality

Automated backend tests use a separate test database and will cover registration, login, profile/password operations, JWT rejection, task CRUD, filtering, sorting, pagination, subtask updates, invalid IDs, cross-user authorization, password secrecy, unexpected fields, AI endpoints, mock behavior, provider errors, and dashboard calculations.

Frontend verification covers responsive desktop/tablet/mobile layouts, forms, loading/empty/error states, dark mode, protected navigation, and dashboard refresh after task CRUD.

Production gates include linting where configured, complete test passes, Postman collection validation, and successful frontend/backend production builds. Test results will be recorded separately from implementation claims in `docs/TESTING.md`.

## 9. Documentation and Delivery

Deliver:

- `README.md` with setup, architecture, security, AI, deployment, and submission guidance.
- `PROJECT_PLAN.md` as the implementation roadmap and progress checklist.
- `docs/API.md`, `DATABASE.md`, `ARCHITECTURE.md`, `TESTING.md`, `AI_USAGE.md`, and `INTERVIEW_GUIDE.md`.
- `postman/` collection and environment.
- Server/client `.env.example` files.
- Optional development-only demo seed script owned by a specified test user.
- Actual screenshots only after verified pages are running; no fabricated screenshots or test results.

Document that GitHub Copilot and ChatGPT were used for development assistance while requiring the candidate to independently review and take responsibility for the implementation.

## 10. Implementation Roadmap and Acceptance

Implementation phases:

1. Workspace inspection, toolchain verification, root structure, Git initialization, dependencies, and scripts.
2. Express/Mongoose configuration, health route, security middleware, environment validation, and error handling.
3. User model and JWT authentication/profile endpoints.
4. Task model and user-scoped CRUD/subtask/status APIs.
5. Dashboard aggregation APIs and AI provider/mock/Gemini architecture.
6. Reusable React shell, authentication context/theme, routing, landing, login, and registration.
7. Dashboard and analytics presentation using real API data.
8. Task and Kanban user workflows.
9. AI assistant UI and suggestion history.
10. Settings, profile/password forms, responsive states, and accessibility polish.
11. Backend/frontend tests and security checks.
12. Documentation, Postman collection, demo seed, deployment configuration, and production builds.

Acceptance requires successful registration/login, isolated task ownership, working CRUD/status/subtasks/search/filter/sort/pagination, real MongoDB dashboard statistics, mock AI without credentials, Gemini configuration when supplied, responsive protected routes, complete states, no exposed secrets, passing build/tests, and complete documentation.

External account actions remain manual: MongoDB Atlas credentials, optional Gemini credentials, GitHub repository approval and credentials, and deployment account access. SyncSaS Technologies's official GitHub organization URL must be verified rather than guessed.
