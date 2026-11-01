const express = require('express');
const mongoose = require('mongoose');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');

const router = express.Router();
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const round = (n) => Math.round(n * 100) / 100;

function buildFilter(q) {
  const filter = {};
  if (DATE_RE.test(q.from || '') || DATE_RE.test(q.to || '')) {
    filter.date = {};
    if (DATE_RE.test(q.from || '')) filter.date.$gte = q.from;
    if (DATE_RE.test(q.to || '')) filter.date.$lte = q.to;
  }
  if (q.type === 'income' || q.type === 'expense') filter.type = q.type;
  if (q.category && mongoose.isValidObjectId(q.category)) filter.category = q.category;
  if (q.q && q.q.trim()) filter.note = { $regex: escapeRegex(q.q.trim().slice(0, 50)), $options: 'i' };
  return filter;
}

async function validate(body) {
  const { type, amount, category, date } = body;
  const amt = Number(amount);
  if (type !== 'income' && type !== 'expense') return 'Choose money in or money out';
  if (!Number.isFinite(amt) || amt <= 0) return 'Enter an amount greater than 0';
  if (!DATE_RE.test(date || '') || Number.isNaN(Date.parse(date))) return 'Pick a valid date';
  if (!mongoose.isValidObjectId(category)) return 'Pick a category';
  const cat = await Category.findById(category);
  if (!cat) return 'Category not found';
  if (cat.type !== type) return `That category is for money ${cat.type === 'income' ? 'in' : 'out'}`;
  return null;
}

const pick = (b) => ({
  type: b.type,
  amount: round(Number(b.amount)),
  category: b.category,
  note: (b.note || '').toString().slice(0, 200),
  date: b.date,
});

router.get('/', wrap(async (req, res) => {
  const list = await Transaction.find(buildFilter(req.query))
    .sort({ date: -1, createdAt: -1 })
    .populate('category', 'name color type');
  res.json(list);
}));

router.get('/summary', wrap(async (req, res) => {
  const list = await Transaction.find(buildFilter(req.query)).populate('category', 'name color type');
  let income = 0;
  let expense = 0;
  const cats = new Map();
  const days = new Map();
  for (const t of list) {
    if (t.type === 'income') income += t.amount; else expense += t.amount;
    const c = t.category;
    const key = String(c._id);
    const row = cats.get(key) || { categoryId: key, name: c.name, color: c.color, type: t.type, total: 0, count: 0 };
    row.total += t.amount;
    row.count += 1;
    cats.set(key, row);
    const d = days.get(t.date) || { date: t.date, income: 0, expense: 0 };
    d[t.type] += t.amount;
    days.set(t.date, d);
  }
  const byCategory = [...cats.values()].map((r) => ({ ...r, total: round(r.total) })).sort((a, b) => b.total - a.total);
  const daily = [...days.values()]
    .map((d) => ({ ...d, income: round(d.income), expense: round(d.expense) }))
    .sort((a, b) => a.date.localeCompare(b.date));
  res.json({ income: round(income), expense: round(expense), balance: round(income - expense), count: list.length, byCategory, daily });
}));

router.post('/', wrap(async (req, res) => {
  const err = await validate(req.body);
  if (err) return res.status(400).json({ error: err });
  const t = await Transaction.create(pick(req.body));
  res.status(201).json(await t.populate('category', 'name color type'));
}));

router.put('/:id', wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Bad id' });
  const err = await validate(req.body);
  if (err) return res.status(400).json({ error: err });
  const t = await Transaction.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true })
    .populate('category', 'name color type');
  if (!t) return res.status(404).json({ error: 'Transaction not found' });
  res.json(t);
}));

router.delete('/:id', wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Bad id' });
  await Transaction.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}));

module.exports = router;
