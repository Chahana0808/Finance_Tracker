require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
const { authRouter, requireAuth } = require('./auth');
const categoriesRouter = require('./routes/categories');
const transactionsRouter = require('./routes/transactions');
const Category = require('./models/Category');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRouter);
app.use('/api', requireAuth);
app.use('/api/categories', categoriesRouter);
app.use('/api/transactions', transactionsRouter);

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

const dist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(dist));
app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

const DEFAULT_CATEGORIES = [
  { name: 'Food', type: 'expense', color: '#e8833a' },
  { name: 'Shopping', type: 'expense', color: '#9b6bd3' },
  { name: 'Petrol', type: 'expense', color: '#3a86c8' },
  { name: 'Miscellaneous', type: 'expense', color: '#8a8f98' },
  { name: 'Salary', type: 'income', color: '#2f9e6b' },
  { name: 'Borrowed', type: 'income', color: '#d9a21b' },
  { name: 'Other income', type: 'income', color: '#2bb3a8' },
];

async function start() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/finance_tracker';
  await mongoose.connect(uri);
  if ((await Category.countDocuments()) === 0) await Category.insertMany(DEFAULT_CATEGORIES);
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Finance Tracker running on port ${port}`));
}

start().catch((err) => {
  console.error('Failed to start:', err.message);
  process.exit(1);
});
