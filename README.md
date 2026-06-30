# Nearbi — Hyperlocal Service Marketplace

A working full-stack scaffold matching the project report: customers search nearby
service providers (electricians, cleaners, tutors, etc.), book them, and leave
reviews once a job is done. Providers manage incoming requests from a dashboard.

```
hyperlocal-marketplace/
├── backend/        Node.js + Express REST API, JWT auth
└── frontend/       Plain HTML/CSS/JS (no build step required)
```

## Backend

```bash
cd backend
npm install
cp .env.example .env     # edit JWT_SECRET, CLIENT_ORIGIN as needed
npm run dev              # or: npm start
```

The API starts on `http://localhost:5000`. It ships with **in-memory storage**
(`data/store.js`) seeded with six demo providers around Guwahati, so you can run
it immediately with no database setup.

### Swapping in MongoDB
`data/store.js` is intentionally written as a small repository (arrays + helper
functions). To move to MongoDB:
1. Add `mongoose` and define schemas matching the shapes already used:
   `User`, `Provider`, `Booking`, `Review` (see the comments at the top of
   `data/store.js` for the exact fields).
2. Replace the array operations in `routes/*.js` with the equivalent Mongoose
   queries (`find`, `findById`, `create`, `findOneAndUpdate`, …).
3. Connect via `config/db.js` (a `mongoose.connect(process.env.MONGO_URI)` call)
   and call it once at the top of `server.js`.

### API summary
| Method | Path                          | Auth        | Purpose |
|--------|--------------------------------|-------------|---------|
| POST   | `/api/auth/register`           | —           | Create a customer or provider account |
| POST   | `/api/auth/login`              | —           | Get a JWT |
| GET    | `/api/auth/me`                 | Bearer      | Current user |
| GET    | `/api/providers`               | —           | Search/list (filters: `q`, `category`, `lat`, `lng`, `radiusKm`) |
| GET    | `/api/providers/:id`           | —           | Provider detail + reviews |
| PUT    | `/api/providers/me`            | Provider    | Update own listing |
| POST   | `/api/bookings`                | Customer    | Request a booking |
| GET    | `/api/bookings/mine`           | Customer    | My booking history |
| GET    | `/api/bookings/for-provider`   | Provider    | Bookings received |
| PATCH  | `/api/bookings/:id/status`     | Either      | Confirm / complete / cancel |
| POST   | `/api/reviews`                 | Customer    | Review a completed booking |

## Frontend

No build tooling — open it with any static file server (so `fetch` works
correctly; double-clicking the HTML file directly also works in most browsers).

```bash
cd frontend
npx serve .        # or: python3 -m http.server 5500
```

Then visit `http://localhost:5500`. If your backend runs on a different host or
port, set it before `js/api.js` loads, e.g. add to the `<head>` of any page:

```html
<script>window.API_BASE_URL = 'https://your-api.example.com/api';</script>
```

### Pages
- `index.html` — hero, location-aware search, category filters, results grid
- `register.html` / `login.html` — auth, with a customer/provider toggle on signup
- `provider.html?id=...` — provider profile, reviews, and booking form
- `dashboard.html` — booking history (customer) or incoming requests (provider)

### Design notes
The visual identity centers on a "radius rings" motif — concentric circles that
echo the core hyperlocal idea (searching within a radius of you). Palette:
warm paper background, near-black ink, terracotta "clay" accent, deep "moss"
secondary. Type: Fraunces (display), Inter (UI/body), IBM Plex Mono (distances,
rates, status tags).

## Demo accounts
Seeded providers use category-based names (e.g. "BrightVolt Electric") but no
working password — register a fresh provider or customer account instead;
registration is instant and requires no email verification in this demo.
