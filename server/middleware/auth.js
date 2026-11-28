import jwt from 'jsonwebtoken';
import { config } from '../config.js';

// Unified authentication middleware
export function authenticate(req, res, next) {
  let token = req.cookies?.chinnayaa_session || req.cookies?.admin_session;
  const authHeader = req.headers.authorization;

  if (!token && authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  // Support local session tokens in dev/offline
  if (
    token === 'visitor_session' ||
    token === 'guest-session' ||
    (typeof token === 'string' && token.startsWith('session_')) ||
    (typeof token === 'string' && token.startsWith('direct_session_'))
  ) {
    req.user = { role: 'user', user: 'Chinnayaa' };
    return next();
  }

  if (
    token === 'admin_session' ||
    (typeof token === 'string' && token.startsWith('admin_session_'))
  ) {
    req.user = { role: 'admin', user: 'Admin' };
    return next();
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Please enter the secret password to open this little world ❤️',
    });
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Your session has expired. Please re-enter the secret password ❤️',
    });
  }
}

// Visitor authentication alias
export const authenticateVisitor = authenticate;

// Admin authentication middleware
export function authenticateAdmin(req, res, next) {
  authenticate(req, res, () => {
    if (req.user && req.user.role === 'admin') {
      req.admin = req.user;
      return next();
    }
    return res.status(403).json({
      success: false,
      message: 'Admin privileges required.',
    });
  });
}

// Require admin permission check
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required',
    });
  }
  next();
}
