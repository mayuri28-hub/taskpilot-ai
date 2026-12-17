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

Verified on 2026-12-17:

- `npm test`: **2 test suites passed; 16 tests passed**.
- `npm --prefix client run lint -- --deny-warnings`: **passed with no warnings**.
- `npm run build`: **passed** with Vite.

These automated tests do not alter production Atlas records. Browser and responsive checks are separate from this automated suite.
