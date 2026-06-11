/**
 * routes/boats.js
 * GET  /api/boats        — list all boats for the authenticated user
 * POST /api/boats        — add a new boat
 * DELETE /api/boats/:id  — remove a boat
 *
 * TODO: Replace in-memory store with DynamoDB / RDS queries.
 */

const express = require('express');
const router  = express.Router();

// In-memory store (replace with DB)
let boats = [
  { id: 'b1', name: 'Desert Storm',   year: 2019, make: 'Mastercraft', model: 'X22',   slip: 'Slip 14A', fuelPct: 16, rangeMiles: 22,  ownerContact: 'Chris Navarro · (928) 555-0142' },
  { id: 'b2', name: 'Lake Runner',    year: 2021, make: 'Sea Ray',     model: '270',   slip: 'Slip 7B',  fuelPct: 38, rangeMiles: 95,  ownerContact: '' },
  { id: 'b3', name: 'Havasu Drifter', year: 2018, make: 'Yamaha',     model: 'AR240', slip: 'Slip 3C',  fuelPct: 72, rangeMiles: 210, ownerContact: '' },
];

// GET /api/boats
router.get('/', (req, res) => {
  res.json(boats);
});

// POST /api/boats
router.post('/', (req, res) => {
  const { name, year, make, model, slip, ownerContact } = req.body;
  if (!name || !make || !model) {
    return res.status(400).json({ message: 'name, make, and model are required' });
  }
  const boat = {
    id: `b${Date.now()}`,
    name, year: year || null, make, model,
    slip: slip || '',
    fuelPct: 100,
    rangeMiles: 0,
    ownerContact: ownerContact || '',
  };
  boats.push(boat);
  res.status(201).json(boat);
});

// DELETE /api/boats/:id
router.delete('/:id', (req, res) => {
  const before = boats.length;
  boats = boats.filter(b => b.id !== req.params.id);
  if (boats.length === before) return res.status(404).json({ message: 'Boat not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
