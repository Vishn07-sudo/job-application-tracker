const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Cannot reach the API. Check that the backend is running.');
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.message || `Request failed (${response.status}).`);
  }
  return result;
}

export const jobsApi = {
  async getAll() {
    const result = await request('/jobs');
    return result.data;
  },
  async create(payload) {
    const result = await request('/jobs', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return result.data;
  },
  async update(id, payload) {
    const result = await request(`/jobs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return result.data;
  },
  async remove(id) {
    return request(`/jobs/${id}`, { method: 'DELETE' });
  },
};
