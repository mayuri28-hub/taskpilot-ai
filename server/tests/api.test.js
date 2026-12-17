import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Task from '../src/models/Task.js';
import AISuggestion from '../src/models/AISuggestion.js';

process.env.JWT_SECRET='test-secret-for-automated-tests';
process.env.NODE_ENV='test';
process.env.AI_PROVIDER='mock';
let mongo;

beforeAll(async()=>{
  mongo=await MongoMemoryServer.create({instance:{dbName:'taskpilot_test'}});
  await mongoose.connect(mongo.getUri(),{dbName:'taskpilot_test'});
},60000);
afterAll(async()=>{await mongoose.disconnect();await mongo.stop()});
beforeEach(async()=>{await Promise.all([User.deleteMany({}),Task.deleteMany({}),AISuggestion.deleteMany({})])});

const register=(name,email)=>request(app).post('/api/auth/register').send({name,email,password:'Strong123'});
const task=(token,payload)=>request(app).post('/api/tasks').set('Authorization',`Bearer ${token}`).send(payload);

test('health endpoint is public and CORS accepts the configured frontend origin',async()=>{
  const health=await request(app).get('/api/health');
  expect(health.status).toBe(200);
  expect(health.body.data.status).toBe('ok');
  const cors=await request(app).options('/api/tasks')
    .set('Origin','http://localhost:5173')
    .set('Access-Control-Request-Method','GET')
    .set('Access-Control-Request-Headers','authorization');
  expect(cors.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  expect(cors.headers['access-control-allow-credentials']).toBe('true');
});

test('registration, login and password secrecy work',async()=>{
  const reg=await register('Mayuri','mayuri@example.com');
  expect(reg.status).toBe(201);
  expect(reg.body.data.token).toBeTruthy();
  expect(reg.body.data.user.password).toBeUndefined();
  const duplicate=await register('Mayuri','mayuri@example.com');
  expect(duplicate.status).toBe(409);
  const login=await request(app).post('/api/auth/login').send({email:'mayuri@example.com',password:'Strong123'});
  expect(login.status).toBe(200);
  expect(login.body.data.token).toBeTruthy();
  const validSession=await request(app).get('/api/auth/me')
    .set('Authorization',`Bearer ${login.body.data.token}`);
  expect(validSession.status).toBe(200);
  const expiredToken=jwt.sign({id:reg.body.data.user.id},process.env.JWT_SECRET,{expiresIn:-1});
  const expiredSession=await request(app).get('/api/auth/me')
    .set('Authorization',`Bearer ${expiredToken}`);
  expect(expiredSession.status).toBe(401);
  expect(expiredSession.body.message).toBe('Invalid or expired session');
});

test('protected endpoints reject missing JWTs',async()=>{
  const res=await request(app).get('/api/tasks');
  expect(res.status).toBe(401);
});

test('tasks support CRUD, filters, sorting, subtasks and user isolation',async()=>{
  const a=await register('A','a@example.com');
  const b=await register('B','b@example.com');
  const tokenA=a.body.data.token,tokenB=b.body.data.token;
  const first=await task(tokenA,{title:'Zebra project',description:'Complete assignment',priority:'high',status:'todo',category:'work',subtasks:[{title:'Write tests'}]});
  const second=await task(tokenA,{title:'Alpha project',priority:'low',status:'in-progress',category:'study'});
  expect(first.status).toBe(201);
  expect(second.status).toBe(201);
  const id=first.body.data._id;
  const viewed=await request(app).get(`/api/tasks/${id}`).set('Authorization',`Bearer ${tokenA}`);
  expect(viewed.status).toBe(200);
  expect(viewed.body.data.title).toBe('Zebra project');
  expect((await request(app).get(`/api/tasks/${id}`).set('Authorization',`Bearer ${tokenB}`)).status).toBe(404);

  const searched=await request(app).get('/api/tasks?search=project&sort=title').set('Authorization',`Bearer ${tokenA}`);
  expect(searched.body.data.tasks.map(item=>item.title)).toEqual(['Alpha project','Zebra project']);
  const filtered=await request(app).get('/api/tasks?priority=high&status=todo&category=work').set('Authorization',`Bearer ${tokenA}`);
  expect(filtered.body.data.tasks.map(item=>item._id)).toEqual([id]);

  const updated=await request(app).patch(`/api/tasks/${id}`).set('Authorization',`Bearer ${tokenA}`).send({title:'Revised project'});
  expect(updated.status).toBe(200);
  expect(updated.body.data.title).toBe('Revised project');
  expect((await request(app).get('/api/tasks?search=revised').set('Authorization',`Bearer ${tokenA}`)).body.data.total).toBe(1);
  expect((await request(app).patch(`/api/tasks/${id}`).set('Authorization',`Bearer ${tokenB}`).send({title:'stolen'})).status).toBe(404);
  expect((await request(app).delete(`/api/tasks/${id}`).set('Authorization',`Bearer ${tokenB}`)).status).toBe(404);

  const status=await request(app).patch(`/api/tasks/${id}/status`).set('Authorization',`Bearer ${tokenA}`).send({status:'completed'});
  expect(status.status).toBe(200);
  expect(status.body.data.status).toBe('completed');
  const subId=first.body.data.subtasks[0]._id;
  const sub=await request(app).patch(`/api/tasks/${id}/subtasks/${subId}`).set('Authorization',`Bearer ${tokenA}`).send({completed:true});
  expect(sub.status).toBe(200);
  expect(sub.body.data.subtasks[0].completed).toBe(true);
  expect((await request(app).delete(`/api/tasks/${id}`).set('Authorization',`Bearer ${tokenA}`)).status).toBe(200);
  expect((await request(app).get(`/api/tasks/${id}`).set('Authorization',`Bearer ${tokenA}`)).status).toBe(404);
});

test('dashboard statistics are user-specific and generated AI subtasks can be saved',async()=>{
  const a=await register('A','stats-a@example.com');
  const b=await register('B','stats-b@example.com');
  const headers={Authorization:`Bearer ${a.body.data.token}`};
  await task(a.body.data.token,{title:'Prepare interview',status:'completed',category:'study',priority:'urgent'});
  await task(a.body.data.token,{title:'Plan review',status:'todo',category:'work',priority:'high'});
  await task(b.body.data.token,{title:'Other user task',status:'completed',category:'work',priority:'low'});

  const stats=await request(app).get('/api/dashboard/stats').set(headers);
  expect(stats.status).toBe(200);
  expect(stats.body.data.totalTasks).toBe(2);
  expect(stats.body.data.pendingTasks).toBe(1);
  expect(stats.body.data.completedTasks).toBe(1);
  expect(stats.body.data.completionPercentage).toBe(50);
  expect(stats.body.data.priorityDistribution).toEqual({urgent:1,high:1});

  const ai=await request(app).post('/api/ai/generate-description').set(headers).send({title:'Prepare React interview'});
  expect(ai.status).toBe(200);
  expect(ai.body.data.provider).toBe('mock');
  expect(ai.body.data.result).toContain('Prepare React interview');
  const breakdown=await request(app).post('/api/ai/breakdown-task').set(headers).send({title:'Prepare React interview'});
  expect(breakdown.status).toBe(200);
  expect(breakdown.body.data.result).toHaveLength(6);
  expect(breakdown.body.data.result.join(' ')).toContain('hooks');
  const saved=await task(a.body.data.token,{title:'Prepare React interview',subtasks:breakdown.body.data.result.map(title=>({title,completed:false}))});
  expect(saved.status).toBe(201);
  expect(saved.body.data.subtasks).toHaveLength(breakdown.body.data.result.length);

  const productivity=await request(app).post('/api/ai/productivity-suggestions').set(headers).send({taskTitle:'Prepare React interview'});
  expect(productivity.status).toBe(200);
  expect(productivity.body.data.provider).toBe('mock');
  expect(productivity.body.data.result.category).toBe('Interview preparation');
  expect(productivity.body.data.result.completionPlan.join(' ')).toContain('mock interview');

  const history=await request(app).get('/api/ai/history').set(headers);
  expect(history.status).toBe(200);
  expect(history.headers['cache-control']).toContain('no-store');
  expect(history.body.provider).toBe('mock');
  expect(history.body.data[0].input).toBe('Prepare React interview');
  expect(history.body.data[0].suggestionType).toBe('productivity');
  expect(history.body.data[0].provider).toBe('mock');
  expect(history.body.data[0].createdAt).toBeTruthy();

  const provider=await request(app).get('/api/ai/provider').set(headers);
  expect(provider.status).toBe(200);
  expect(provider.headers['cache-control']).toContain('no-store');
  expect(provider.body.data.provider).toBe('mock');
  expect((await request(app).get('/api/ai/provider')).status).toBe(401);
  const otherHistory=await request(app).get('/api/ai/history').set({Authorization:`Bearer ${b.body.data.token}`});
  expect(otherHistory.status).toBe(200);
  expect(otherHistory.body.data).toHaveLength(0);
});
