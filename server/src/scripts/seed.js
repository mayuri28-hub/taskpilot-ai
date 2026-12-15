import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Task from '../models/Task.js';

const email=process.argv[2];
if(!email) throw new Error('Usage: npm run seed -- demo@example.com');
await mongoose.connect(process.env.MONGODB_URI);
const user=await User.findOne({email:email.toLowerCase()});
if(!user) throw new Error('Create the specified user through the app before seeding demo tasks');
await Task.deleteMany({userId:user._id});
const now=new Date();
const add=(days)=>new Date(now.getTime()+days*86400000);
await Task.insertMany([
  {userId:user._id,title:'Complete MERN project documentation',description:'Finish architecture and API guides.',priority:'high',status:'in-progress',category:'work',dueDate:add(2),subtasks:[{title:'Review README',completed:true},{title:'Add deployment steps',completed:false}]},
  {userId:user._id,title:'Prepare React interview questions',priority:'medium',status:'todo',category:'study',dueDate:add(5)},
  {userId:user._id,title:'Design dashboard wireframe',priority:'high',status:'completed',category:'work',dueDate:add(-2),completedAt:now,subtasks:[{title:'Choose layout',completed:true}]},
  {userId:user._id,title:'Test authentication APIs',priority:'urgent',status:'in-progress',category:'work',dueDate:add(1)},
  {userId:user._id,title:'Review weekly productivity',priority:'low',status:'todo',category:'personal',dueDate:add(7)},
  {userId:user._id,title:'Deploy frontend application',priority:'medium',status:'todo',category:'work',dueDate:add(10)}
]);
console.log(`Seeded demo tasks for ${email}`);
await mongoose.disconnect();
