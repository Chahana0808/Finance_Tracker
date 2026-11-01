import React, { useState } from 'react';
import { today } from '../utils.js';

export default function TransactionForm({ initial, categories, onSave, onClose }) {
  const editing = !!initial._id;
  const [type, setType] = useState(initial.type || 'expense');
  const [amount, setAmount] = useState(initial.amount ? String(initial.amount) : '');
  const [category, setCategory] = useState(initial.category?._id || '');
  const [date, setDate] = useState(initial.date || today());
  const [note, setNote] = useState(initial.note || '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const options = categories.filter((c) => c.type === type);
  const categoryValid = options.some((c) => c._id === category);

  const submit = async (e) => {
    e.preventDefault();
    if (!categoryValid) return setError('Please pick a category');
    setBusy(true);
    setError('');
    try {
      await onSave({ type, amount: Number(amount), category, date, note });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={submit}>
        <div className="modal-head">
          <h2>{editing ? 'Edit entry' : 'Add entry'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">×</button>
        </div>

        <div className="seg">
          <button type="button" className={type === 'expense' ? 'seg-btn out active' : 'seg-btn'} onClick={() => { setType('expense'); setCategory(''); }}>
            Money out
          </button>
          <button type="button" className={type === 'income' ? 'seg-btn in active' : 'seg-btn'} onClick={() => { setType('income'); setCategory(''); }}>
            Money in
          </button>
        </div>

        <label>
          Amount (₹)
          <input type="number" inputMode="decimal" step="0.01" min="0.01" autoFocus placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value)} required />
        </label>

        <div>
          <span className="field-label">Category</span>
          <div className="cat-pick">
            {options.map((c) => (
              <button
                type="button"
                key={c._id}
                className={category === c._id ? 'cat-chip active' : 'cat-chip'}
                style={{ '--c': c.color }}
                onClick={() => setCategory(c._id)}
              >
                <i className="dot" style={{ background: c.color }} />
                {c.name}
              </button>
            ))}
            {options.length === 0 && <span className="muted">No categories yet — add one in the Categories tab.</span>}
          </div>
        </div>

        <label>
          Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>

        <label>
          Note (optional)
          <input type="text" maxLength={200} placeholder={type === 'income' ? 'e.g. borrowed from Rahul' : 'e.g. lunch with team'} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>

        {error && <div className="banner error">{error}</div>}

        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className={`btn primary ${type === 'income' ? 'in' : 'out'}`} disabled={busy}>
            {busy ? 'Saving…' : editing ? 'Save changes' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
}
