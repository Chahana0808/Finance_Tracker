const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
export const fmt = (n) => money.format(n || 0);

const pad = (n) => String(n).padStart(2, '0');
export const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseYmd = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const today = () => ymd(new Date());

const short = { day: 'numeric', month: 'short' };
const full = { day: 'numeric', month: 'short', year: 'numeric' };

export const fmtDay = (s) =>
  parseYmd(s).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

export const PERIODS = [
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
  { id: 'year', label: 'Year' },
  { id: 'all', label: 'All time' },
  { id: 'custom', label: 'Custom' },
];

// Returns { from, to, label } for a period mode around an anchor date. Weeks run Monday-Sunday.
export function periodRange(mode, anchor, custom) {
  if (mode === 'week') {
    const start = new Date(anchor);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    return {
      from: ymd(start),
      to: ymd(end),
      label: `${start.toLocaleDateString('en-IN', short)} – ${end.toLocaleDateString('en-IN', full)}`,
    };
  }
  if (mode === 'month') {
    const start = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
    const end = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
    return {
      from: ymd(start),
      to: ymd(end),
      label: start.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
    };
  }
  if (mode === 'year') {
    const y = anchor.getFullYear();
    return { from: `${y}-01-01`, to: `${y}-12-31`, label: String(y) };
  }
  if (mode === 'custom') {
    const from = custom.from || '';
    const to = custom.to || '';
    const label =
      from && to ? `${parseYmd(from).toLocaleDateString('en-IN', full)} – ${parseYmd(to).toLocaleDateString('en-IN', full)}` : 'Pick dates';
    return { from, to, label };
  }
  return { from: '', to: '', label: 'All time' };
}

export function shiftAnchor(mode, anchor, dir) {
  const d = new Date(anchor);
  if (mode === 'week') d.setDate(d.getDate() + 7 * dir);
  if (mode === 'month') d.setMonth(d.getMonth() + dir, 1);
  if (mode === 'year') d.setFullYear(d.getFullYear() + dir);
  return d;
}

export const PALETTE = [
  '#e8833a', '#d9a21b', '#2f9e6b', '#2bb3a8', '#3a86c8', '#5b6fd6',
  '#9b6bd3', '#c85fa1', '#d9626b', '#8a6f5a', '#8a8f98', '#4a5568',
];
