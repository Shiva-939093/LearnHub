import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { wrap, fail } from '../utils/http.js';
export const auth = (...roles) => wrap(async (req, res, next) => {
  let id;
  try { ({ id } = jwt.verify(req.cookies.token, process.env.JWT_SECRET)); } catch { fail(401, 'Please log in'); }
  req.user = await User.findById(id);
  if (!req.user?.active) fail(401, 'Please log in');
  if (roles.length && !roles.includes(req.user.role)) fail(403, 'Not allowed');
  next();
});
