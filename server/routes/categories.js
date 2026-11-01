const express = require('express');
const mongoose = require('mongoose');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');

const router = express.Router();
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const validId = (id) => mongoose.isValidObjectId(id);

function handleSaveError(e, res) {
  if (e.code === 11000) return res.status(409).json({ error: 'That category already exists' });
  if (e.name === 'ValidationError') return res.status(400).json({ error: 'Please enter a name and pick a color' });
  throw e;
}

router.get('/', wrap(async (req, res) => {
  res.json(await Category.find().sort({ type: 1, name: 1 }));
}));

router.post('/', wrap(async (req, res) => {
  const { name, type, color } = req.body;
  try {
    res.status(201).json(await Category.create({ name, type, color }));
  } catch (e) {
    handleSaveError(e, res);
  }
}));

router.put('/:id', wrap(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'Bad id' });
  const cat = await Category.findById(req.params.id);
  if (!cat) return res.status(404).json({ error: 'Category not found' });
  // type can't change, so past transactions stay consistent
  if (req.body.name !== undefined) cat.name = req.body.name;
  if (req.body.color !== undefined) cat.color = req.body.color;
  try {
    res.json(await cat.save());
  } catch (e) {
    handleSaveError(e, res);
  }
}));

router.delete('/:id', wrap(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'Bad id' });
  const used = await Transaction.countDocuments({ category: req.params.id });
  if (used > 0) {
    return res.status(409).json({
      error: `This category has ${used} transaction${used > 1 ? 's' : ''}. Move or delete them first.`,
    });
  }
  await Category.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}));

module.exports = router;
