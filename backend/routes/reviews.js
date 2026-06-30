const express = require('express');
const { v4: uuid } = require('uuid');
const { reviews, bookings } = require('../data/store');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// POST /api/reviews — customer reviews a provider after a completed booking
router.post('/', requireAuth, (req, res) => {
  const { bookingId, rating, comment } = req.body;
  if (!bookingId || rating === undefined) {
    return res.status(400).json({ error: 'bookingId and rating are required.' });
  }
  if (rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'rating must be between 1 and 5.' });
  }

  const booking = bookings.find((b) => b.id === bookingId);
  if (!booking) return res.status(404).json({ error: 'Booking not found.' });
  if (booking.customerId !== req.user.id) {
    return res.status(403).json({ error: 'You can only review your own bookings.' });
  }
  if (booking.status !== 'completed') {
    return res.status(400).json({ error: 'You can only review a completed booking.' });
  }
  if (reviews.some((r) => r.bookingId === bookingId)) {
    return res.status(409).json({ error: 'This booking has already been reviewed.' });
  }

  const review = {
    id: uuid(),
    providerId: booking.providerId,
    customerId: req.user.id,
    bookingId,
    rating: Number(rating),
    comment: comment || '',
    createdAt: new Date().toISOString()
  };
  reviews.push(review);
  res.status(201).json({ review });
});

module.exports = router;
