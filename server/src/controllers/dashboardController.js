import Task from '../models/Task.js';
import { asyncHandler } from '../utils/errors.js';

export const stats = asyncHandler(async (req,res) => {
  const now=new Date(); now.setHours(0,0,0,0);
  const tasks=await Task.find({userId:req.user._id}).lean();
  const total=tasks.length;
  const count=s=>tasks.filter(t=>t.status===s).length;
  const overdue=tasks.filter(t=>t.status!=='completed'&&t.dueDate&&new Date(t.dueDate)<now).length;
  const dueToday=tasks.filter(t=>t.status!=='completed'&&t.dueDate&&new Date(t.dueDate)>=now&&new Date(t.dueDate)<new Date(now.getTime()+86400000)).length;
  const completed=count('completed');
  const group=f=>tasks.reduce((a,t)=>{a[t[f]]=(a[t[f]]||0)+1;return a;},{});
  res.json({success:true,message:'Dashboard statistics',data:{
    totalTasks:total,pendingTasks:count('todo'),inProgressTasks:count('in-progress'),completedTasks:completed,
    overdueTasks:overdue,dueTodayTasks:dueToday,completionPercentage:total?Math.round(completed/total*100):0,
    priorityDistribution:group('priority'),categoryDistribution:group('category')
  }});
});
export const activity = asyncHandler(async (req,res) => {
  const today=new Date(); today.setHours(0,0,0,0);
  const days=[];
  for(let i=6;i>=0;i--){
    const start=new Date(today.getTime()-i*86400000), end=new Date(start.getTime()+86400000);
    const count=await Task.countDocuments({userId:req.user._id,status:'completed',completedAt:{$gte:start,$lt:end}});
    days.push({date:start.toISOString().slice(0,10),completed:count});
  }
  res.json({success:true,message:'Seven-day activity',data:days});
});
