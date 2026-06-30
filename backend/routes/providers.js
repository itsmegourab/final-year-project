const express = require('express');
const { providers, reviews, categories } = require('../data/store');
const { distanceKm } = require('../utils/distance');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

function withRatingAndDistance(provider, lat, lng) {
  const providerReviews = reviews.filter((r) => r.providerId === provider.id);
  const avgRating = providerReviews.length
    ? providerReviews.reduce((sum, r) => sum + r.rating, 0) / providerReviews.length
    : null;

  const result = {
    ...provider,
    avgRating: avgRating ? Math.round(avgRating * 10) / 10 : null,
    reviewCount: providerReviews.length
  };

  if (lat !== undefined && lng !== undefined) {
    result.distanceKm = Math.round(distanceKm(lat, lng, provider.lat, provider.lng) * 10) / 10;
  }
  return result;
}

// GET /api/providers?lat=&lng=&radiusKm=&category=&q=
router.get('/', (req, res) => {
  const { lat, lng, radiusKm, category, q } = req.query;
  let results = providers;

  if (category) {
    results = results.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }
  if (q) {
    const needle = q.toLowerCase();
    results = results.filter(
      (p) =>
        p.businessName.toLowerCase().includes(needle) ||
        p.description.toLowerCase().includes(needle)
    );
  }

  const userLat = lat !== undefined ? Number(lat) : undefined;
  const userLng = lng !== undefined ? Number(lng) : undefined;
  const radius = radiusKm !== undefined ? Number(radiusKm) : undefined;

  let enriched = results.map((p) => withRatingAndDistance(p, userLat, userLng));

  if (radius !== undefined && userLat !== undefined && userLng !== undefined) {
    enriched = enriched.filter((p) => p.distanceKm <= radius);
  }
  if (userLat !== undefined && userLng !== undefined) {
    enriched.sort((a, b) => a.distanceKm - b.distanceKm);
  }

  res.json({ providers: enriched, categories: categories() });
});

// GET /api/providers/:id
router.get('/:id', (req, res) => {
  const provider = providers.find((p) => p.id === req.params.id);
  if (!provider) return res.status(404).json({ error: 'Provider not found.' });

  const providerReviews = reviews
    .filter((r) => r.providerId === provider.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({ provider: withRatingAndDistance(provider), reviews: providerReviews });
});

// PUT /api/providers/me — provider updates their own listing
router.put('/me', requireAuth, requireRole('provider'), (req, res) => {
  const provider = providers.find((p) => p.userId === req.user.id);
  if (!provider) return res.status(404).json({ error: 'Provider profile not found.' });

  const { businessName, category, description, lat, lng, address, hourlyRate } = req.body;
  if (businessName !== undefined) provider.businessName = businessName;
  if (category !== undefined) provider.category = category;
  if (description !== undefined) provider.description = description;
  if (lat !== undefined) provider.lat = Number(lat);
  if (lng !== undefined) provider.lng = Number(lng);
  if (address !== undefined) provider.address = address;
  if (hourlyRate !== undefined) provider.hourlyRate = Number(hourlyRate);

  res.json({ provider: withRatingAndDistance(provider) });
});

module.exports = router;
