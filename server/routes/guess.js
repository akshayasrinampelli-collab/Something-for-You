import express from 'express';
import { addGuess, getGuesses, deleteGuess } from '../db.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// POST /api/guess - Submit a guess (requires auth so only someone inside can submit)
router.post('/', authenticate, async (req, res) => {
  try {
    const { name, guess, note } = req.body;
    if (!guess || typeof guess !== 'string' || !guess.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please tell me who you think made this! 💗',
      });
    }

    const saved = await addGuess({
      name: name || 'Chinnayaa',
      guess,
      note,
    });

    res.json({
      success: true,
      message: 'Your guess has been recorded secretly! Let’s see if you got it right 😉💗',
      data: saved,
    });
  } catch (err) {
    console.error('Error submitting guess:', err);
    res.status(500).json({ success: false, message: 'Failed to record guess' });
  }
});

// GET /api/guess - Admin only: View all guesses
router.get('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const guesses = await getGuesses();
    res.json({
      success: true,
      data: guesses,
    });
  } catch (err) {
    console.error('Error fetching guesses:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch guesses' });
  }
});

// DELETE /api/guess/:id - Admin only: Delete a guess
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const ok = await deleteGuess(req.params.id);
    if (!ok) {
      return res.status(404).json({ success: false, message: 'Guess not found' });
    }
    res.json({ success: true, message: 'Guess removed' });
  } catch (err) {
    console.error('Error deleting guess:', err);
    res.status(500).json({ success: false, message: 'Failed to delete guess' });
  }
});

export default router;

