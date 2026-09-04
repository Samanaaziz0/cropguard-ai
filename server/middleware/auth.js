import User from '../models/User.js';
import { verifyToken } from '../services/authService.js';

/**
 * Bearer-token guard for protected routes.
 * Attaches the authenticated account to req.user, or responds 401.
 */
export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    const data = verifyToken(token);
    if (!data) {
      return res.status(401).json({ error: 'Session expired — please log in again' });
    }
    const user = await User.findById(data.userId);
    if (!user) {
      return res.status(401).json({ error: 'Account not found' });
    }
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid session' });
  }
}
