import express from 'express';
import { getMessages, addMessage, deleteMessage } from '../db.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/messages - View all birthday messages
router.get('/', async (req, res) => {
  try {
    const messages = await getMessages();
    res.json({
      success: true,
      data: messages,
    });
  } catch (err) {
    console.error('Error fetching messages:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch messages' });
  }
});

// POST /api/messages - Leave a note / wish / response
router.post('/', async (req, res) => {
  try {
    const { name, text, emoji } = req.body;
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message text cannot be empty! 💌',
      });
    }

    const saved = await addMessage({
      name: (name && name.trim()) || 'Chinnayaa',
      text: text.trim(),
      emoji: emoji || '💖',
    });

    res.json({
      success: true,
      message: 'Your sweet message was left in the little world! 🌸',
      data: saved,
    });
  } catch (err) {
    console.error('Error adding message:', err);
    res.status(500).json({ success: false, message: 'Failed to save message' });
  }
});

// DELETE /api/messages/:id - Admin only
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const ok = await deleteMessage(req.params.id);
    if (!ok) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }
    res.json({ success: true, message: 'Message deleted' });
  } catch (err) {
    console.error('Error deleting message:', err);
    res.status(500).json({ success: false, message: 'Failed to delete message' });
  }
});

export default router;

