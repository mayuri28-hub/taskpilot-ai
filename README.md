# TaskPilot AI
**Plan smarter. Stay productive. Achieve more.**

TaskPilot AI is an original, responsive MERN task and productivity application built with React, Vite, Express, MongoDB and Mongoose. It supports JWT authentication, user-isolated tasks, Kanban status workflows, dashboard analytics and server-side AI assistance.

## Features
- Registration/login, profile and password updates
- Task CRUD, subtasks, status changes, search, filters, sorting and pagination
- Kanban board and responsive task cards
- MongoDB-derived dashboard and analytics
- Mock AI and optional Gemini provider
- Dark mode, loading, empty and error states

## Prerequisites
- Node.js 20+ and npm
- MongoDB local instance or MongoDB Atlas

## Setup
```bash
npm install
npm install --prefix server
npm install --prefix client
cp server/.env.example server/.env
cp client/.env.example client/.env
npm run dev
```

Frontend: http://localhost:5173  
Backend: http://localhost:5000

## Environment
Set `MONGODB_URI`, a strong `JWT_SECRET`, `CLIENT_URL`, and optionally Gemini values in `server/.env`. Set `VITE_API_URL` in `client/.env`.

Mock AI is enabled by default and never requires an API key. Gemini calls remain exclusively on the backend.

## Testing
```bash
npm test
npm run build
```
Tests use `mongodb-memory-server`, so they do not reset the real application database.

## Demo data
Register a user first, then run:
```bash
npm run seed -- you@example.com
```

## Deployment
- Frontend: deploy `client` to Vercel using `client/vercel.json`.
- Backend: deploy `server` to Render using `render.yaml`.
- Database: create MongoDB Atlas, set network access and `MONGODB_URI`.
- Set production `CLIENT_URL` to the exact Vercel origin and `VITE_API_URL` to the Render API URL.

No live URL or deployment is claimed until externally verified.

## Development assistance
GitHub Copilot and ChatGPT-style AI tools were used for development assistance, debugging and code review. The candidate must review, test and take responsibility for every submitted feature.

## Author
Mayuri Mahanam Ramteke
