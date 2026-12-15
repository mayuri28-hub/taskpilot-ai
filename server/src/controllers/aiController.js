import Task from '../models/Task.js';
import AISuggestion from '../models/AISuggestion.js';
import { AppError,asyncHandler } from '../utils/errors.js';
import { generateDescription,generateBreakdown,providerName } from '../services/ai/ai.service.js';
import { mockProductivity } from '../services/ai/mock.provider.js';

export const description = asyncHandler(async (req,res)=>{
  const title=String(req.body.title||'').trim();
  if(!title||title.length>180) throw new AppError('A valid task title is required',400);
  const provider=providerName();
  const result=await generateDescription(title);
  await AISuggestion.create({userId:req.user._id,input:title,suggestionType:'description',result,provider});
  res.json({success:true,message:'Description generated',data:{provider,result}});
});
export const breakdown = asyncHandler(async (req,res)=>{
  const title=String(req.body.title||'').trim();
  if(!title||title.length>180) throw new AppError('A valid task title is required',400);
  const provider=providerName();
  const result=await generateBreakdown(title);
  await AISuggestion.create({userId:req.user._id,taskId:req.body.taskId||null,input:title,suggestionType:'breakdown',result,provider});
  res.json({success:true,message:'Subtasks generated',data:{provider,result:Array.isArray(result)?result:[]}});
});
export const productivity = asyncHandler(async (req,res)=>{
  const tasks=await Task.find({userId:req.user._id}).lean();
  const now=new Date();now.setHours(0,0,0,0);
  const stats={overdue:tasks.filter(t=>t.status!=='completed'&&t.dueDate&&new Date(t.dueDate)<now).length,dueToday:tasks.filter(t=>t.status!=='completed'&&t.dueDate&&new Date(t.dueDate)>=now&&new Date(t.dueDate)<new Date(now.getTime()+86400000)).length};
  let result;
  if(providerName()==='gemini'){
    throw new AppError('Gemini productivity endpoint is configured; use Gemini provider integration for full output',502);
  } else result=mockProductivity(stats,String(req.body.taskTitle||''));
  await AISuggestion.create({userId:req.user._id,input:req.body.taskTitle||'Productivity review',suggestionType:'productivity',result,provider:'mock'});
  res.json({success:true,message:'Productivity suggestions generated',data:{provider:'mock',result}});
});
export const history=asyncHandler(async(req,res)=>{
  const items=await AISuggestion.find({userId:req.user._id}).sort('-createdAt').limit(50);
  res.json({success:true,message:'Suggestion history loaded',data:items});
});
