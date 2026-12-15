# Architecture

```mermaid
flowchart LR
  B[React Vite Client] -->|REST + JWT| E[Express API]
  E --> A[Controllers]
  A --> M[Mongoose Models]
  M --> D[(MongoDB)]
  A --> AI[AI Service]
  AI --> Mock[Mock Provider]
  AI --> Gemini[Gemini Provider]
```

The frontend owns presentation and state; Express controllers coordinate requests; Mongoose models enforce persistence rules; middleware validates authentication and errors.

## Authentication flow
Credentials are sent to the backend, passwords are bcrypt-hashed or compared, and an expiring JWT is returned. The frontend stores the JWT in sessionStorage and sends it in bearer headers. Private routes and API routes verify the token.

## Task flow
The task route passes only allowed fields to the controller. Each MongoDB query includes `userId`, preventing cross-user access.

## AI flow
The frontend sends task text to protected backend endpoints. The AI service selects mock or Gemini. API keys remain server-side.
