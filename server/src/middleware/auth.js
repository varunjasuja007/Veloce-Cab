import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const getJwtSecret = () => process.env.JWT_SECRET || 'veloce_super_secret_obsidian_key_2026';

export function signToken(userId) {
  return jwt.sign({ id: userId }, getJwtSecret(), { expiresIn: '7d' });
}

export async function protect(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Please sign in to continue.' });
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'Session expired. Please sign in again.' });
    }
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid authentication token.' });
  }
}

export async function optionalAuth(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, getJwtSecret());
      const user = await User.findById(decoded.id);
      if (user) req.user = user;
    } catch {
      // Proceed as guest when token is invalid
    }
  }
  next();
}
