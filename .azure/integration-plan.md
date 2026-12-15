# TaskPilot Integration Plan
- Backend: `server`, command `npm run dev`, port 5000, health `/api/health`.
- Frontend: `client`, build `npm run build`, dev `npm run dev`, API base `VITE_API_URL`.
- API seam: `client/src/services/api.js` is the live Axios client; no mock client remains.
- API routes: auth 5; tasks 7; dashboard 2; AI 4; health 1.
- Database: MongoDB, Mongoose, migration tool not required for schema creation. Env `MONGODB_URI`, `TEST_MONGODB_URI`.
- Shared types: JavaScript JSON contracts; no separate shared package.
- Services: MERN Essential complete. Vercel/Render/GitHub external account actions remain manual.
