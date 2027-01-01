import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import * as M from '../models/index.js';
await connectDB();
for (const m of Object.values(M)) { await m.deleteMany(); await m.syncIndexes(); }
const [, teacher, student] = await Promise.all(['admin', 'instructor', 'student'].map(async role => {
  const pass = role[0].toUpperCase() + role.slice(1) + '@123';
  return M.User.create({ name: 'Demo ' + role, email: `${role}@learnhub.local`, role, password: await bcrypt.hash(pass, 10) });
}));
for (const [i, title] of ['JavaScript Basics', 'React from Scratch', 'Node and Express APIs'].entries()) {
  const course = await M.Course.create({ title, description: `A practical introduction: ${title}.`, category: 'Web', instructor: teacher._id, status: 'published' });
  const section = await M.Section.create({ course: course._id, title: 'Getting started', order: 0 });
  await M.Lesson.insertMany(['Introduction', 'First exercise'].map(t => ({ course: course._id, section: section._id, title: t, description: t + ' for ' + title, preview: t === 'Introduction' })));
  if (!i) {
    await M.Quiz.create({ course: course._id, title: 'Quick check', questions: [{ prompt: 'Which keyword declares a constant?', options: ['var', 'const', 'let'], answer: 1 }, { prompt: 'typeof [] returns?', options: ['array', 'object'], answer: 1 }] });
    await M.Enrollment.create({ student: student._id, course: course._id });
  }
}
console.log('Seeded');
await mongoose.disconnect();
