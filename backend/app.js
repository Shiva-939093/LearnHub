import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import routes from './routes/index.js';
const app = express();
app.use(helmet(), cors({ origin: process.env.CLIENT_URL, credentials: true }), express.json(), cookieParser());
app.use('/api/auth/login', rateLimit({ windowMs: 9e5, limit: 30 }));
app.use('/api', routes);
app.use((err, req, res, next) => {
  const status = err.status || (err.code === 11000 ? 409 : ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500);
  res.status(status).json({ message: err.code === 11000 ? 'Already exists' : status === 500 ? 'Server error' : err.message });
});
export default app;
