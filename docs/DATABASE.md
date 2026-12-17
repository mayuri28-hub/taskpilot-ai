# Database
MongoDB and Mongoose provide persistence.

The backend explicitly selects the `taskpilot_ai` database through Mongoose's `dbName` option, without modifying the MongoDB connection string.

## User
`name`, lowercase unique `email`, bcrypt-hashed `password`, timestamps.

## Task
`userId`, `title`, `description`, `priority`, `status`, `category`, `dueDate`, `subtasks`, `completedAt`, timestamps.

Subtasks contain generated ObjectId, `title`, and `completed`.

Indexes include user/task lookup and a text index on task title and description.

## AI Suggestion
`userId`, optional `taskId`, input, suggestion type, result, provider and timestamps. AI history is queried strictly by the authenticated user.
