import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = name => ({ type: Schema.Types.ObjectId, ref: name, required: true });
const text = { type: String, required: true, trim: true };
const make = (name, fields, unique) => {
  const s = new Schema(fields, { timestamps: true });
  if (unique) s.index(unique, { unique: true });
  return model(name, s);
};
export const User = make('User', { name: text, email: { ...text, lowercase: true, unique: true }, password: { type: String, required: true, select: false }, role: { type: String, enum: ['student', 'instructor', 'admin'], default: 'student' }, active: { type: Boolean, default: true } });
export const Course = make('Course', { title: text, description: text, instructor: ref('User'), category: String, level: { type: String, default: 'Beginner' }, price: { type: Number, default: 0, min: 0 }, status: { type: String, enum: ['draft', 'pending', 'published', 'rejected'], default: 'draft' }, objectives: [String] });
export const Section = make('Section', { course: ref('Course'), title: text, order: Number });
export const Lesson = make('Lesson', { course: ref('Course'), section: ref('Section'), title: text, description: String, videoUrl: String, duration: Number, preview: Boolean });
export const Enrollment = make('Enrollment', { student: ref('User'), course: ref('Course'), completed: [{ type: Schema.Types.ObjectId, ref: 'Lesson' }], progress: { type: Number, default: 0 } }, { student: 1, course: 1 });
export const Quiz = make('Quiz', { course: ref('Course'), title: text, questions: [{ prompt: String, options: [String], answer: Number }] });
export const QuizAttempt = make('QuizAttempt', { student: ref('User'), quiz: ref('Quiz'), answers: [Number], score: Number });
export const Review = make('Review', { student: ref('User'), course: ref('Course'), rating: { type: Number, min: 1, max: 5, required: true }, comment: String }, { student: 1, course: 1 });
export const Notification = make('Notification', { recipient: ref('User'), title: String, message: String, read: { type: Boolean, default: false } });
export const Certificate = make('Certificate', { student: ref('User'), course: ref('Course'), certificateId: { type: String, unique: true } }, { student: 1, course: 1 });
