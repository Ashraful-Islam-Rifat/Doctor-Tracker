import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from './models.js';

export async function login(req, res) {
  const user = await User.findOne({ email: String(req.body?.email ?? '').toLowerCase() });
  const ok = user && (await bcrypt.compare(String(req.body?.password ?? ''), user.password));
  if (!ok) return res.status(401).json({ message: 'Wrong email or password' });
  res.json({ token: jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '8h' }) });
}

export function requireAuth(req, res, next) {
  try {
    jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Please sign in again' });
  }
}
