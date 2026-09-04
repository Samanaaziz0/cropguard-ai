/**
 * Auth primitives — password hashing + signed session tokens.
 *
 * Built on Node's native crypto (no extra dependencies):
 *  - Passwords: scrypt with a per-user random salt, timing-safe comparison
 *  - Tokens: JWT-style `payload.signature` strings signed with HMAC-SHA256
 */
import crypto from 'crypto';
import User from '../models/User.js';

const SECRET = process.env.AUTH_SECRET || 'cropguard-dev-secret-change-in-prod';
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(String(password), salt, 64).toString('hex');
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(candidate, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function signToken(userId) {
  const payload = Buffer.from(
    JSON.stringify({ userId: String(userId), exp: Date.now() + TOKEN_TTL_MS })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyToken(token) {
  const [payload, sig] = String(token || '').split('.');
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (!data.userId || Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

// Public shape returned to the client (never the hash)
export function formatUser(u) {
  return {
    id: u._id,
    farmerName: u.farmerName,
    cnic: u.cnic,
    phoneNumber: u.phoneNumber,
    createdAt: u.createdAt,
  };
}

export async function findUserByCnic(cnicDigits) {
  return User.findOne({ cnic: cnicDigits });
}
