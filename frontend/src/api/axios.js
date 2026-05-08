import axios from 'axios';

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`,
  headers: { 'Content-Type': 'application/json' },
  timeout: 60000, // 60s — GA can take a while
});

// Request interceptor: attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: only redirect on 401 for NON-auth-check calls
// The /auth/me check on startup handles its own error — we must NOT redirect there
// or the app will flash to /login every time the page loads while still verifying
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthCheck = error.config?.url?.includes('/auth/me');
    if (error.response?.status === 401 && !isAuthCheck) {
      localStorage.removeItem('token');
      localStorage.removeItem('admin');
      // Use replace so back button doesn't loop
      window.location.replace('/login');
    }
    return Promise.reject(error);
  }
);

export default api;
