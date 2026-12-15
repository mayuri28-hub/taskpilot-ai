import app from './app.js';
import { connectDB } from './config/db.js';
const port=process.env.PORT||5000;
const uri=process.env.MONGODB_URI;
if(!uri) throw new Error('MONGODB_URI is required');
await connectDB(uri);
const server=app.listen(port,()=>console.log(`TaskPilot server listening on ${port}`));
const shutdown=()=>server.close(()=>{process.exit(0);});
process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown);
