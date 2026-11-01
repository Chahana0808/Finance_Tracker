import React from 'react';
import { PERIODS, shiftAnchor } from '../utils.js';

export default function Filters({ filters, setFilters, range, categories, showSearch }) {
  const set = (patch) => setFilters((f) => ({ ...f, ...patch }));
  const navigable = ['week', 'month', 'year'].includes(filters.mode);
  const visibleCats = categories.filter((c) => !filters.type || c.type === filters.type);

  return (
    <section className="card filters">
      <div className="chips">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            className={filters.mode === p.id ? 'chip active' : 'chip'}
            onClick={() => set({ mode: p.id, anchor: new Date() })}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="period-row">
        {navigable && (
          <button className="icon-btn" onClick={() => set({ anchor: shiftAnchor(filters.mode, filters.anchor, -1) })} aria-label="Previous">
            ‹
          </button>
        )}
        <div className="period-label">{range.label}</div>
        {navigable && (
          <button className="icon-btn" onClick={() => set({ anchor: shiftAnchor(filters.mode, filters.anchor, 1) })} aria-label="Next">
            ›
          </button>
        )}
      </div>

      {filters.mode === 'custom' && (
        <div className="row two">
          <label>
            From
            <input type="date" value={filters.custom.from} onChange={(e) => set({ custom: { ...filters.custom, from: e.target.value } })} />
          </label>
          <label>
            To
            <input type="date" value={filters.custom.to} onChange={(e) => set({ custom: { ...filters.custom, to: e.target.value } })} />
          </label>
        </div>
      )}

      <div className="row two">
        <label>
          Show
          <select value={filters.type} onChange={(e) => set({ type: e.target.value, category: '' })}>
            <option value="">Money in &amp; out</option>
            <option value="income">Money in only</option>
            <option value="expense">Money out only</option>
          </select>
        </label>
        <label>
          Category
          <select value={filters.category} onChange={(e) => set({ category: e.target.value })}>
            <option value="">All categories</option>
            {visibleCats.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {showSearch && (
        <input
          type="search"
          placeholder="Search notes (e.g. a friend's name)…"
          value={filters.q}
          onChange={(e) => set({ q: e.target.value })}
        />
      )}
    </section>
  );
}
