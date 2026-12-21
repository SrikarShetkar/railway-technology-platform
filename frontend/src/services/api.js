const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
async function request(path, options = {}) {
  const token = localStorage.getItem('railtech_token');
  const headers = { Accept:'application/json', ...(options.body ? {'Content-Type':'application/json'} : {}), ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  const url = `${API_BASE}${path}`;
  let response;
  try { response = await fetch(url, {...options,headers,signal:options.signal || AbortSignal.timeout(15000)}); }
  catch (cause) { throw new Error('Cannot reach the railway API. Start the backend and MongoDB; check the URL and port.',{cause}); }
  const type = response.headers.get('content-type') || '';
  if (!type.includes('application/json') && !type.includes('+json')) {
    const err = new Error(`API returned ${type.includes('text/html') ? 'a web page instead of JSON' : 'a non-JSON response'} (HTTP ${response.status}). Check VITE_API_URL (include /api) and the backend proxy.`);
    err.status=response.status; throw err;
  }
  let payload;
  try { payload=await response.json(); } catch { throw new Error('The API returned invalid JSON. Check the backend logs.'); }
  if (!response.ok || payload?.success === false || !payload || typeof payload !== 'object') {
    const err=new Error(payload?.message || `Request failed (HTTP ${response.status})`);err.status=response.status;err.details=payload?.errors;throw err;
  }
  return payload;
}

export const api = {
  getHealth: () => request('/health'),
  getOverview: () => request('/overview'),

  getTechnologies: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/technologies${qs ? `?${qs}` : ''}`);
  },
  getTechnology: (idOrSlug) => request(`/technologies/${encodeURIComponent(idOrSlug)}`),
  createTechnology: (body) => request('/technologies', { method: 'POST', body: JSON.stringify(body) }),
  updateTechnology: (id, body) => request(`/technologies/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteTechnology: (id) => request(`/technologies/${id}`, { method: 'DELETE' }),

  getIndiaProgress: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/india-progress${qs ? `?${qs}` : ''}`);
  },
  createIndiaProgress: (body) => request('/india-progress', { method: 'POST', body: JSON.stringify(body) }),
  updateIndiaProgress: (id, body) => request(`/india-progress/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteIndiaProgress: (id) => request(`/india-progress/${id}`, { method: 'DELETE' }),

  getFutureInnovations: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/future-innovations${qs ? `?${qs}` : ''}`);
  },
  createFutureInnovation: (body) => request('/future-innovations', { method: 'POST', body: JSON.stringify(body) }),
  updateFutureInnovation: (id, body) => request(`/future-innovations/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteFutureInnovation: (id) => request(`/future-innovations/${id}`, { method: 'DELETE' }),

  getResearch: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/research${qs ? `?${qs}` : ''}`);
  },
  createResearch: (body) => request('/research', { method: 'POST', body: JSON.stringify(body) }),
  updateResearch: (id, body) => request(`/research/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteResearch: (id) => request(`/research/${id}`, { method: 'DELETE' }),

  getAnalytics: () => request('/analytics'),
  runPrediction: (body) => request('/analytics/predict', { method: 'POST', body: JSON.stringify(body) }),

  submitFeedback: (body) => request('/feedback', { method: 'POST', body: JSON.stringify(body) }),
  getFeedback: () => request('/feedback'),
  updateFeedbackStatus: (id, status) =>
    request(`/feedback/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteFeedback: (id) => request(`/feedback/${id}`, { method: 'DELETE' }),

  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request('/auth/me'),
};

