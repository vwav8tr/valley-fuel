/**
 * routes/stats.js — GET /api/stats
 * TODO: Compute from real order history in the database.
 */
const express = require('express');
const router  = express.Router();

router.get('/', (req, res) => {
  res.json({
    seasonGallons:    480,
    seasonDelta:      '↑ 18% vs last year',
    ethanolFreeRate:  '$5.89',
    ethanolFreeDelta: '↑ $0.20 this week',
    boatsRegistered:  3,
    boatsSub:         '1 needs fuel now',
    etaMinutes:       35,
  });
});

module.exports = router;
