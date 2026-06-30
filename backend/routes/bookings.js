const express = require('express');
const { v4: uuid } = require('uuid');
const { bookings, providers } = require('../data/store');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const VALID_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];

// POST /api/bookings — customer books a provider
router.post('/', requireAuth, (req, res) => {
  const { providerId, serviceDate, notes } = req.body;
  if (!providerId || !serviceDate) {
    return res.status(400).json({ error: 'providerId and serviceDate are required.' });
  }

  const provider = providers.find((p) => p.id === providerId);
  if (!provider) return res.status(404).json({ error: 'Provider not found.' });

  const booking = {
    id: uuid(),
    customerId: req.user.id,
    providerId,
    serviceDate,
    notes: notes || '',
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  bookings.push(booking);
  res.status(201).json({ booking });
});

// GET /api/bookings/mine — bookings made by the logged-in customer
router.get('/mine', requireAuth, (req, res) => {
  const mine = bookings
    .filter((b) => b.customerId === req.user.id)
    .map((b) => ({ ...b, provider: providers.find((p) => p.id === b.providerId) }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ bookings: mine });
});

// GET /api/bookings/for-provider — bookings received by the logged-in provider
router.get('/for-provider', requireAuth, (req, res) => {
  const provider = providers.find((p) => p.userId === req.user.id);
  if (!provider) return res.status(404).json({ error: 'Provider profile not found.' });

  const received = bookings
    .filter((b) => b.providerId === provider.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ bookings: received });
});

// PATCH /api/bookings/:id/status — provider confirms/completes/cancels
router.patch('/:id/status', requireAuth, (req, res) => {
  const { status } = req.body;
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(', ')}` });
  }

  const booking = bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found.' });

  const provider = providers.find((p) => p.id === booking.providerId);
  const isOwningProvider = provider && provider.userId === req.user.id;
  const isOwningCustomer = booking.customerId === req.user.id;

  if (!isOwningProvider && !isOwningCustomer) {
    return res.status(403).json({ error: 'You cannot modify this booking.' });
  }
  if (isOwningCustomer && status !== 'cancelled') {
    return res.status(403).json({ error: 'Customers can only cancel a booking.' });
  }

  booking.status = status;
  res.json({ booking });
});

module.exports = router;
