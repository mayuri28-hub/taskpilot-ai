# Testing

## Backend

The Jest/Supertest suite runs against an ephemeral `mongodb-memory-server` database named `taskpilot_test`. It does not connect to MongoDB Atlas and clears only its in-memory collections. Coverage includes health and CORS, registration and login, valid/expired/missing JWTs, task CRUD, search/filter/sort, subtask updates, per-user isolation, dashboard statistics, Mock AI responses, suggestion history and saving generated subtasks.

Run it with:

```bash
npm test
```

## Frontend

Run lint and the production build with:

```bash
npm --prefix client run lint -- --deny-warnings
npm run build
```

## Latest local verification

Verified on 2026-12-17 (rerun during final submission preparation):

- `npm test`: **2 test suites passed; 16 tests passed**.
- `npm --prefix client run lint -- --deny-warnings`: **passed with no warnings**.
- `npm run build`: **passed** with Vite 8.4.4; 2,911 modules transformed and route-level chunks emitted.

These automated tests do not alter production Atlas records. Browser and responsive checks are separate from this automated suite.

## Manual production smoke verification

On 2026-12-17, the deployed frontend and backend health endpoint each returned HTTP 200. A separate synthetic account was used to create five sample tasks through the production backend; each task-creation request returned HTTP 201. The live dashboard reflected the sample records, and generating a description for "Prepare React interview" displayed the **Mock AI Mode** provider. The landing, login, dashboard, My Tasks, Kanban Board, AI Assistant, Analytics, Settings, dark mode and mobile layout were inspected in the deployed app.

This is a manual smoke check only. It is not a full production acceptance suite, and the automated tests run against an isolated in-memory database rather than Atlas. The synthetic demo account and its sample records remain in production; no existing records were deleted or changed.
