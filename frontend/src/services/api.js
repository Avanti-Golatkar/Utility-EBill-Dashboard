import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(config => {
  const t = localStorage.getItem('ebill_token');
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    const code = err.response?.data?.code;
    if (err.response?.status === 401 && code) {
      localStorage.removeItem('ebill_token');
      window.dispatchEvent(new CustomEvent('auth:expired', { detail: { code } }));
    }
    return Promise.reject(err);
  }
);

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const dashboardAPI = {
  getOverview:      () => api.get('/dashboard/overview'),
  getTrends:        () => api.get('/dashboard/trends'),
  getChannelMetrics:() => api.get('/dashboard/channel-metrics'),
};

// ── Anomalies ─────────────────────────────────────────────────────────────────
export const anomalyAPI = {
  getAll:          params => api.get('/anomalies', { params }),
  getById:         id     => api.get(`/anomalies/${id}`),
  getFilterOptions:()     => api.get('/anomalies/filter-options'),
  exportData:      (params, format='excel') =>
    api.get('/anomalies/export', { params:{ ...params, format }, responseType:'blob' }),
};

// ── Customer audit ────────────────────────────────────────────────────────────
export const auditAPI = {
  getCustomerHistory: custId => api.get(`/customer/${custId}/history`),
};

// ── Export logs ───────────────────────────────────────────────────────────────
export const exportAPI = {
  log:     data => api.post('/export/log', data),
  getLogs: ()   => api.get('/export/logs'),
};

export default api;
