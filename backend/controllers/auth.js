import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { wrap, fail } from '../utils/http.js';
const cookie = () => ({ httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
const safe = u => ({ _id: u._id, name: u.name, email: u.email, role: u.role });
const signIn = (res, u) => res.cookie('token', jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '1d' }), { ...cookie(), maxAge: 864e5 }).json(safe(u));
export const register = wrap(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || typeof password !== 'string' || password.length < 8) fail(400, 'Name, email and an 8+ character password are required');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(400, 'Invalid email address');
  signIn(res, await User.create({ name, email, password: await bcrypt.hash(password, 10), role: role === 'instructor' ? 'instructor' : 'student' }));
});
export const login = wrap(async (req, res) => {
  const u = await User.findOne({ email: String(req.body.email).toLowerCase() }).select('+password');
  if (!u?.active || !(await bcrypt.compare(String(req.body.password), u.password))) fail(401, 'Wrong email or password');
  signIn(res, u);
});
export const logout = (req, res) => res.clearCookie('token', cookie()).json({ ok: true });
export const me = (req, res) => res.json(safe(req.user));
