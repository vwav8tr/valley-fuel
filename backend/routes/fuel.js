/**
 * routes/fuel.js — GET /api/fuel-prices
 * TODO: Pull live prices from your supplier API or update manually.
 */
const express = require('express');
const router  = express.Router();

router.get('/', (req, res) => {
  res.json([
    { id: 'ef90',    name: 'Ethanol-Free 90', octane: 90, ethanol: false, pricePerGal: 5.89 },
    { id: 'unl87',   name: '87 Unleaded',     octane: 87, ethanol: true,  pricePerGal: 4.99 },
    { id: 'mid90',   name: '90 Mid-Grade',    octane: 90, ethanol: true,  pricePerGal: 5.29 },
    { id: 'prem93',  name: '93 Premium',      octane: 93, ethanol: true,  pricePerGal: 5.59 },
  ]);
});

module.exports = router;
