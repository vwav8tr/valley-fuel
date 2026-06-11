/**
 * routes/orders.js
 * GET  /api/orders   — list past orders
 * POST /api/orders   — place a new order
 *
 * TODO: Persist to DynamoDB / RDS and trigger SMS/email confirmation.
 */

const express = require('express');
const router  = express.Router();

// In-memory store (replace with DB)
let orders = [
  { id: 'o1', boatName: 'Havasu Drifter', boatDetail: 'Yamaha AR240 · Slip 3C',     fuelType: 'Ethanol-Free', quantity: 55, location: 'Lake Mohave Marina', date: 'Jun 1, 9:00 AM',   total: 336.95, status: 'delivered' },
  { id: 'o2', boatName: 'Desert Storm',   boatDetail: 'Mastercraft X22 · Slip 14A', fuelType: 'Ethanol-Free', quantity: 40, location: 'Havasu Landing',     date: 'Jun 2, 11:30 AM', total: 247.60, status: 'enroute'   },
  { id: 'o3', boatName: 'Lake Runner',    boatDetail: 'Sea Ray 270 · Slip 7B',      fuelType: '93 Premium',   quantity: 30, location: 'Havasu Landing',     date: 'Jun 2, 3:00 PM',  total: 179.70, status: 'scheduled' },
  { id: 'o4', boatName: 'Desert Storm',   boatDetail: 'Mastercraft X22 · Slip 14A', fuelType: 'Ethanol-Free', quantity: 60, location: 'Havasu Landing',     date: 'May 28, 8:00 AM', total: 365.40, status: 'delivered' },
];

// GET /api/orders
router.get('/', (req, res) => {
  res.json(orders);
});

// POST /api/orders
router.post('/', (req, res) => {
  const { boatId, boatName, fuelType, fuelRate, quantity, marina, slip, schedule, total } = req.body;

  if (!boatName || !fuelType || !quantity) {
    return res.status(400).json({ message: 'boatName, fuelType, and quantity are required' });
  }

  const now = new Date();
  const dateStr = now.toLocaleString('en-US', {
    month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit',
  });

  const order = {
    id:         `o${Date.now()}`,
    boatId:     boatId || null,
    boatName,
    boatDetail: req.body.boatDetail || '',
    fuelType,
    fuelRate:   fuelRate || 0,
    quantity,
    location:   slip ? `${marina} · ${slip}` : marina,
    schedule:   schedule || 'asap',
    oilAddon:   req.body.oilAddon || '',
    billing:    req.body.billing || '',
    notes:      req.body.notes || '',
    total:      total || 0,
    date:       dateStr,
    status:     'scheduled',
    createdAt:  now.toISOString(),
  };

  orders.unshift(order); // newest first
  console.log(`📦 New order: ${order.boatName} — ${order.quantity} gal ${order.fuelType}`);

  // TODO: Send confirmation email/SMS here

  res.status(201).json(order);
});

module.exports = router;
