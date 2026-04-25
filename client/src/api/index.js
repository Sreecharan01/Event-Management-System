import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ─────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login',    data),
  me:       ()     => api.get('/auth/me'),
};

// ── Events ───────────────────────────────────────────────
export const eventsAPI = {
  getAll:   (params) => api.get('/events', { params }),
  getById:  (id)     => api.get(`/events/${id}`),
  getMy:    ()       => api.get('/events/my'),
  create:   (data)   => api.post('/events', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update:   (id, d)  => api.put(`/events/${id}`, d, { headers: { 'Content-Type': 'multipart/form-data' } }),
  remove:   (id)     => api.delete(`/events/${id}`),
};

// ── Tickets ──────────────────────────────────────────────
export const ticketsAPI = {
  purchase: (data) => api.post('/tickets/purchase', data),
  getMy:    ()     => api.get('/tickets/my'),
  getById:  (id)   => api.get(`/tickets/${id}`),
  pdfUrl:   (id)   => `${API_BASE}/tickets/${id}/pdf`,
  cancel:   (id)   => api.delete(`/tickets/${id}`),
};

// ── RSVP ─────────────────────────────────────────────────
export const rsvpAPI = {
  create: (event_id) => api.post('/rsvp', { event_id }),
  getMy:  ()         => api.get('/rsvp/my'),
  cancel: (id)       => api.delete(`/rsvp/${id}`),
};

// ── Check-in ─────────────────────────────────────────────
export const checkinAPI = {
  scan:      (ticket_id) => api.post('/checkin/scan', { ticket_id }),
  getByEvent:(event_id)  => api.get(`/checkin/event/${event_id}`),
};

export default api;
