import React, { useState } from 'react';
import { api } from '../api.js';
import { PALETTE } from '../utils.js';

function ColorPicker({ value, onChange }) {
  return (
    <div className="swatches">
      {PALETTE.map((c) => (
        <button
          type="button"
          key={c}
          className={value === c ? 'swatch active' : 'swatch'}
          style={{ background: c }}
          onClick={() => onChange(c)}
          aria-label={c}
        />
      ))}
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} aria-label="Custom color" />
    </div>
  );
}

function Row({ cat, reload, refresh, onError }) {
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(cat.name);
  const [color, setColor] = useState(cat.color);

  const save = async () => {
    try {
      await api.updateCategory(cat._id, { name, color });
      setEdit(false);
      await reload();
      refresh();
    } catch (e) {
      onError(e);
    }
  };
  const remove = async () => {
    if (!window.confirm(`Delete “${cat.name}”?`)) return;
    try {
      await api.deleteCategory(cat._id);
      await reload();
    } catch (e) {
      onError(e);
    }
  };

  if (!edit) {
    return (
      <li className="cat-row">
        <span className="dot big" style={{ background: cat.color }} />
        <span className="cat-name">{cat.name}</span>
        <button className="icon-btn small" onClick={() => setEdit(true)} aria-label="Edit">✎</button>
        <button className="icon-btn small danger" onClick={remove} aria-label="Delete">🗑</button>
      </li>
    );
  }
  return (
    <li className="cat-row editing">
      <input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
      <ColorPicker value={color} onChange={setColor} />
      <div className="modal-actions">
        <button className="btn" onClick={() => { setEdit(false); setName(cat.name); setColor(cat.color); }}>Cancel</button>
        <button className="btn primary" onClick={save} disabled={!name.trim()}>Save</button>
      </div>
    </li>
  );
}

export default function Categories({ categories, reload, refresh, onError }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [color, setColor] = useState(PALETTE[4]);

  const add = async (e) => {
    e.preventDefault();
    try {
      await api.addCategory({ name, type, color });
      setName('');
      await reload();
    } catch (err) {
      onError(err);
    }
  };

  const group = (t) => categories.filter((c) => c.type === t);

  return (
    <>
      <form className="card" onSubmit={add}>
        <h2>Add a category</h2>
        <div className="seg">
          <button type="button" className={type === 'expense' ? 'seg-btn out active' : 'seg-btn'} onClick={() => setType('expense')}>
            Money out
          </button>
          <button type="button" className={type === 'income' ? 'seg-btn in active' : 'seg-btn'} onClick={() => setType('income')}>
            Money in
          </button>
        </div>
        <input placeholder="Category name (e.g. Rent, Friend loan)" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
        <ColorPicker value={color} onChange={setColor} />
        <button className="btn primary" disabled={!name.trim()}>Add category</button>
      </form>

      {[['expense', 'Money out categories'], ['income', 'Money in categories']].map(([t, title]) => (
        <section className="card" key={t}>
          <h2>{title}</h2>
          <ul className="cat-list">
            {group(t).map((c) => (
              <Row key={c._id} cat={c} reload={reload} refresh={refresh} onError={onError} />
            ))}
            {group(t).length === 0 && <li className="muted">None yet.</li>}
          </ul>
        </section>
      ))}
    </>
  );
}
