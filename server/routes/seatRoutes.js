const express = require('express');
const Seat = require('../models/Seat');
const Booking = require('../models/Booking');

const router = express.Router();

// GET /api/seats - Read all theatre seats sorted by row and seat number
router.get('/', async (_req, res) => {
  try {
    const seats = await Seat.find().sort({ row: 1, number: 1 });
    return res.status(200).json({ seats });
  } catch (err) {
    console.error('Fetch seats error:', err);
    return res.status(500).json({ message: 'Failed to load seats.' });
  }
});

// PATCH /api/seats/:seatNumber/hold - Atomically reserve an available seat for a user
router.patch('/:seatNumber/hold', async (req, res) => {
  try {
    const { seatNumber } = req.params;
    const username = req.body?.username?.trim();

    if (!username) {
      return res.status(400).json({ message: 'Username is required to hold a seat.' });
    }

    const updatedSeat = await Seat.findOneAndUpdate(
      { seatNumber, status: 'available' },
      {
        $set: {
          status: 'reserved',
          heldBy: username,
          heldAt: new Date(),
        },
      },
      { new: true }
    );

    if (!updatedSeat) {
      const existing = await Seat.findOne({ seatNumber });
      if (!existing) {
        return res.status(404).json({ message: `Seat ${seatNumber} not found.` });
      }
      const holder = existing.bookedBy || existing.heldBy || 'another user';
      return res.status(409).json({
        message: `Seat ${seatNumber} is already ${existing.status} by ${holder}.`,
      });
    }

    req.io.emit('seat:updated', updatedSeat);
    return res.status(200).json({ seat: updatedSeat });
  } catch (err) {
    console.error('Hold seat error:', err);
    return res.status(500).json({ message: 'Failed to hold seat.' });
  }
});

// PATCH /api/seats/:seatNumber/release - Release a seat currently held by this user
router.patch('/:seatNumber/release', async (req, res) => {
  try {
    const { seatNumber } = req.params;
    const username = req.body?.username?.trim();

    if (!username) {
      return res.status(400).json({ message: 'Username is required to release a seat.' });
    }

    const updatedSeat = await Seat.findOneAndUpdate(
      { seatNumber, status: 'reserved', heldBy: username },
      {
        $set: {
          status: 'available',
          heldBy: null,
          heldAt: null,
        },
      },
      { new: true }
    );

    if (!updatedSeat) {
      return res.status(409).json({
        message: `Cannot release seat ${seatNumber}. It is not held by ${username}.`,
      });
    }

    req.io.emit('seat:updated', updatedSeat);
    return res.status(200).json({ seat: updatedSeat });
  } catch (err) {
    console.error('Release seat error:', err);
    return res.status(500).json({ message: 'Failed to release seat.' });
  }
});

// POST /api/seats/reset - Demo helper to reset all seats and bookings
router.post('/reset', async (req, res) => {
  try {
    await Seat.updateMany(
      {},
      {
        $set: {
          status: 'available',
          heldBy: null,
          heldAt: null,
          bookedBy: null,
          bookedAt: null,
        },
      }
    );
    await Booking.deleteMany({});

    const seats = await Seat.find().sort({ row: 1, number: 1 });
    req.io.emit('seats:reset', seats);
    return res.status(200).json({ message: 'Theatre reset to all available.', seats });
  } catch (err) {
    console.error('Reset theatre error:', err);
    return res.status(500).json({ message: 'Failed to reset theatre.' });
  }
});

module.exports = router;
