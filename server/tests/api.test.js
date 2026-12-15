import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Task from '../src/models/Task.js';

process.env.JWT_SECRET='test-secret-for-automated-tests';
process.env.NODE_ENV='test';
process.env.AI_PROVIDER='mock';
let mongo;

beforeAll(async()=>{
  try {
    await mongoose.connect(process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/taskpilot_test');
  } catch (error) {
    mongo=await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
  }
});
afterAll(async()=>{await mongoose.disconnect();if(mongo)await mongo.stop()});
beforeEach(async()=>{await Promise.all([User.deleteMany({}),Task.deleteMany({})])});

test('health endpoint is public',async()=>{const res=await request(app).get('/api/health');expect(res.status).toBe(200);expect(res.body.success).toBe(true)});
test('register, login and password secrecy',async()=>{
  const reg=await request(app).post('/api/auth/register').send({name:'Mayuri',email:'mayuri@example.com',password:'Strong123'});
  expect(reg.status).toBe(201);expect(reg.body.data.token).toBeTruthy();expect(reg.body.data.user.password).toBeUndefined();
  const duplicate=await request(app).post('/api/auth/register').send({name:'Mayuri',email:'mayuri@example.com',password:'Strong123'});
  expect(duplicate.status).toBe(409);
  const login=await request(app).post('/api/auth/login').send({email:'mayuri@example.com',password:'Strong123'});
  expect(login.status).toBe(200);
});
test('protected endpoints reject missing JWT',async()=>{const res=await request(app).get('/api/tasks');expect(res.status).toBe(401)});
test('tasks are isolated and CRUD/status/subtasks work',async()=>{
  const a=await request(app).post('/api/auth/register').send({name:'A',email:'a@example.com',password:'Strong123'});
  const b=await request(app).post('/api/auth/register').send({name:'B',email:'b@example.com',password:'Strong123'});
  const tokenA=a.body.data.token,tokenB=b.body.data.token;
  const created=await request(app).post('/api/tasks').set('Authorization','Bearer '+tokenA).send({title:'Ship project',description:'Complete assignment',priority:'high',status:'todo',category:'work',subtasks:[{title:'Write tests',completed:false}]});
  expect(created.status).toBe(201);
  const id=created.body.data._id;
  expect((await request(app).get('/api/tasks/'+id).set('Authorization','Bearer '+tokenB)).status).toBe(404);
  const listed=await request(app).get('/api/tasks?search=project&sort=title').set('Authorization','Bearer '+tokenA);
  expect(listed.status).toBe(200);expect(listed.body.data.tasks).toHaveLength(1);
  const status=await request(app).patch('/api/tasks/'+id+'/status').set('Authorization','Bearer '+tokenA).send({status:'completed'});
  expect(status.status).toBe(200);expect(status.body.data.status).toBe('completed');
  const subId=created.body.data.subtasks[0]._id;
  const sub=await request(app).patch('/api/tasks/'+id+'/subtasks/'+subId).set('Authorization','Bearer '+tokenA).send({completed:true});
  expect(sub.status).toBe(200);expect(sub.body.data.subtasks[0].completed).toBe(true);
  expect((await request(app).patch('/api/tasks/'+id).set('Authorization','Bearer '+tokenB).send({title:'stolen'})).status).toBe(404);
  expect((await request(app).delete('/api/tasks/'+id).set('Authorization','Bearer '+tokenB)).status).toBe(404);
});
test('dashboard and mock AI endpoints work',async()=>{
  const reg=await request(app).post('/api/auth/register').send({name:'Test',email:'test@example.com',password:'Strong123'});
  const token=reg.body.data.token,headers={Authorization:'Bearer '+token};
  await request(app).post('/api/tasks').set(headers).send({title:'Prepare interview',status:'completed',category:'study',priority:'urgent'});
  const stats=await request(app).get('/api/dashboard/stats').set(headers);
  expect(stats.status).toBe(200);expect(stats.body.data.totalTasks).toBe(1);expect(stats.body.data.completionPercentage).toBe(100);
  const ai=await request(app).post('/api/ai/generate-description').set(headers).send({title:'Prepare interview'});
  expect(ai.status).toBe(200);expect(ai.data).toBeUndefined();expect(ai.body.data.provider).toBe('mock');
  const breakdown=await request(app).post('/api/ai/breakdown-task').set(headers).send({title:'Build dashboard'});
  expect(breakdown.body.data.result.length).toBeGreaterThanOrEqual(4);
});
