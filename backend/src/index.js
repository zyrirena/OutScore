require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes     = require('./routes/auth');
const userRoutes     = require('./routes/users');
const placeRoutes    = require('./routes/places');
const reviewRoutes   = require('./routes/reviews');
const feedRoutes     = require('./routes/feed');
const discoverRoutes = require('./routes/discover');
const planRoutes     = require('./routes/plans');
const coupleRoutes   = require('./routes/couples');

const app = express();

// Railway injects PORT — always use process.env.PORT
const PORT = process.env.PORT || 4000;

// CORS — allow Railway frontend URL + localhost dev
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:3000',
  'http://localhost:3001',
].filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin || allowedOrigins.some(o => origin.startsWith(o))) {
      return cb(null, true);
    }
    cb(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logger (dev only)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => { console.log(`${req.method} ${req.path}`); next(); });
}

// ── Routes ──────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/users',    userRoutes);
app.use('/api/places',   placeRoutes);
app.use('/api/reviews',  reviewRoutes);
app.use('/api/feed',     feedRoutes);
app.use('/api/discover', discoverRoutes);
app.use('/api/plans',    planRoutes);
app.use('/api/couples',  coupleRoutes);

// ── Health check — Railway uses this to verify the service is up
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    app: 'OutScore v2',
    env: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ── 404 & Error handlers ─────────────────────────────────────
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

// ── Start ─────────────────────────────────────────────────────
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 OutScore API running on port ${PORT}`);
  console.log(`   ENV: ${process.env.NODE_ENV}`);
  console.log(`   Health: http://localhost:${PORT}/api/health`);
});

module.exports = app;
