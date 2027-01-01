import jwt from 'jsonwebtoken';
import { Course, Section, Lesson, Enrollment, Quiz, Review, User, Notification } from '../models/index.js';
import { wrap, fail } from '../utils/http.js';
const pick = b => Object.fromEntries(['title', 'description', 'category', 'level', 'price', 'objectives'].filter(k => b[k] !== undefined).map(k => [k, b[k]]));
const owned = async (req, id, adminOk) => {
  const c = await Course.findById(id);
  if (!c) fail(404, 'Course not found');
  if (!c.instructor.equals(req.user._id) && !(adminOk && req.user.role === 'admin')) fail(403, 'Not your course');
  return c;
};
const viewer = async req => {
  try { return await User.findById(jwt.verify(req.cookies.token, process.env.JWT_SECRET).id); } catch { return null; }
};
export const list = wrap(async (req, res) => res.json(await Course.find({ status: 'published' }).populate('instructor', 'name')));
export const detail = wrap(async (req, res) => {
  const c = await Course.findById(req.params.id);
  const u = await viewer(req);
  const manager = u && c && (u.role === 'admin' || c.instructor.equals(u._id));
  const enrolled = u && c && await Enrollment.findOne({ student: u._id, course: c._id });
  if (!c || (c.status !== 'published' && !(enrolled || manager))) fail(404, 'Course not found');
  const [sections, lessons, quizzes, reviews] = await Promise.all([
    Section.find({ course: c._id }).sort('order'), Lesson.find({ course: c._id }).lean(),
    enrolled || manager ? Quiz.find({ course: c._id }).select('-questions.answer') : [],
    Review.find({ course: c._id }).populate('student', 'name')]);
  if (!enrolled && !manager) lessons.forEach(l => { if (!l.preview) delete l.videoUrl; });
  res.json({ course: c, sections, lessons, quizzes, reviews, enrollment: enrolled });
});
export const create = wrap(async (req, res) => res.status(201).json(await Course.create({ ...pick(req.body), instructor: req.user._id })));
export const update = wrap(async (req, res) => {
  const c = await owned(req, req.params.id, true);
  c.set(pick(req.body));
  if (req.user.role !== 'admin') c.status = 'draft';
  res.json(await c.save());
});
export const remove = wrap(async (req, res) => {
  const c = await owned(req, req.params.id, true);
  if (c.status !== 'draft') fail(400, 'Only drafts can be deleted');
  await Promise.all([Section.deleteMany({ course: c._id }), Lesson.deleteMany({ course: c._id }), c.deleteOne()]);
  res.json({ ok: true });
});
export const submit = wrap(async (req, res) => {
  const c = await owned(req, req.params.id);
  if (c.status !== 'draft' && c.status !== 'rejected') fail(400, 'Only draft or rejected courses can be submitted');
  if (!(await Lesson.countDocuments({ course: c._id }))) fail(400, 'Add at least one lesson first');
  c.status = 'pending';
  res.json(await c.save());
});
export const decide = status => wrap(async (req, res) => {
  const c = await Course.findOneAndUpdate({ _id: req.params.id, status: 'pending' }, { status }, { new: true });
  if (!c) fail(404, 'No pending course');
  await Notification.create({ recipient: c.instructor, title: 'Course review', message: `${c.title} was ${status}` });
  res.json(c);
});
export const addSection = wrap(async (req, res) => {
  const c = await owned(req, req.params.courseId);
  res.status(201).json(await Section.create({ course: c._id, title: req.body.title, order: await Section.countDocuments({ course: c._id }) }));
});
export const addLesson = wrap(async (req, res) => {
  const s = await Section.findById(req.params.sectionId);
  if (!s) fail(404, 'Section not found');
  await owned(req, s.course);
  const { title, description, videoUrl, duration, preview } = req.body;
  res.status(201).json(await Lesson.create({ course: s.course, section: s._id, title, description, videoUrl, duration, preview }));
});
