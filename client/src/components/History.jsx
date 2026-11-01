import React, { useMemo } from 'react';
import { fmt, fmtDay } from '../utils.js';

export default function History({ transactions, onEdit, onDelete }) {
  const groups = useMemo(() => {
    const map = new Map();
    for (const t of transactions) {
      if (!map.has(t.date)) map.set(t.date, []);
      map.get(t.date).push(t);
    }
    return [...map.entries()].map(([date, items]) => ({
      date,
      items,
      net: items.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0),
    }));
  }, [transactions]);

  if (groups.length === 0) {
    return <div className="card center-note">Nothing here yet. Tap “+ Add” to record your first entry.</div>;
  }

  return (
    <div className="history">
      {groups.map((g) => (
        <section className="card day" key={g.date}>
          <div className="day-head">
            <span>{fmtDay(g.date)}</span>
            <span className={g.net >= 0 ? 'in-text' : 'out-text'}>
              {g.net >= 0 ? '+' : '−'}
              {fmt(Math.abs(g.net))}
            </span>
          </div>
          {g.items.map((t) => (
            <div className="tx" key={t._id}>
              <span className="dot big" style={{ background: t.category.color }} />
              <div className="tx-main">
                <div className="tx-cat">{t.category.name}</div>
                {t.note && <div className="tx-note">{t.note}</div>}
              </div>
              <div className={`tx-amt ${t.type === 'income' ? 'in-text' : 'out-text'}`}>
                {t.type === 'income' ? '+' : '−'}
                {fmt(t.amount)}
              </div>
              <div className="tx-actions">
                <button className="icon-btn small" onClick={() => onEdit(t)} aria-label="Edit">✎</button>
                <button className="icon-btn small danger" onClick={() => onDelete(t)} aria-label="Delete">🗑</button>
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
