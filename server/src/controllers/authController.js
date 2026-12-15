import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError, asyncHandler } from '../utils/errors.js';

const signToken = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
const safeUser = u => ({ id:u._id, name:u.name, email:u.email, createdAt:u.createdAt, updatedAt:u.updatedAt });

export const register = asyncHandler(async (req,res) => {
  const { name,email,password } = req.body;
  if (!name || !email || !password) throw new AppError('Name, email and password are required',400);
  if (password.length < 8) throw new AppError('Password must be at least 8 characters',400);
  if (await User.findOne({ email:email.toLowerCase().trim() })) throw new AppError('Email is already registered',409);
  const user = await User.create({ name:name.trim(), email:email.toLowerCase().trim(), password });
  res.status(201).json({ success:true, message:'Registration successful', data:{ user:safeUser(user), token:signToken(user._id) } });
});
export const login = asyncHandler(async (req,res) => {
  const { email,password } = req.body;
  const user = await User.findOne({ email:(email||'').toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password||''))) throw new AppError('Invalid email or password',401);
  res.json({ success:true, message:'Login successful', data:{ user:safeUser(user), token:signToken(user._id) } });
});
export const me = asyncHandler(async (req,res) => res.json({ success:true, message:'Profile loaded', data:safeUser(req.user) }));
export const profile = asyncHandler(async (req,res) => {
  const { name } = req.body;
  if (!name?.trim()) throw new AppError('Name is required',400);
  req.user.name = name.trim();
  await req.user.save();
  res.json({ success:true, message:'Profile updated', data:safeUser(req.user) });
});
export const changePassword = asyncHandler(async (req,res) => {
  const { currentPassword,newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 8) throw new AppError('Valid current and new passwords are required',400);
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) throw new AppError('Current password is incorrect',400);
  user.password = newPassword;
  await user.save();
  res.json({ success:true, message:'Password changed', data:null });
});
