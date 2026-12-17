import mongoose from 'mongoose';
import Task from '../models/Task.js';
import { AppError, asyncHandler } from '../utils/errors.js';

const allowed = ['title','description','priority','status','category','dueDate','subtasks'];
export const createTask = asyncHandler(async (req,res) => {
  const unexpected = Object.keys(req.body).find(k => !allowed.includes(k));
  if (unexpected) throw new AppError(`Unexpected field: ${unexpected}`,400);
  const payload={...req.body,userId:req.user._id};
  if(payload.status==='completed') payload.completedAt=new Date();
  const task = await Task.create(payload);
  res.status(201).json({ success:true, message:'Task created', data:task });
});
export const listTasks = asyncHandler(async (req,res) => {
  const { search,priority,status,category,due,sort='-createdAt',page='1',limit='10' } = req.query;
  const filter = { userId:req.user._id };
  if (search) filter.$or = [{title:{$regex:search,$options:'i'}},{description:{$regex:search,$options:'i'}}];
  if (priority) filter.priority = priority;
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (due) {
    const today = new Date(); today.setHours(0,0,0,0);
    if (due === 'today') filter.dueDate = { $gte:today,$lt:new Date(today.getTime()+86400000) };
    if (due === 'overdue') filter.dueDate = { $lt:today }; filter.status = { $ne:'completed' };
    if (due === 'week') filter.dueDate = { $gte:today,$lte:new Date(today.getTime()+7*86400000) };
  }
  const sortMap = { deadline:'dueDate', '-deadline':'-dueDate', priority:'priority', '-priority':'-priority', title:'title', '-title':'-title', newest:'-createdAt', oldest:'createdAt' };
  const pageNum = Math.max(parseInt(page)||1,1), limitNum = Math.min(Math.max(parseInt(limit)||10,1),100);
  const [tasks,total] = await Promise.all([
    Task.find(filter).sort(sortMap[sort] || sort).skip((pageNum-1)*limitNum).limit(limitNum),
    Task.countDocuments(filter)
  ]);
  res.json({ success:true, message:'Tasks loaded', data:{ tasks,total,page:pageNum,pages:Math.max(1,Math.ceil(total/limitNum)),limit:limitNum } });
});
export const getTask = asyncHandler(async (req,res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError('Invalid task ID',400);
  const task = await Task.findOne({ _id:req.params.id,userId:req.user._id });
  if (!task) throw new AppError('Task not found',404);
  res.json({ success:true, message:'Task loaded', data:task });
});
export const updateTask = asyncHandler(async (req,res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError('Invalid task ID',400);
  const unexpected = Object.keys(req.body).find(k => !allowed.includes(k));
  if (unexpected) throw new AppError(`Unexpected field: ${unexpected}`,400);
  if (req.body.status === 'completed') req.body.completedAt = new Date();
  if (req.body.status && req.body.status !== 'completed') req.body.completedAt = null;
  const task = await Task.findOneAndUpdate({ _id:req.params.id,userId:req.user._id },{$set:req.body},{returnDocument:'after',runValidators:true});
  if (!task) throw new AppError('Task not found',404);
  res.json({ success:true, message:'Task updated', data:task });
});
export const deleteTask = asyncHandler(async (req,res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError('Invalid task ID',400);
  const task = await Task.findOneAndDelete({ _id:req.params.id,userId:req.user._id });
  if (!task) throw new AppError('Task not found',404);
  res.json({ success:true, message:'Task deleted', data:null });
});
export const updateStatus = asyncHandler(async (req,res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError('Invalid task ID',400);
  const status = req.body.status;
  if (!['todo','in-progress','completed'].includes(status)) throw new AppError('Invalid status',400);
  const task = await Task.findOneAndUpdate({ _id:req.params.id,userId:req.user._id },{$set:{status,completedAt:status==='completed'?new Date():null}},{returnDocument:'after',runValidators:true});
  if (!task) throw new AppError('Task not found',404);
  res.json({ success:true, message:'Status updated', data:task });
});
export const updateSubtask = asyncHandler(async (req,res) => {
  if (!mongoose.isValidObjectId(req.params.id) || !mongoose.isValidObjectId(req.params.subtaskId)) throw new AppError('Invalid ID',400);
  const task = await Task.findOne({ _id:req.params.id,userId:req.user._id });
  if (!task) throw new AppError('Task not found',404);
  const sub = task.subtasks.id(req.params.subtaskId);
  if (!sub) throw new AppError('Subtask not found',404);
  sub.completed = Boolean(req.body.completed);
  await task.save();
  res.json({ success:true, message:'Subtask updated', data:task });
});
