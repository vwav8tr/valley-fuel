/**
 * server.js — Valley Fuel Express backend
 * Run: node server.js  (or: npm run dev for nodemon)
 */

const express  = require('express');
const cors     = require('cors');
const morgan   = require('morgan');
require('dotenv').config();

const boatsRouter      = require('./routes/boats');
const ordersRouter     = require('./routes/orders');
const fuelRouter       = require('./routes/fuel');
const conditionsRouter = require('./routes/conditions');
const statsRouter      = require('./routes/stats');

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5500' }));
app.use(express.json());
app.use(morgan('dev'));

// ── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/boats',       boatsRouter);
app.use('/api/orders',      ordersRouter);
app.use('/api/fuel-prices', fuelRouter);
app.use('/api/conditions',  conditionsRouter);
app.use('/api/stats',       statsRouter);

// ── Health check ────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', ts: new Date().toISOString() });
});

// ── 404 catch-all ───────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` });
});

// ── Error handler ───────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`✅  Valley Fuel API running on http://localhost:${PORT}`);
});
