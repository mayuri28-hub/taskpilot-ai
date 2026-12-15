# API Reference
Base URL: `http://localhost:5000/api`
Protected requests require `Authorization: Bearer <token>`.
Responses use `{ success, message, data }`.

| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | /auth/register | No | Register |
| POST | /auth/login | No | Login |
| GET | /auth/me | Yes | Current user |
| PATCH | /auth/profile | Yes | Update name |
| PATCH | /auth/change-password | Yes | Change password |
| POST | /tasks | Yes | Create task |
| GET | /tasks | Yes | Search/filter/sort/paginate tasks |
| GET | /tasks/:id | Yes | Get owned task |
| PATCH | /tasks/:id | Yes | Update allowed fields |
| DELETE | /tasks/:id | Yes | Delete owned task |
| PATCH | /tasks/:id/status | Yes | Change status |
| PATCH | /tasks/:id/subtasks/:subtaskId | Yes | Toggle subtask |
| GET | /dashboard/stats | Yes | Aggregate task statistics |
| GET | /dashboard/activity | Yes | Seven-day activity |
| POST | /ai/generate-description | Yes | Generate description |
| POST | /ai/breakdown-task | Yes | Generate subtasks |
| POST | /ai/productivity-suggestions | Yes | Generate productivity advice |
| GET | /ai/history | Yes | Current user's AI history |
| GET | /health | No | Health check |

Task query parameters: `search`, `priority`, `status`, `category`, `due`, `sort`, `page`, `limit`. Sort values include `deadline`, `priority`, `title`, `createdAt`, `-createdAt`.
