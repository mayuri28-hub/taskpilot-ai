# TaskPilot AI

**Plan smarter. Stay productive. Achieve more.**

TaskPilot AI is a responsive MERN productivity application for planning and tracking personal work. It includes JWT authentication, user-isolated task management, analytics, a Kanban board, and an AI assistant with a deterministic Mock AI provider and optional Gemini integration.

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
- **Backend:** Node.js, Express, Mongoose, JWT, bcrypt
- **Database:** MongoDB Atlas or a local MongoDB instance
- **AI:** Context-aware rule-based Mock AI by default; optional Google Gemini API
- **Testing:** Jest, Supertest and `mongodb-memory-server`

## Requirements

- Node.js 20 or newer and npm
- MongoDB Atlas access or a local MongoDB instance

## Installation and development

From the repository root:

```bash
npm install
npm install --prefix server
npm install --prefix client
```

Copy the safe templates and configure the environment variables below:

```bash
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

Backend tests use an isolated in-memory `taskpilot_test` database and do not connect to or clear the Atlas application database. The latest local verification on **2026-12-17** passed **16 backend tests**, strict frontend lint with no warnings, and the Vite production build.

For details and the recorded verification scope, see [`docs/TESTING.md`](docs/TESTING.md).

## Deployment

- Frontend: deploy `client` using `client/vercel.json`.
- Backend: deploy using `render.yaml`.
- Configure the production MongoDB URI, JWT secret, `CLIENT_URL` and `VITE_API_URL` in the hosting providers' secret/environment settings.
- Configure Atlas Network Access for the backend's egress IP.

No hosted deployment URL is claimed here.

## Development assistance

AI coding assistants were used for development support, debugging and review. The project owner remains responsible for reviewing and validating the submitted application.
