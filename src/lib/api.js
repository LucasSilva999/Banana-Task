import { idToken } from './auth.js';

const base = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  if (!base) throw new Error('Configure VITE_API_BASE_URL no arquivo .env.local.');
  const token = await idToken();
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: token } : {}),
      ...options.headers
    }
  });

  if (response.status === 204) return null;
  const body = await response.text();
  let data = null;
  try { data = body ? JSON.parse(body) : null; } catch { data = body; }
  if (!response.ok) {
    const message = data?.message || data?.error || `Erro HTTP ${response.status}`;
    throw new Error(message);
  }
  return data;
}

export const tasksApi = {
  list: () => request('/tarefas'),
  create: (task) => request('/tarefas', { method: 'POST', body: JSON.stringify(task) }),
  update: (id, task) => request(`/tarefas/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(task) }),
  remove: (id) => request(`/tarefas/${encodeURIComponent(id)}`, { method: 'DELETE' })
};
