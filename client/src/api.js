const TOKEN_KEY = 'ft_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY) || '';
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

async function request(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Something went wrong');
    err.status = res.status;
    throw err;
  }
  return data;
}

const qs = (params) => {
  const p = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => v && p.set(k, v));
  return p.toString();
};

export const api = {
  authStatus: () => request('GET', '/api/auth/status'),
  login: (password) => request('POST', '/api/auth/login', { password }),
  categories: () => request('GET', '/api/categories'),
  addCategory: (c) => request('POST', '/api/categories', c),
  updateCategory: (id, c) => request('PUT', `/api/categories/${id}`, c),
  deleteCategory: (id) => request('DELETE', `/api/categories/${id}`),
  transactions: (f) => request('GET', `/api/transactions?${qs(f)}`),
  summary: (f) => request('GET', `/api/transactions/summary?${qs(f)}`),
  addTransaction: (t) => request('POST', '/api/transactions', t),
  updateTransaction: (id, t) => request('PUT', `/api/transactions/${id}`, t),
  deleteTransaction: (id) => request('DELETE', `/api/transactions/${id}`),
};
