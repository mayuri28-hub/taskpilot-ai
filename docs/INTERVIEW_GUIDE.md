# Interview Guide

## Core explanations
- **Why MERN:** JavaScript across React and Node reduces context switching and MongoDB models flexible task data naturally.
- **Authentication:** Bcrypt stores passwords; JWT verifies protected sessions.
- **Authorization:** Every task and AI query includes `req.user._id`.
- **Dashboard:** Statistics are calculated from MongoDB records, not hardcoded.
- **Search/filter:** Whitelisted query values create Mongoose filters; arbitrary update fields are rejected.
- **AI:** A provider interface chooses mock or Gemini and keeps Gemini credentials on the backend.
- **Error handling:** Central middleware converts operational and validation issues to consistent JSON.

## Sample questions
1. Why React Context for auth?
2. What does bcrypt do?
3. Where is JWT verified?
4. Why use sessionStorage in this implementation?
5. How are passwords excluded?
6. How does task ownership work?
7. Why scope queries by both ID and user ID?
8. How is duplicate email prevented?
9. What status codes are used?
10. How does pagination work?
11. How are subtasks identified?
12. How are overdue tasks calculated?
13. How is completion percentage calculated?
14. Why use a mock AI provider?
15. How is Gemini configured?
16. Where are API keys stored?
17. How is AI output validated?
18. How is untrusted AI text handled?
19. How does dark mode work?
20. How are protected React routes enforced?
21. Why Axios interceptors?
22. How are loading states handled?
23. How does Mongoose prevent arbitrary updates?
24. What does Helmet do?
25. Why rate-limit auth and AI?
26. How does CORS work?
27. How is MongoDB connected?
28. What would change for deployed auth cookies?
29. How are Vercel refresh routes handled?
30. How should Atlas, Gemini and Render secrets be managed?
