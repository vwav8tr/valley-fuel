/**
 * routes/conditions.js — GET /api/conditions
 * TODO: Integrate with a weather/marine API (e.g. Open-Meteo, NOAA).
 */
const express = require('express');
const router  = express.Router();

router.get('/', (req, res) => {
  res.json({
    waterTemp:      '84°F',
    wind:           '6 mph SW',
    visibility:     'Clear',
    waveHeight:     '< 1 ft',
    deliveryAccess: 'Open',
    updatedAt:      new Date().toISOString(),
  });
});

module.exports = router;
