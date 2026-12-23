import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from './models.js';
import { login, requireAuth } from './auth.js';
import { router } from './routes.js';

const { MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, CLIENT_URL, PORT = 5000 } = process.env;
if (!MONGODB_URI || !JWT_SECRET) throw new Error('Set MONGODB_URI and JWT_SECRET');

const app = express();
app.use(cors({ origin: CLIENT_URL }), express.json({ limit: '10kb' }));
app.post('/api/auth/login', login);
app.use('/api', requireAuth, router);
app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ message: 'That email is already in use' });
  if (['ValidationError', 'CastError'].includes(err.name)) return res.status(400).json({ message: err.message });
  console.error(err);
  res.status(err.status || 500).json({ message: 'Something went wrong on the server' });
});

await mongoose.connect(MONGODB_URI);
if (ADMIN_EMAIL && ADMIN_PASSWORD && !(await User.exists({})))
  await User.create({ email: ADMIN_EMAIL, password: await bcrypt.hash(ADMIN_PASSWORD, 12) });
app.listen(PORT, () => console.log(`API on port ${PORT}`));
