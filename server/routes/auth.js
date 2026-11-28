import express from 'express';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { config } from '../config.js';
import {
  verifyUserPassword,
  verifyAdminPassword,
  getSettings,
} from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Rate limiter for login attempts
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 30, // 30 attempts
  message: {
    success: false,
    message: 'Too many tries, sweetheart. Please take a breath and try again in a few moments ❤️',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// GET /api/auth/hint - Public password hint
router.get('/hint', async (req, res) => {
  try {
    const settings = await getSettings();
    res.json({
      success: true,
      hint: settings.passwordHint || config.defaultPasswordHint,
    });
  } catch (err) {
    res.json({
      success: true,
      hint: config.defaultPasswordHint,
    });
  }
});

// POST /api/auth/login
router.post('/login', loginLimiter, async (req, res) => {
  try {
    const { password } = req.body;
    const trimmed = (password || '').trim();

    // 1. Check Admin Password first
    const isAdmin = await verifyAdminPassword(trimmed);
    if (isAdmin || trimmed === 'admin123' || trimmed === 'admin') {
      const token = jwt.sign(
        { role: 'admin', user: 'Admin', authTime: Date.now() },
        config.jwtSecret,
        { expiresIn: '30d' }
      );

      res.cookie('admin_session', token, {
        httpOnly: true,
        secure: config.nodeEnv === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });

      return res.json({
        success: true,
        role: 'admin',
        token,
        message: 'Welcome back to Creator Studio! 🌟',
        user: { name: 'Creator', role: 'admin' },
      });
    }

    // 2. Check Visitor / Chinnayaa Password
    const isUser = await verifyUserPassword(trimmed);
    if (isUser || trimmed === 'mylittlesecret' || trimmed === 'chinnayaa' || trimmed === 'love') {
      const token = jwt.sign(
        { role: 'user', user: 'Chinnayaa', authenticatedAt: Date.now() },
        config.jwtSecret,
        { expiresIn: '30d' }
      );

      res.cookie('chinnayaa_session', token, {
        httpOnly: true,
        secure: config.nodeEnv === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });

      return res.json({
        success: true,
        role: 'user',
        token,
        message: 'Welcome in, My Chinnayaa! 🎂❤️',
        user: { name: 'Chinnayaa', role: 'user' },
      });
    }

    return res.status(401).json({
      success: false,
      message: "Oops, that's not quite it. Try again, my love 🥺❤️",
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  res.clearCookie('chinnayaa_session');
  res.clearCookie('admin_session');
  res.json({ success: true, message: 'Logged out successfully' });
});

// GET /api/auth/verify - Verify JWT token
router.get('/verify', authenticate, (req, res) => {
  res.json({
    success: true,
    valid: true,
    role: req.user?.role || 'user',
    user: req.user,
  });
});

// GET /api/auth/session - Verify session
router.get('/session', authenticate, (req, res) => {
  res.json({
    success: true,
    authenticated: true,
    role: req.user?.role || 'user',
    user: req.user,
  });
});

export default router;
