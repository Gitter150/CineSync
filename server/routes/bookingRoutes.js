const express = require('express');
const Seat = require('../models/Seat');
const Booking = require('../models/Booking');

const router = express.Router();

// GET /api/bookings - Read bookings (optionally filtered by username)
router.get('/', async (req, res) => {
  try {
    const filter = req.query.username ? { username: req.query.username.trim() } : {};
    const bookings = await Booking.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ bookings });
  } catch (err) {
    console.error('Fetch bookings error:', err);
    return res.status(500).json({ message: 'Failed to fetch bookings.' });
  }
});

// POST /api/bookings - Confirm reservation of held seats and create a Booking record
router.post('/', async (req, res) => {
  try {
    const username = req.body?.username?.trim();
    const seatNumbers = Array.isArray(req.body?.seatNumbers) ? req.body.seatNumbers : [];

    if (!username || seatNumbers.length === 0) {
      return res.status(400).json({
        message: 'Username and at least one seatNumber are required.',
      });
    }

    const heldSeats = await Seat.find({
      seatNumber: { $in: seatNumbers },
      status: 'reserved',
      heldBy: username,
    });

    if (heldSeats.length !== seatNumbers.length) {
      return res.status(409).json({
        message: 'One or more selected seats are no longer held by you.',
      });
    }

    const totalAmount = heldSeats.reduce((sum, seat) => sum + seat.price, 0);
    const now = new Date();

    await Seat.updateMany(
      {
        seatNumber: { $in: seatNumbers },
        status: 'reserved',
        heldBy: username,
      },
      {
        $set: {
          status: 'booked',
          heldBy: null,
          heldAt: null,
          bookedBy: username,
          bookedAt: now,
        },
      }
    );

    const booking = await Booking.create({
      username,
      seats: seatNumbers.sort(),
      totalAmount,
    });

    const updatedSeats = await Seat.find({ seatNumber: { $in: seatNumbers } });
    req.io.emit('seats:bulkUpdated', updatedSeats);

    return res.status(201).json({ booking, updatedSeats });
  } catch (err) {
    console.error('Create booking error:', err);
    return res.status(500).json({ message: 'Failed to confirm booking.' });
  }
});

// DELETE /api/bookings/:id - Cancel a booking and release its seats back to available
router.delete('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    await Seat.updateMany(
      { seatNumber: { $in: booking.seats }, bookedBy: booking.username },
      {
        $set: {
          status: 'available',
          bookedBy: null,
          bookedAt: null,
        },
      }
    );

    const updatedSeats = await Seat.find({ seatNumber: { $in: booking.seats } });
    await Booking.findByIdAndDelete(req.params.id);

    req.io.emit('seats:bulkUpdated', updatedSeats);
    return res.status(200).json({
      message: 'Booking cancelled and seats released.',
      releasedSeats: booking.seats,
    });
  } catch (err) {
    console.error('Cancel booking error:', err);
    return res.status(500).json({ message: 'Failed to cancel booking.' });
  }
});

module.exports = router;
