// app.js
const express = require('express');
const path = require('path');
const { coffees, orders } = require('./data');
const { flags } = require('./src/flags');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Optional static UI (behind flag)
if (flags.ENABLE_PUBLIC_UI) {
  app.use(express.static(path.join(__dirname, 'public')));
}

// Export app early for tests BEFORE starting server
module.exports = app;

// Health endpoint for LB/containers
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

// Coffees
app.get('/coffees', (_req, res) => res.json(coffees));

// Orders (gated by flags)
app.post('/order', (req, res) => {
  if (!flags.ENABLE_ORDERS) {
    return res.status(503).json({ error: 'Ordering disabled by feature flag' });
  }
  if (flags.READONLY_MODE) {
    return res.status(403).json({ error: 'Read-only mode enabled' });
  }

  const { coffeeId, quantity = 1 } = req.body || {};
  if (!coffeeId || !Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({ error: 'Invalid payload: coffeeId and positive integer quantity required' });
  }

  const coffee = coffees.find(c => c.id === Number(coffeeId));
  if (!coffee) {
    return res.status(404).json({ error: 'Coffee not found' });
  }

  const order = {
    id: orders.length + 1,
    coffeeId: coffee.id,
    quantity,
    total: coffee.price * quantity,
    createdAt: new Date().toISOString(),
  };
  orders.push(order);
  return res.status(201).json(order);
});

app.get('/orders', (_req, res) => res.json(orders));

// Start server only if not in test env
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server started on http://localhost:${PORT}`);
  });
}
