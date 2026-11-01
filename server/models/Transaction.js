const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['income', 'expense'], required: true },
    amount: { type: Number, required: true, min: 0.01 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    note: { type: String, trim: true, maxlength: 200, default: '' },
    // Stored as YYYY-MM-DD (the day you pick), so it never shifts with time zones.
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
