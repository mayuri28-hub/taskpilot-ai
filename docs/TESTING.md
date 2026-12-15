# Testing
Backend integration tests use Jest, Supertest and `mongodb-memory-server`. They cover health, registration, duplicate email, password secrecy, JWT protection, CRUD, filtering, status, subtasks, cross-user isolation, dashboard calculations and mock AI.

Frontend production build is verified with Vite. Browser/manual responsive checks remain available for the running application.

## Run
```bash
npm test
npm run build
```

## Actual results
- 5 backend Jest/Supertest integration tests passed on 2026-12-15.
- Tests ran against local MongoDB `taskpilot_test`; no real application database was reset.
- Automated test run and final pass status must be recorded after execution.
- Frontend build currently succeeds as a production build.
- Local MongoDB connection and externally hosted Atlas credentials are environment-dependent.
