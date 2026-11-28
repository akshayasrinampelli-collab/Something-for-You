import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { config } from './config.js';

import authRoutes from './routes/auth.js';
import birthdayRoutes from './routes/birthday.js';
import contentRoutes from './routes/content.js';
import videosRoutes from './routes/videos.js';
import messagesRoutes from './routes/messages.js';
import guessRoutes from './routes/guess.js';
import adminAuthRoutes from './routes/adminAuth.js';
import adminApiRoutes from './routes/adminApi.js';
import adminRoutes from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middlewares
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health / Status endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    project: 'A Little World Made Just for Chinnayaa ❤️',
    timestamp: new Date().toISOString(),
  });
});

// Authentication routes
app.use('/api/auth', authRoutes);

// Public & Protected Birthday Content APIs
app.use('/api/birthday-data', birthdayRoutes);
app.use('/api/videos', videosRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/guess', guessRoutes);
app.use('/api', contentRoutes); // /api/birthday-content, /api/photos

// Admin APIs
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin', adminApiRoutes);

// Static assets from public folder (photos, videos, music)
const publicDir = path.join(config.rootDir, 'public');
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
}

// In production, serve the built Vite frontend
const distDir = path.join(config.rootDir, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ success: false, message: 'API endpoint not found' });
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ success: false, message: 'API endpoint not found' });
    }
    res.send(`
      <div style="font-family:sans-serif;text-align:center;padding:50px;">
        <h2>❤️ A Little World Made Just for Chinnayaa Backend is Running!</h2>
        <p>Vite Frontend is running on <a href="http://localhost:5173">http://localhost:5173</a></p>
      </div>
    `);
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'An unexpected error occurred.',
  });
});

const server = app.listen(config.port, () => {
  console.log(`❤️ Chinnayaa Birthday Server running on http://localhost:${config.port}`);
});

export default app;
