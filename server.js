const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory store — a real app would use a database.
let nextId = 6;
const items = [
  { id: 1, name: 'The Meridian Penthouse', location: 'Downtown, Chicago', price: 1250000 },
  { id: 2, name: 'Willow Creek Cottage', location: 'Asheville, North Carolina', price: 425000 },
  { id: 3, name: 'Harbor View Lofts', location: 'Seaport, Boston', price: 890000 },
  { id: 4, name: 'Sunstone Villa', location: 'Scottsdale, Arizona', price: 675000 },
  { id: 5, name: 'Cedar & Pine Residence', location: 'Portland, Oregon', price: 540000 }
];

app.get('/items', (req, res) => {
  res.json({ data: items });
});

app.post('/items', (req, res) => {
  const { name, location, price } = req.body ?? {};

  const errors = [];
  if (typeof name !== 'string' || !name.trim()) errors.push('name is required');
  if (typeof location !== 'string' || !location.trim()) errors.push('location is required');
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
    errors.push('price must be a non-negative number');
  }
  if (errors.length) {
    return res.status(400).json({ errors });
  }

  const item = { id: nextId++, name: name.trim(), location: location.trim(), price };
  items.push(item);
  res.status(201).json({ data: item });
});

app.listen(PORT, () => {
  console.log(`Property Cards running at http://localhost:${PORT}`);
});
