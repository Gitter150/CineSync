const express = require('express');
const User = require('../models/User');

const router = express.Router();

// POST /api/auth/login - Creates or retrieves a demo user by username
router.post('/login', async (req, res) => {
  try {
    const rawUsername = req.body?.username;
    const username = typeof rawUsername === 'string' ? rawUsername.trim() : '';

    if (username.length < 2 || username.length > 24) {
      return res.status(400).json({
        message: 'Username must be between 2 and 24 characters.',
      });
    }

    const user = await User.findOneAndUpdate(
      { username },
      { $setOnInsert: { username } },
      { upsert: true, new: true }
    );

    return res.status(200).json({ user });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Failed to log in user.' });
  }
});

module.exports = router;
