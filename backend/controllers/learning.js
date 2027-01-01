import { randomUUID } from 'crypto';
import { Course, Lesson, Enrollment, Quiz, QuizAttempt, Review, Certificate, User } from '../models/index.js';
import { wrap, fail } from '../utils/http.js';
const enrolled = async (req, course) => (await Enrollment.findOne({ student: req.user._id, course })) || fail(403, 'Enroll first');
export const enroll = wrap(async (req, res) => {
  const c = await Course.findOne({ _id: req.params.courseId, status: 'published' });
  if (!c) fail(404, 'Course not found');
  if (c.price > 0) fail(402, 'Demo checkout: paid enrollment is not enabled');
  res.status(201).json(await Enrollment.create({ student: req.user._id, course: c._id }));
});
export const myCourses = wrap(async (req, res) => res.json(await Enrollment.find({ student: req.user._id }).populate('course')));
export const complete = wrap(async (req, res) => {
  const l = await Lesson.findById(req.params.lessonId);
  if (!l) fail(404, 'Lesson not found');
  const e = await enrolled(req, l.course);
  e.completed.addToSet(l._id);
  const total = await Lesson.countDocuments({ course: l.course });
  e.progress = Math.round(e.completed.length / total * 100);
  await e.save();
  if (e.progress === 100) await Certificate.updateOne({ student: req.user._id, course: l.course }, { $setOnInsert: { certificateId: randomUUID() } }, { upsert: true });
  res.json(e);
});
export const attempt = wrap(async (req, res) => {
  const q = await Quiz.findById(req.params.id);
  if (!q) fail(404, 'Quiz not found');
  await enrolled(req, q.course);
  const answers = Array.isArray(req.body.answers) ? req.body.answers : [];
  const score = q.questions.filter((x, i) => x.answer === answers[i]).length;
  await QuizAttempt.create({ student: req.user._id, quiz: q._id, answers, score });
  res.json({ score, total: q.questions.length });
});
export const review = wrap(async (req, res) => {
  await enrolled(req, req.params.courseId);
  res.status(201).json(await Review.create({ student: req.user._id, course: req.params.courseId, rating: req.body.rating, comment: req.body.comment }));
});
export const certificates = wrap(async (req, res) => res.json(await Certificate.find({ student: req.user._id }).populate('course', 'title')));
export const adminSummary = wrap(async (req, res) => res.json({ users: await User.countDocuments(), courses: await Course.countDocuments(), enrollments: await Enrollment.countDocuments() }));
export const users = wrap(async (req, res) => res.json(await User.find()));
export const pending = wrap(async (req, res) => res.json(await Course.find({ status: 'pending' })));
export const instructorSummary = wrap(async (req, res) => {
  const courses = await Course.find({ instructor: req.user._id });
  const students = await Enrollment.find({ course: { $in: courses.map(c => c._id) } }).populate('student', 'name email').populate('course', 'title');
  res.json({ courses, students });
});
export const studentSummary = wrap(async (req, res) => res.json({ enrollments: await Enrollment.countDocuments({ student: req.user._id }), certificates: await Certificate.countDocuments({ student: req.user._id }) }));
