import mongoose from 'mongoose';
export async function connectDB(uri) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { dbName: 'taskpilot_ai' });
  console.log(`MongoDB connected: ${mongoose.connection.host} (database: ${mongoose.connection.name})`);
}
