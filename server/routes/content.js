import express from 'express';
import { getBirthdayContent, getPhotos } from '../db.js';
import { authenticateVisitor } from '../middleware/auth.js';

const router = express.Router();

// GET /api/birthday-content
router.get('/birthday-content', authenticateVisitor, async (req, res) => {
  try {
    const content = await getBirthdayContent();
    res.json({
      success: true,
      data: content,
    });
  } catch (err) {
    console.error('Error fetching birthday content:', err);
    res.status(500).json({ success: false, message: 'Failed to load birthday content' });
  }
});

// GET /api/photos - Returns only published photos for visitors
router.get('/photos', authenticateVisitor, async (req, res) => {
  try {
    const photos = await getPhotos(true);
    res.json({
      success: true,
      data: photos,
    });
  } catch (err) {
    console.error('Error fetching photos:', err);
    res.status(500).json({ success: false, message: 'Failed to load photo memories' });
  }
});

export default router;

