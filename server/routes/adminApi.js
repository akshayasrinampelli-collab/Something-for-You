import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import {
  getBirthdayContent,
  updateBirthdayContent,
  getPhotos,
  getPhotoById,
  createPhoto,
  updatePhoto,
  deletePhoto,
  reorderPhotos,
  supabase,
} from '../db.js';
import { authenticateAdmin } from '../middleware/auth.js';
import { config } from '../config.js';

const router = express.Router();

// Apply admin authentication to all routes in this router
router.use(authenticateAdmin);

// Storage configuration for photos
const imagesDir = path.join(config.rootDir, 'public/images');
if (!fs.existsSync(imagesDir)) fs.mkdirSync(imagesDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, imagesDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
      const clean = `memory_${Date.now()}_${Math.random().toString(36).substring(2, 6)}${ext}`;
      cb(null, clean);
    },
  }),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB max
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic'];
    if (!allowed.includes(file.mimetype)) {
      const ext = path.extname(file.originalname).toLowerCase();
      if (!['.jpg', '.jpeg', '.png', '.webp', '.gif', '.heic'].includes(ext)) {
        return cb(new Error('Only JPEG, PNG, WebP, and GIF images are supported.'));
      }
    }
    cb(null, true);
  },
});

// GET /api/admin/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const [content, allPhotos] = await Promise.all([
      getBirthdayContent(),
      getPhotos(false), // get all photos including drafts
    ]);

    const publishedCount = allPhotos.filter((p) => p.is_published).length;
    const unpublishedCount = allPhotos.length - publishedCount;

    res.json({
      success: true,
      data: {
        stats: {
          totalPhotos: allPhotos.length,
          publishedPhotos: publishedCount,
          unpublishedPhotos: unpublishedCount,
        },
        content,
        photos: allPhotos,
      },
    });
  } catch (err) {
    console.error('Error loading admin dashboard:', err);
    res.status(500).json({ success: false, message: 'Failed to load dashboard data' });
  }
});

// PUT /api/admin/birthday-content
router.put('/birthday-content', async (req, res) => {
  try {
    const updates = req.body;
    if (!updates || typeof updates !== 'object') {
      return res.status(400).json({ success: false, message: 'Invalid content payload' });
    }

    const updated = await updateBirthdayContent(updates);
    res.json({
      success: true,
      message: 'Birthday content saved with love ❤️',
      data: updated,
    });
  } catch (err) {
    console.error('Error saving birthday content:', err);
    res.status(500).json({ success: false, message: 'Failed to save birthday content' });
  }
});

// POST /api/admin/photos - Upload new photo
router.post('/photos', upload.single('image'), async (req, res) => {
  try {
    const { title, caption, display_order, is_published, image_url } = req.body;
    let finalImageUrl = image_url || '';

    if (req.file) {
      finalImageUrl = `/images/${req.file.filename}`;
    }

    if (!finalImageUrl) {
      return res.status(400).json({ success: false, message: 'Photo image file or URL required' });
    }

    const newPhoto = await createPhoto({
      image_url: finalImageUrl,
      title: title || '',
      caption: caption || '',
      display_order: display_order !== undefined ? parseInt(display_order, 10) : undefined,
      is_published: is_published !== 'false' && is_published !== false,
    });

    res.json({
      success: true,
      message: 'Photo added to our memories! 📸❤️',
      data: newPhoto,
    });
  } catch (err) {
    console.error('Error creating photo:', err);
    res.status(500).json({ success: false, message: err.message || 'Failed to add photo' });
  }
});

// PUT /api/admin/photos/reorder - Reorder photos
router.put('/photos/reorder', async (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ success: false, message: 'orderedIds array required' });
    }
    await reorderPhotos(orderedIds);
    res.json({ success: true, message: 'Photo memories reordered successfully! ✨' });
  } catch (err) {
    console.error('Error reordering photos:', err);
    res.status(500).json({ success: false, message: 'Failed to reorder photos' });
  }
});

// PUT /api/admin/photos/:id - Edit photo details or replace image
router.put('/photos/:id', upload.single('image'), async (req, res) => {
  try {
    const { title, caption, display_order, is_published } = req.body;
    const updates = {};

    if (title !== undefined) updates.title = title;
    if (caption !== undefined) updates.caption = caption;
    if (display_order !== undefined) updates.display_order = parseInt(display_order, 10);
    if (is_published !== undefined) updates.is_published = is_published === 'true' || is_published === true;

    if (req.file) {
      updates.image_url = `/images/${req.file.filename}`;
    }

    const updated = await updatePhoto(req.params.id, updates);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Photo not found' });
    }

    res.json({
      success: true,
      message: 'Photo memory updated! 📸',
      data: updated,
    });
  } catch (err) {
    console.error('Error updating photo:', err);
    res.status(500).json({ success: false, message: 'Failed to update photo' });
  }
});

// DELETE /api/admin/photos/:id - Delete photo
router.delete('/photos/:id', async (req, res) => {
  try {
    const ok = await deletePhoto(req.params.id);
    if (!ok) {
      return res.status(404).json({ success: false, message: 'Photo not found' });
    }
    res.json({ success: true, message: 'Photo removed from memories.' });
  } catch (err) {
    console.error('Error deleting photo:', err);
    res.status(500).json({ success: false, message: 'Failed to delete photo' });
  }
});

export default router;

