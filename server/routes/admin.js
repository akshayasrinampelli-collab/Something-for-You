import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import {
  getBirthdayData,
  updateBirthdayData,
  getGuesses,
  getMessages,
  getSettings,
  updateSettings,
  setUserPassword,
  setAdminPassword,
} from '../db.js';
import { getAllVideos } from '../services/videoStorage.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { config } from '../config.js';

const router = express.Router();

// Ensure public/images and public/music directories exist
const imagesDir = path.join(config.rootDir, 'public/images');
const musicDir = path.join(config.rootDir, 'public/music');
if (!fs.existsSync(imagesDir)) fs.mkdirSync(imagesDir, { recursive: true });
if (!fs.existsSync(musicDir)) fs.mkdirSync(musicDir, { recursive: true });

// Multer storage for photos
const photoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, imagesDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const index = parseInt(req.body.index, 10);
    if (!isNaN(index) && index >= 0 && index < 30) {
      cb(null, `photo${index + 1}${ext}`);
    } else {
      cb(null, `photo_${Date.now()}${ext}`);
    }
  },
});

const uploadPhoto = multer({
  storage: photoStorage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error('Only JPEG, PNG, WebP, and GIF images are allowed'));
    }
    cb(null, true);
  },
});

// Multer storage for song and album cover
const songStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'song') {
      cb(null, musicDir);
    } else {
      cb(null, imagesDir);
    }
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (file.fieldname === 'song') {
      cb(null, `song${ext || '.mp3'}`);
    } else {
      cb(null, `cover${ext || '.jpg'}`);
    }
  },
});

const uploadSong = multer({
  storage: songStorage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'song') {
      const allowed = ['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/wav', 'audio/ogg'];
      const ext = path.extname(file.originalname).toLowerCase();
      if (!allowed.includes(file.mimetype) && !['.mp3', '.m4a', '.wav', '.ogg'].includes(ext)) {
        return cb(new Error('Only MP3, M4A, WAV, or OGG audio files are allowed'));
      }
    } else if (file.fieldname === 'cover') {
      const allowed = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowed.includes(file.mimetype)) {
        return cb(new Error('Album cover must be JPEG, PNG, or WebP'));
      }
    }
    cb(null, true);
  },
});

// Apply auth and requireAdmin to all admin routes
router.use(authenticate, requireAdmin);

// GET /api/admin/overview
router.get('/overview', async (req, res) => {
  try {
    const [birthdayData, guesses, messages, settings, videos] = await Promise.all([
      getBirthdayData(),
      getGuesses(),
      getMessages(),
      getSettings(),
      getAllVideos(),
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalGuesses: guesses.length,
          totalMessages: messages.length,
          totalPhotos: birthdayData.photos ? birthdayData.photos.length : 0,
          totalVideos: videos.length,
        },
        birthdayData,
        guesses,
        messages,
        videos,
        settings: {
          passwordHint: settings.passwordHint,
          hasCustomUserPassword: !!settings.userPasswordHash,
          hasCustomAdminPassword: !!settings.adminPasswordHash,
        },
      },
    });
  } catch (err) {
    console.error('Error loading admin overview:', err);
    res.status(500).json({ success: false, message: 'Failed to load admin overview' });
  }
});

// PUT /api/admin/birthday-data
router.put('/birthday-data', async (req, res) => {
  try {
    const updates = req.body;
    if (!updates || typeof updates !== 'object') {
      return res.status(400).json({ success: false, message: 'Invalid payload' });
    }

    const updated = await updateBirthdayData(updates);
    res.json({
      success: true,
      message: 'Birthday surprise content updated successfully! 💖',
      data: updated,
    });
  } catch (err) {
    console.error('Error updating birthday data:', err);
    res.status(500).json({ success: false, message: 'Failed to update birthday data' });
  }
});

// PUT /api/admin/passwords
router.put('/passwords', async (req, res) => {
  try {
    const { newUserPassword, newAdminPassword, newHint } = req.body;
    const results = {};

    if (newUserPassword && newUserPassword.trim()) {
      await setUserPassword(newUserPassword.trim());
      results.userPassword = 'User password updated';
    }

    if (newAdminPassword && newAdminPassword.trim()) {
      await setAdminPassword(newAdminPassword.trim());
      results.adminPassword = 'Admin password updated';
    }

    if (typeof newHint === 'string') {
      await updateSettings({ passwordHint: newHint.trim() });
      results.hint = 'Password hint updated';
    }

    res.json({
      success: true,
      message: 'Credentials & settings updated successfully!',
      details: results,
    });
  } catch (err) {
    console.error('Error updating passwords:', err);
    res.status(500).json({ success: false, message: 'Failed to update credentials' });
  }
});

// POST /api/admin/upload-photo - Upload / Replace photo at index
router.post('/upload-photo', uploadPhoto.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No photo file provided' });
    }

    const index = parseInt(req.body.index, 10);
    const caption = req.body.caption;
    const currentData = await getBirthdayData();
    const photos = Array.isArray(currentData.photos) ? [...currentData.photos] : [];

    const newPhotoUrl = `/images/${req.file.filename}`;

    if (!isNaN(index) && index >= 0 && index < photos.length) {
      photos[index] = {
        ...photos[index],
        src: newPhotoUrl,
        caption: typeof caption === 'string' && caption.trim() ? caption.trim() : photos[index].caption,
      };
    } else {
      photos.push({
        src: newPhotoUrl,
        caption: (caption && caption.trim()) || `Memory ${photos.length + 1}`,
      });
    }

    const updated = await updateBirthdayData({ photos });
    res.json({
      success: true,
      message: `Photo ${!isNaN(index) ? index + 1 : photos.length} uploaded successfully! 📸💖`,
      data: updated,
    });
  } catch (err) {
    console.error('Error uploading photo:', err);
    res.status(500).json({ success: false, message: err.message || 'Failed to upload photo' });
  }
});

// POST /api/admin/upload-song - Upload / Replace audio song & cover
router.post(
  '/upload-song',
  uploadSong.fields([
    { name: 'song', maxCount: 1 },
    { name: 'cover', maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const songFile = req.files?.song?.[0];
      const coverFile = req.files?.cover?.[0];
      const { title, artist } = req.body;

      const currentData = await getBirthdayData();
      const currentSong = currentData.song || {};

      const updatedSong = {
        title: (title && title.trim()) || currentSong.title || 'Special Song For You',
        artist: (artist && artist.trim()) || currentSong.artist || 'Special Artist',
        src: songFile ? `/music/${songFile.filename}` : currentSong.src,
        cover: coverFile ? `/images/${coverFile.filename}` : currentSong.cover,
      };

      const updated = await updateBirthdayData({ song: updatedSong });
      res.json({
        success: true,
        message: 'Song & cover image updated successfully! 🎶💖',
        data: updated,
      });
    } catch (err) {
      console.error('Error uploading song:', err);
      res.status(500).json({ success: false, message: err.message || 'Failed to upload song' });
    }
  }
);

export default router;

