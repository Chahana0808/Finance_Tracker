import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api, clearToken, setToken } from './api.js';
import { periodRange } from './utils.js';
import Filters from './components/Filters.jsx';
import Overview from './components/Overview.jsx';
import History from './components/History.jsx';
import Categories from './components/Categories.jsx';
import TransactionForm from './components/TransactionForm.jsx';
import Login from './components/Login.jsx';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'history', label: 'History' },
  { id: 'categories', label: 'Categories' },
];

export default function App() {
  const [auth, setAuth] = useState({ loading: true, required: false, ok: false });

  useEffect(() => {
    api
      .authStatus()
      .then((s) => setAuth({ loading: false, required: s.required, ok: s.authenticated }))
      .catch(() => setAuth({ loading: false, required: false, ok: true }));
  }, []);

  if (auth.loading) return <div className="center-note">Loading…</div>;
  if (!auth.ok) {
    return (
      <Login
        onLogin={async (password) => {
          const { token } = await api.login(password);
          setToken(token);
          setAuth({ loading: false, required: true, ok: true });
        }}
      />
    );
  }
  return (
    <Tracker
      canLogout={auth.required}
      onLogout={() => {
        clearToken();
        setAuth({ loading: false, required: true, ok: false });
      }}
    />
  );
}

function Tracker({ canLogout, onLogout }) {
  const [tab, setTab] = useState('overview');
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    mode: 'month',
    anchor: new Date(),
    custom: { from: '', to: '' },
    type: '',
    category: '',
    q: '',
  });
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | {} (new) | transaction
  const [reloadKey, setReloadKey] = useState(0);

  const range = useMemo(
    () => periodRange(filters.mode, filters.anchor, filters.custom),
    [filters.mode, filters.anchor, filters.custom]
  );

  const handleError = useCallback(
    (e) => {
      if (e.status === 401) onLogout();
      else setError(e.message);
    },
    [onLogout]
  );

  const loadCategories = useCallback(() => api.categories().then(setCategories).catch(handleError), [handleError]);
  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    const f = { from: range.from, to: range.to, type: filters.type, category: filters.category, q: filters.q };
    let cancelled = false;
    Promise.all([api.transactions(f), api.summary(f)])
      .then(([t, s]) => {
        if (cancelled) return;
        setTransactions(t);
        setSummary(s);
        setError('');
      })
      .catch((e) => !cancelled && handleError(e));
    return () => {
      cancelled = true;
    };
  }, [range.from, range.to, filters.type, filters.category, filters.q, reloadKey, handleError]);

  const refresh = () => setReloadKey((k) => k + 1);

  const saveTransaction = async (data) => {
    if (editing && editing._id) await api.updateTransaction(editing._id, data);
    else await api.addTransaction(data);
    setEditing(null);
    refresh();
  };

  const deleteTransaction = async (t) => {
    if (!window.confirm('Delete this entry?')) return;
    try {
      await api.deleteTransaction(t._id);
      refresh();
    } catch (e) {
      handleError(e);
    }
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo">₹</span>
          <span>My Money</span>
        </div>
        {canLogout && (
          <button className="link-btn" onClick={onLogout}>
            Log out
          </button>
        )}
      </header>

      <nav className="tabs">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'tab active' : 'tab'} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </nav>

      {error && <div className="banner error">{error}</div>}

      {tab !== 'categories' && (
        <Filters filters={filters} setFilters={setFilters} range={range} categories={categories} showSearch={tab === 'history'} />
      )}

      {tab === 'overview' && <Overview summary={summary} range={range} filters={filters} />}
      {tab === 'history' && (
        <History transactions={transactions} onEdit={setEditing} onDelete={deleteTransaction} />
      )}
      {tab === 'categories' && (
        <Categories categories={categories} reload={loadCategories} refresh={refresh} onError={handleError} />
      )}

      <button className="fab" onClick={() => setEditing({})} aria-label="Add entry">
        <span>+</span> Add
      </button>

      {editing && (
        <TransactionForm
          initial={editing}
          categories={categories}
          onSave={saveTransaction}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
