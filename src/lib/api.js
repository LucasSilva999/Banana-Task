import { idToken } from './auth.js';

const base = (
  import.meta.env.VITE_API_BASE_URL ||
  'https://1lubb73216.execute-api.us-east-1.amazonaws.com/prod'
).replace(/\/$/, '');

async function request(path, options = {}) {
  if (!base) {
    throw new Error('URL da API não configurada. Verifique VITE_API_BASE_URL.');
  }

  const token = await idToken();
  if (!token) {
    throw new Error('Sessão expirada ou token ausente. Faça login novamente.');
  }

  const response = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      Authorization: token,
      ...options.headers
    }
  });

  if (response.status === 204) return null;

  const raw = await response.text();
  let data = null;

  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = raw;
    }
  }

  // Também aceita uma resposta Lambda proxy encapsulada em statusCode/body.
  if (data && typeof data === 'object' && 'statusCode' in data && 'body' in data) {
    const proxyBody = data.body;
    if (typeof proxyBody === 'string') {
      try {
        data = proxyBody ? JSON.parse(proxyBody) : null;
      } catch {
        data = proxyBody;
      }
    } else {
      data = proxyBody;
    }
  }

  if (!response.ok) {
    const message =
      data?.message ||
      data?.error ||
      (typeof data === 'string' ? data : null) ||
      `Erro HTTP ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export const tasksApi = {
  list: () => request('/tarefas'),

  create: (task) =>
    request('/tarefas', {
      method: 'POST',
      body: JSON.stringify(task)
    }),

  update: (id, task) =>
    request(`/tarefas/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(task)
    }),

  remove: (id) =>
    request(`/tarefas/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    })
};
