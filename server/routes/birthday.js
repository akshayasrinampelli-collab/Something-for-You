import express from 'express';
import { getBirthdayData } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// GET /api/birthday-data - Protected
router.get('/', authenticate, async (req, res) => {
  try {
    const data = await getBirthdayData();
    res.json({
      success: true,
      data,
    });
  } catch (err) {
    console.error('Error fetching birthday data:', err);
    res.status(500).json({ success: false, message: 'Failed to load birthday data' });
  }
});

export default router;

