import express from 'express';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { config } from '../config.js';
import { verifyAdminLogin } from '../db.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many admin login attempts. Please wait 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// POST /api/admin/auth/login
router.post('/login', adminLoginLimiter, async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password required' });
    }

    const valid = await verifyAdminLogin(username, password);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    const token = jwt.sign(
      { role: 'admin', username: username.trim(), authenticatedAt: Date.now() },
      config.jwtSecret,
      { expiresIn: '7d' }
    );

    res.cookie('admin_session', token, {
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      token,
      message: 'Admin authenticated successfully',
      admin: { username: username.trim(), role: 'admin' },
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ success: false, message: 'Server error during admin login' });
  }
});

// POST /api/admin/auth/logout
router.post('/logout', (req, res) => {
  res.clearCookie('admin_session');
  res.json({ success: true, message: 'Admin logged out' });
});

// GET /api/admin/auth/session
router.get('/session', authenticateAdmin, (req, res) => {
  res.json({
    success: true,
    authenticated: true,
    admin: req.admin,
  });
});

export default router;

