import express from 'express';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { config } from '../config.js';
import { verifyVisitorPassword, getSettings } from '../db.js';
import { authenticateVisitor } from '../middleware/auth.js';

const router = express.Router();

// Rate limiter for visitor login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 20, // 20 attempts
  message: {
    success: false,
    message: 'Too many tries, sweetheart. Please take a breath and try again in a few moments ❤️',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// POST /api/auth/login
router.post('/login', loginLimiter, async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Please enter your secret password ❤️',
      });
    }

    const isValid = await verifyVisitorPassword(password);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: "Oops, that's not quite it. Try again, my love 🥺❤️",
      });
    }

    const token = jwt.sign(
      { role: 'visitor', user: 'Chinnayaa', authenticatedAt: Date.now() },
      config.jwtSecret,
      { expiresIn: '30d' }
    );

    // Set HTTP-only cookie
    res.cookie('chinnayaa_session', token, {
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    res.json({
      success: true,
      token,
      message: 'Welcome in, My Chinnayaa! 🎂❤️',
      user: { name: 'Chinnayaa', role: 'visitor' },
    });
  } catch (err) {
    console.error('Visitor login error:', err);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  res.clearCookie('chinnayaa_session');
  res.json({ success: true, message: 'Logged out successfully' });
});

// GET /api/auth/session
router.get('/session', authenticateVisitor, (req, res) => {
  res.json({
    success: true,
    authenticated: true,
    user: req.user,
  });
});

export default router;

