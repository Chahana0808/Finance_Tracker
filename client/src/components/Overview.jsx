import React, { useMemo } from 'react';
import { fmt, parseYmd } from '../utils.js';

function Donut({ rows, total }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg viewBox="0 0 140 140" className="donut" role="img" aria-label="Spending by category">
      <circle cx="70" cy="70" r={r} fill="none" stroke="var(--line)" strokeWidth="18" />
      {rows.map((row) => {
        const len = (row.total / total) * c;
        const el = (
          <circle
            key={row.categoryId}
            cx="70"
            cy="70"
            r={r}
            fill="none"
            stroke={row.color}
            strokeWidth="18"
            strokeDasharray={`${len} ${c - len}`}
            strokeDashoffset={-offset}
            transform="rotate(-90 70 70)"
          />
        );
        offset += len;
        return el;
      })}
    </svg>
  );
}

function Breakdown({ title, rows, total, emptyText }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {rows.length === 0 ? (
        <p className="muted">{emptyText}</p>
      ) : (
        <div className="breakdown">
          <div className="donut-wrap">
            <Donut rows={rows} total={total} />
            <div className="donut-center">
              <small>Total</small>
              <strong>{fmt(total)}</strong>
            </div>
          </div>
          <ul className="legend">
            {rows.map((r) => {
              const pct = (r.total / total) * 100;
              return (
                <li key={r.categoryId}>
                  <div className="legend-head">
                    <span className="dot" style={{ background: r.color }} />
                    <span className="legend-name">{r.name}</span>
                    <span className="legend-amt">{fmt(r.total)}</span>
                    <span className="legend-pct">{pct.toFixed(0)}%</span>
                  </div>
                  <div className="bar">
                    <div style={{ width: `${pct}%`, background: r.color }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}

function Trend({ daily }) {
  const { bars, byMonth } = useMemo(() => {
    if (daily.length === 0) return { bars: [], byMonth: false };
    const first = parseYmd(daily[0].date);
    const last = parseYmd(daily[daily.length - 1].date);
    const spanDays = (last - first) / 86400000;
    const byMonth = spanDays > 62;
    const map = new Map();
    for (const d of daily) {
      const key = byMonth ? d.date.slice(0, 7) : d.date;
      const row = map.get(key) || { key, income: 0, expense: 0 };
      row.income += d.income;
      row.expense += d.expense;
      map.set(key, row);
    }
    return { bars: [...map.values()], byMonth };
  }, [daily]);

  if (bars.length === 0) return null;
  const max = Math.max(...bars.flatMap((b) => [b.income, b.expense]), 1);
  const label = (key) => {
    const d = byMonth ? parseYmd(`${key}-01`) : parseYmd(key);
    return byMonth
      ? d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
      : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  return (
    <section className="card">
      <h2>{byMonth ? 'Month by month' : 'Day by day'}</h2>
      <div className="trend">
        {bars.map((b) => (
          <div className="trend-col" key={b.key} title={`${label(b.key)}  In ${fmt(b.income)}  Out ${fmt(b.expense)}`}>
            <div className="trend-bars">
              <div className="tbar in" style={{ height: `${(b.income / max) * 100}%` }} />
              <div className="tbar out" style={{ height: `${(b.expense / max) * 100}%` }} />
            </div>
            <span>{label(b.key)}</span>
          </div>
        ))}
      </div>
      <div className="key">
        <span><i className="dot in" /> Money in</span>
        <span><i className="dot out" /> Money out</span>
      </div>
    </section>
  );
}

export default function Overview({ summary, range, filters }) {
  if (!summary) return <div className="center-note">Loading…</div>;

  const expenseRows = summary.byCategory.filter((r) => r.type === 'expense');
  const incomeRows = summary.byCategory.filter((r) => r.type === 'income');
  const top = expenseRows[0];
  const topPct = top && summary.expense ? Math.round((top.total / summary.expense) * 100) : 0;
  const showExpense = filters.type !== 'income';
  const showIncome = filters.type !== 'expense';

  return (
    <>
      <div className="cards">
        <div className="card stat in">
          <small>Money in</small>
          <strong>{fmt(summary.income)}</strong>
        </div>
        <div className="card stat out">
          <small>Money out</small>
          <strong>{fmt(summary.expense)}</strong>
        </div>
        <div className={`card stat bal ${summary.balance < 0 ? 'neg' : ''}`}>
          <small>Left over</small>
          <strong>{fmt(summary.balance)}</strong>
        </div>
      </div>

      {top && showExpense && (
        <div className="insight">
          Most of your money went on <b style={{ color: top.color }}>{top.name}</b> — {fmt(top.total)} ({topPct}% of what you spent
          {range.label !== 'All time' ? ` in ${range.label}` : ''}).
        </div>
      )}
      {summary.count === 0 && <div className="insight">No entries for this selection yet. Tap “+ Add” to record one.</div>}

      {showExpense && (
        <Breakdown title="Where your money went" rows={expenseRows} total={summary.expense} emptyText="No spending in this selection." />
      )}
      {showIncome && (
        <Breakdown title="Where your money came from" rows={incomeRows} total={summary.income} emptyText="No money received in this selection." />
      )}
      <Trend daily={summary.daily} />
    </>
  );
}
