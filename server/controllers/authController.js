import User from '../models/User.js';
import Field from '../models/Field.js';
import {
  hashPassword,
  verifyPassword,
  signToken,
  formatUser,
  findUserByCnic,
} from '../services/authService.js';

// Accepts 0300XXXXXXX / 923XXXXXXXXX / +923XXXXXXXXX / 3XXXXXXXXX → +92XXXXXXXXXX
function normalizePkPhone(raw) {
  const digits = String(raw || '').replace(/[\s\-()]/g, '');
  if (/^\+92[0-9]{10}$/.test(digits)) return digits;
  if (/^92[0-9]{10}$/.test(digits)) return `+${digits}`;
  if (/^0[0-9]{10}$/.test(digits)) return `+92${digits.slice(1)}`;
  if (/^3[0-9]{9}$/.test(digits)) return `+92${digits}`;
  return null;
}

// POST /api/auth/signup — create a farmer account
export async function signup(req, res) {
  try {
    const { farmerName, cnic, phoneNumber, password } = req.body || {};

    if (!farmerName || farmerName.trim().length < 3) {
      return res.status(400).json({ error: 'Please enter your full name (at least 3 characters)' });
    }

    const cnicDigits = String(cnic || '').replace(/\D/g, '');
    if (cnicDigits.length !== 13) {
      return res.status(400).json({ error: 'CNIC must be exactly 13 digits (e.g. 35202-1234567-1)' });
    }

    const phone = normalizePkPhone(phoneNumber);
    if (!phone) {
      return res.status(400).json({
        error: 'Enter a valid Pakistani mobile number (e.g. 0300 1234567 or +923001234567)',
      });
    }

    if (!password || String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const existing = await findUserByCnic(cnicDigits);
    if (existing) {
      return res.status(409).json({ error: 'An account with this CNIC already exists — try logging in instead' });
    }

    const user = await User.create({
      farmerName: farmerName.trim(),
      cnic: cnicDigits,
      phoneNumber: phone,
      passwordHash: hashPassword(password),
    });

    res.status(201).json({ token: signToken(user._id), user: formatUser(user) });
  } catch (err) {
    // Duplicate-key race on the unique CNIC index
    if (err.code === 11000) {
      return res.status(409).json({ error: 'An account with this CNIC already exists — try logging in instead' });
    }
    res.status(500).json({ error: err.message });
  }
}

// POST /api/auth/login — CNIC + password
export async function login(req, res) {
  try {
    const { cnic, password } = req.body || {};
    const cnicDigits = String(cnic || '').replace(/\D/g, '');

    const user = await findUserByCnic(cnicDigits);
    if (!user) {
      return res.status(401).json({ error: 'No account found with this CNIC — create one first' });
    }
    if (!verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Incorrect password — please try again' });
    }

    res.json({ token: signToken(user._id), user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET /api/auth/me — validate session, return the account + field count
export async function me(req, res) {
  try {
    const fieldCount = await Field.countDocuments({ owner: req.user._id });
    res.json({ user: formatUser(req.user), fieldCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
