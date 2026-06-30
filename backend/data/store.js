/**
 * In-memory data store.
 *
 * This keeps the demo runnable with zero external services. Each collection
 * is a plain array behind a tiny repository-style API, so swapping this file
 * for Mongoose models (User, Provider, Booking, Review) later does not
 * require touching the route files — only the function bodies here.
 */
const { v4: uuid } = require('uuid');

const users = [];       // { id, name, email, passwordHash, role: 'customer'|'provider', createdAt }
const providers = [];   // { id, userId, businessName, category, description, lat, lng, address, hourlyRate, createdAt }
const bookings = [];    // { id, customerId, providerId, serviceDate, status, notes, createdAt }
const reviews = [];     // { id, providerId, customerId, bookingId, rating, comment, createdAt }

function seed() {
  const categories = [
    { name: 'Home Cleaning', desc: 'Deep cleaning, move-in/move-out, recurring upkeep.' },
    { name: 'Electrician', desc: 'Wiring, fixture installs, fault diagnosis.' },
    { name: 'Plumber', desc: 'Leak repair, fittings, drainage.' },
    { name: 'Tutoring', desc: 'School subjects, test prep, languages.' },
    { name: 'Salon at Home', desc: 'Haircuts, styling, grooming.' },
    { name: 'Appliance Repair', desc: 'AC, fridge, washing machine servicing.' }
  ];

  const seedProviders = [
    { businessName: 'Spotless Home Co.', category: 'Home Cleaning', lat: 26.1445, lng: 91.7362, rate: 12 },
    { businessName: 'BrightVolt Electric', category: 'Electrician', lat: 26.1520, lng: 91.7440, rate: 18 },
    { businessName: 'FlowFix Plumbing', category: 'Plumber', lat: 26.1380, lng: 91.7300, rate: 15 },
    { businessName: 'LearnLoop Tutors', category: 'Tutoring', lat: 26.1490, lng: 91.7510, rate: 10 },
    { businessName: 'Studio Strand Salon', category: 'Salon at Home', lat: 26.1410, lng: 91.7280, rate: 20 },
    { businessName: 'CoolFix Appliance Care', category: 'Appliance Repair', lat: 26.1470, lng: 91.7390, rate: 16 }
  ];

  seedProviders.forEach((p, i) => {
    const userId = uuid();
    users.push({
      id: userId,
      name: p.businessName,
      email: `provider${i + 1}@example.com`,
      passwordHash: '$2a$10$CwTycUXWue0Thq9StjUM0uJ8a8mC8e2/2dQ9b6Q6xWvNYW6r6r6e6', // "password123"
      role: 'provider',
      createdAt: new Date().toISOString()
    });
    providers.push({
      id: uuid(),
      userId,
      businessName: p.businessName,
      category: p.category,
      description: categories.find(c => c.name === p.category)?.desc || '',
      lat: p.lat,
      lng: p.lng,
      address: 'Guwahati, Assam',
      hourlyRate: p.rate,
      createdAt: new Date().toISOString()
    });
  });
}

seed();

module.exports = { users, providers, bookings, reviews, categories: () => [
  'Home Cleaning', 'Electrician', 'Plumber', 'Tutoring', 'Salon at Home', 'Appliance Repair'
] };
