import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import {
  getAllVideos,
  getVideoById,
  createVideo,
  updateVideo,
  deleteVideo,
  setFeatured,
  togglePublish,
  reorderVideos,
  uploadToStorage,
  deleteFromStorage,
} from '../services/videoStorage.js';
import { config } from '../config.js';

const router = express.Router();

// Configure Multer memory storage for uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100 MB max for video
  },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'video') {
      const allowed = ['video/mp4', 'video/webm', 'video/quicktime'];
      const ext = path.extname(file.originalname).toLowerCase();
      if (!allowed.includes(file.mimetype) && !['.mp4', '.webm', '.mov'].includes(ext)) {
        return cb(new Error('Invalid video format. Supported formats: MP4, WebM, and MOV!'));
      }
    } else if (file.fieldname === 'thumbnail') {
      const allowed = ['image/jpeg', 'image/png', 'image/webp'];
      const ext = path.extname(file.originalname).toLowerCase();
      if (!allowed.includes(file.mimetype) && !['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
        return cb(new Error('Invalid thumbnail format. Supported formats: JPEG, PNG, and WebP!'));
      }
    }
    cb(null, true);
  },
});

// GET /api/videos - Protected: Accessible to authenticated visitors
router.get('/', authenticate, async (req, res) => {
  try {
    const isAdmin = req.user && req.user.role === 'admin';
    const showAll = isAdmin && req.query.all === 'true';
    const list = await getAllVideos(!showAll);
    res.json({
      success: true,
      data: list,
    });
  } catch (err) {
    console.error('Error fetching videos:', err);
    res.status(500).json({ success: false, message: 'Failed to load video memories' });
  }
});

// GET /api/videos/file/:filename - Protected streaming with HTTP 206 Partial Content
router.get('/file/:filename', authenticate, (req, res) => {
  const filename = path.basename(req.params.filename);
  const filePath = path.join(config.uploadDir, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, message: 'Video file not found' });
  }

  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const range = req.headers.range;

  const ext = path.extname(filename).toLowerCase();
  const contentType =
    ext === '.webm'
      ? 'video/webm'
      : ext === '.mov'
      ? 'video/quicktime'
      : ext === '.mp4'
      ? 'video/mp4'
      : ext === '.png'
      ? 'image/png'
      : ext === '.webp'
      ? 'image/webp'
      : 'image/jpeg';

  if (range && contentType.startsWith('video/')) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
    const chunksize = end - start + 1;
    const file = fs.createReadStream(filePath, { start, end });
    const head = {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunksize,
      'Content-Type': contentType,
    };
    res.writeHead(206, head);
    file.pipe(res);
  } else {
    const head = {
      'Content-Length': fileSize,
      'Content-Type': contentType,
    };
    res.writeHead(200, head);
    fs.createReadStream(filePath).pipe(res);
  }
});

// POST /api/videos/upload - Admin only: Upload new video
router.post(
  '/upload',
  authenticate,
  requireAdmin,
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const {
        title,
        description,
        caption,
        video_date,
        duration,
        is_featured,
        is_published,
        display_order,
      } = req.body;
      const videoFile = req.files?.video?.[0];
      const thumbFile = req.files?.thumbnail?.[0];

      if (!videoFile && !req.body.video_url) {
        return res.status(400).json({
          success: false,
          message: 'Video file or video URL is required',
        });
      }

      let videoUrl = req.body.video_url || '';
      let storagePath = null;
      let mimeType = 'video/mp4';
      let sizeBytes = 0;

      if (videoFile) {
        mimeType = videoFile.mimetype;
        sizeBytes = videoFile.size;
        const uploadRes = await uploadToStorage(
          videoFile.buffer,
          videoFile.originalname,
          videoFile.mimetype,
          'videos'
        );
        videoUrl = uploadRes.url;
        storagePath = uploadRes.storagePath;
      }

      let thumbnailUrl = req.body.thumbnail_url || '';
      let thumbnailPath = null;

      if (thumbFile) {
        const thumbRes = await uploadToStorage(
          thumbFile.buffer,
          thumbFile.originalname,
          thumbFile.mimetype,
          'thumbnails'
        );
        thumbnailUrl = thumbRes.url;
        thumbnailPath = thumbRes.storagePath;
      }

      const created = await createVideo({
        title: title || 'Untitled Birthday Memory',
        description: description || '',
        caption: caption || '',
        video_date: video_date || '',
        video_url: videoUrl,
        storage_path: storagePath,
        thumbnail_url: thumbnailUrl,
        thumbnail_path: thumbnailPath,
        duration: duration || '0:45',
        mime_type: mimeType,
        size_bytes: sizeBytes,
        is_featured: is_featured === 'true' || is_featured === true,
        is_published: is_published !== 'false' && is_published !== false,
        display_order: parseInt(display_order, 10) || 0,
      });

      res.json({
        success: true,
        message: 'Video memory uploaded & saved successfully! 🎬💖',
        data: created,
      });
    } catch (err) {
      console.error('Video upload error:', err);
      res.status(500).json({
        success: false,
        message: err.message || 'Failed to upload video memory',
      });
    }
  }
);

// PUT /api/videos/:id - Admin only: Edit metadata
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const {
      title,
      description,
      caption,
      video_date,
      duration,
      is_featured,
      is_published,
      display_order,
    } = req.body;
    const updated = await updateVideo(req.params.id, {
      title,
      description,
      caption,
      video_date,
      duration,
      is_featured,
      is_published,
      display_order: display_order !== undefined ? parseInt(display_order, 10) : undefined,
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    res.json({
      success: true,
      message: 'Video memory details updated! 🎬',
      data: updated,
    });
  } catch (err) {
    console.error('Error updating video:', err);
    res.status(500).json({ success: false, message: 'Failed to update video' });
  }
});

// POST /api/videos/:id/replace - Admin only: Replace video or thumbnail
router.post(
  '/:id/replace',
  authenticate,
  requireAdmin,
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const current = await getVideoById(req.params.id);
      if (!current) {
        return res.status(404).json({ success: false, message: 'Video not found' });
      }

      const videoFile = req.files?.video?.[0];
      const thumbFile = req.files?.thumbnail?.[0];
      const updates = {};

      if (videoFile) {
        if (current.storage_path) await deleteFromStorage(current.storage_path);
        const vRes = await uploadToStorage(
          videoFile.buffer,
          videoFile.originalname,
          videoFile.mimetype,
          'videos'
        );
        updates.video_url = vRes.url;
        updates.storage_path = vRes.storagePath;
        updates.mime_type = videoFile.mimetype;
        updates.size_bytes = videoFile.size;
      }

      if (thumbFile) {
        if (current.thumbnail_path) await deleteFromStorage(current.thumbnail_path);
        const tRes = await uploadToStorage(
          thumbFile.buffer,
          thumbFile.originalname,
          thumbFile.mimetype,
          'thumbnails'
        );
        updates.thumbnail_url = tRes.url;
        updates.thumbnail_path = tRes.storagePath;
      }

      const updated = await updateVideo(req.params.id, updates);
      res.json({
        success: true,
        message: 'Video files replaced successfully! 🎬',
        data: updated,
      });
    } catch (err) {
      console.error('Replace error:', err);
      res.status(500).json({ success: false, message: 'Failed to replace video files' });
    }
  }
);

// PUT /api/videos/:id/featured - Admin only: Set featured video
router.put('/:id/featured', authenticate, requireAdmin, async (req, res) => {
  try {
    const updated = await setFeatured(req.params.id);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }
    res.json({
      success: true,
      message: 'Featured birthday video selected! 🌟',
      data: updated,
    });
  } catch (err) {
    console.error('Error setting featured video:', err);
    res.status(500).json({ success: false, message: 'Failed to set featured video' });
  }
});

// PUT /api/videos/:id/publish - Admin only: Toggle publish
router.put('/:id/publish', authenticate, requireAdmin, async (req, res) => {
  try {
    const updated = await togglePublish(req.params.id);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }
    res.json({
      success: true,
      message: updated.is_published ? 'Video is now published! 🌸' : 'Video unpublished (draft mode)',
      data: updated,
    });
  } catch (err) {
    console.error('Error toggling publish state:', err);
    res.status(500).json({ success: false, message: 'Failed to toggle publish status' });
  }
});

// PUT /api/videos/reorder/list - Admin only: Change display order
router.put('/reorder/list', authenticate, requireAdmin, async (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ success: false, message: 'orderedIds array is required' });
    }
    await reorderVideos(orderedIds);
    res.json({ success: true, message: 'Video order updated successfully! ✨' });
  } catch (err) {
    console.error('Reorder error:', err);
    res.status(500).json({ success: false, message: 'Failed to reorder videos' });
  }
});

// DELETE /api/videos/:id - Admin only: Delete video
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const ok = await deleteVideo(req.params.id);
    if (!ok) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }
    res.json({ success: true, message: 'Video memory deleted 🎬' });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ success: false, message: 'Failed to delete video' });
  }
});

export default router;
