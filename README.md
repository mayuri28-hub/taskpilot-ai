# TaskPilot AI

**Plan smarter. Stay productive. Achieve more.**

TaskPilot AI is a responsive MERN productivity application for planning and tracking personal work. It includes JWT authentication, user-isolated task management, analytics, a Kanban board, and an AI assistant with a deterministic Mock AI provider and optional Gemini integration.

## Live links

- **Application:** [taskpilot-ai-iota.vercel.app](https://taskpilot-ai-iota.vercel.app)
- **Backend:** [taskpilot-ai-b7kg.onrender.com](https://taskpilot-ai-b7kg.onrender.com)
- **GitHub:** [mayuri28-hub/taskpilot-ai](https://github.com/mayuri28-hub/taskpilot-ai)

## Features

- Account registration, login, profile and password management
- Create, view, edit, delete, search, filter, sort and paginate tasks
- Task status workflows, deadlines, priorities and subtasks
- Dashboard statistics, upcoming deadlines, activity charts and analytics
- Kanban board for To Do, In Progress and Completed tasks
- AI-generated task descriptions, actionable breakdowns and productivity suggestions
- Per-user AI suggestion history and optional subtask saving
- Responsive Forest Green & Ivory interface with light and dark themes

## Technology stack

- **Frontend:** React, Vite, React Router, Axios, Recharts, Lucide React
- **Backend:** Node.js, Express, Mongoose, JWT, bcryptjs
- **Database:** MongoDB Atlas or a local MongoDB instance
- **AI:** Context-aware rule-based Mock AI by default; optional Google Gemini API
- **Testing:** Jest, Supertest and `mongodb-memory-server`

## Screenshots

The gallery covers the public pages and authenticated application routes. Account details have been obscured in authenticated captures; the dark-mode and mobile screenshots are preserved.

<table>
  <tr>
    <th>Landing page</th>
    <th>Sign in</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/landing%20page.png" alt="TaskPilot AI landing page" width="500" /></td>
    <td><img src="docs/screenshots/loginpage.png" alt="TaskPilot AI sign-in page" width="500" /></td>
  </tr>
  <tr>
    <th>Dashboard</th>
    <th>My Tasks</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/dashboard.png" alt="TaskPilot AI dashboard" width="500" /></td>
    <td><img src="docs/screenshots/mytask.png" alt="TaskPilot AI task list" width="500" /></td>
  </tr>
  <tr>
    <th>Kanban Board</th>
    <th>AI Assistant</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/kanbanboard.png" alt="TaskPilot AI Kanban board" width="500" /></td>
    <td><img src="docs/screenshots/ai%20assistant.png" alt="TaskPilot AI assistant with Mock AI history" width="500" /></td>
  </tr>
  <tr>
    <th>Analytics</th>
    <th>Settings</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/analytics.png" alt="TaskPilot AI analytics" width="500" /></td>
    <td><img src="docs/screenshots/settings.png" alt="TaskPilot AI settings" width="500" /></td>
  </tr>
  <tr>
    <th>Dark mode</th>
    <th>Mobile responsive</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/dark-mode.png" alt="TaskPilot AI dashboard in dark mode" width="220" /></td>
    <td><img src="docs/screenshots/mobile-responsive.png" alt="TaskPilot AI dashboard on a mobile viewport" width="160" /></td>
  </tr>
</table>

The route captures for Dashboard, My Tasks, Kanban Board and Analytics show their empty states. The preserved dark-mode and mobile captures show sample task data. See [`docs/SCREENSHOT_CAPTURE.md`](docs/SCREENSHOT_CAPTURE.md) for the reviewed inventory.

## Requirements

- Node.js 20 or newer and npm
- MongoDB Atlas access or a local MongoDB instance

## Installation and development

From the repository root:

```bash
npm install
npm --prefix server install
npm --prefix client install
```

Copy the safe templates, then edit `server/.env` with a MongoDB connection string and a unique JWT secret. Keep real credentials out of source control.

```bash
# Windows PowerShell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env

# macOS / Linux
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Start both development servers:

```bash
npm run dev
```

- Frontend: <http://localhost:5173>
- Backend: <http://localhost:5000>
- Health check: <http://localhost:5000/api/health>

## Environment variables

Configure these values in `server/.env`:

| Variable | Purpose |
| --- | --- |
| `PORT` | Express listening port (default `5000`) |
| `NODE_ENV` | Runtime environment |
| `MONGODB_URI` | MongoDB connection URI; credentials belong only in the ignored `.env` file |
| `JWT_SECRET` | Long, unique secret used to sign access tokens |
| `JWT_EXPIRES_IN` | JWT lifetime (default `1d`) |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated |
| `AI_PROVIDER` | `mock` by default; set to `gemini` to enable Gemini |
| `GEMINI_API_KEY` | Optional Gemini key; never put this in frontend configuration |
| `GEMINI_MODEL` | Gemini model name |

Configure `VITE_API_URL` in `client/.env` (default: `http://localhost:5000/api`). The `.env` files are ignored by Git; the committed `.env.example` files contain placeholders only.

## API overview

All endpoints are prefixed with `/api`. Protected routes require an `Authorization: Bearer <token>` header.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Backend health and timestamp |
| `POST` | `/auth/register` | Public | Register and receive a JWT |
| `POST` | `/auth/login` | Public | Authenticate and receive a JWT |
| `GET` | `/auth/me` | Protected | Get the current account |
| `PATCH` | `/auth/profile` | Protected | Update profile |
| `PATCH` | `/auth/change-password` | Protected | Change password |
| `GET`, `POST` | `/tasks` | Protected | List tasks or create one |
| `GET`, `PATCH`, `DELETE` | `/tasks/:id` | Protected | Read, update or delete a task |
| `PATCH` | `/tasks/:id/status` | Protected | Update task status |
| `PATCH` | `/tasks/:id/subtasks/:subtaskId` | Protected | Update subtask completion |
| `GET` | `/dashboard/stats` | Protected | Get task statistics |
| `GET` | `/dashboard/activity` | Protected | Get recent task activity |
| `GET` | `/ai/provider` | Protected | Get the active AI provider |
| `GET` | `/ai/history` | Protected | Get the signed-in user's suggestion history |
| `POST` | `/ai/generate-description` | Protected | Generate a task description |
| `POST` | `/ai/breakdown-task` | Protected | Generate task subtasks |
| `POST` | `/ai/productivity-suggestions` | Protected | Generate a task productivity plan |

Task list query parameters support search, priority, status, category, sort order, page, limit and due-date filtering. See `docs/` for database, testing and AI behavior details.

## Database architecture

Mongoose explicitly selects the `taskpilot_ai` database. The data model consists of:

- **User:** name, normalized unique email, bcrypt-hashed password and timestamps.
- **Task:** owner `userId`, title, description, priority, status, category, due date, subtasks, completion time and timestamps.
- **AI suggestion:** owner `userId`, optional task reference, input title, suggestion type, result, provider and timestamps.

Tasks, dashboard data and AI history are scoped to the authenticated user. Task title and description use a text index; user/task lookup indexes support common queries. See [`docs/DATABASE.md`](docs/DATABASE.md).

## AI usage and disclosure

Mock AI is the default and uses keyword classification with reusable templates; it does **not** produce generative AI output. Gemini is optional and is called only from the backend when explicitly configured. The interface and history identify which provider produced a suggestion. Review AI suggestions before use. See [`docs/AI_USAGE.md`](docs/AI_USAGE.md) for limitations and data handling.

## Testing and verification

Run the backend tests, frontend lint and production build:

```bash
npm test
npm --prefix client run lint -- --deny-warnings
npm run build
```

Backend tests use an isolated in-memory `taskpilot_test` database and do not connect to or clear the Atlas application database. Local automated verification on **2026-12-22** passed: **16 backend tests** across 2 suites, strict frontend lint with no warnings, and the Vite production build (2,911 modules transformed). These checks are distinct from manual checks against the deployed application.

Live availability checks on **2026-12-22** confirmed the frontend returned HTTP 200 and the backend `/api/health` endpoint returned HTTP 200 with status `ok`. The broader manual production smoke check on **2026-12-17** used an isolated synthetic account to create five sample tasks (each returned HTTP 201), load dashboard data, and generate a task description with the provider shown as **Mock AI Mode**. The production dashboard, task list, Kanban, AI Assistant, analytics, settings, dark theme and mobile layout were inspected. These are manual smoke checks, not a claim that the automated test suite runs against production.

For details and the recorded verification scope, see [`docs/TESTING.md`](docs/TESTING.md).

## Deployment

- Frontend: deployed on Vercel using `client/vercel.json`.
- Backend: deployed on Render using `render.yaml`.
- Configure the production MongoDB URI, JWT secret, `CLIENT_URL` and `VITE_API_URL` in the hosting providers' secret/environment settings.
- Configure Atlas Network Access for the backend's egress IP.

If the backend is running on Render's free web-service tier, it spins down after 15 minutes without inbound traffic; the first request after idle may wait about a minute for the service to start. The deployed service plan was not independently confirmed, so this limitation is conditional. See [Render's free-instance documentation](https://render.com/docs/free).

## Development assistance

GitHub Copilot in VS Code and ChatGPT were used for development assistance, including implementation support, debugging, documentation and review. The candidate should accurately describe their own contributions and the assistance they used; this README does not claim that the application was implemented independently. See [`docs/AI_USAGE.md`](docs/AI_USAGE.md) and the [candidate declaration draft](docs/CANDIDATE_DECLARATION_DRAFT.md).

## Repository structure

```text
client/                 React + Vite frontend
  src/                  Pages, components, context and API client
  public/               Static frontend assets
server/                 Express + Mongoose backend
  src/                  Routes, controllers, models, middleware and services
  tests/                Backend Jest/Supertest tests
docs/                   API, architecture, database, testing and AI docs
  screenshots/          Actual application screenshots
postman/                API collection for manual endpoint checks
.azure/                 Project planning artifacts
render.yaml             Render backend service configuration
PROJECT_PLAN.md         Development roadmap and acceptance checklist
```
