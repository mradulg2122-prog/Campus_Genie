// ============================================================
// services/api.js — Axios instance with interceptors + retry
// ============================================================
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

// ── Create Axios instance ────────────────────────────────────
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000, // 30 seconds
  withCredentials: true, // Send cookies (refresh token)
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Track if we're already refreshing ───────────────────────
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// ── Helper: read token from persisted Zustand store ─────────
function getStoredToken() {
  try {
    const stored = localStorage.getItem('campusgenie-auth');
    if (stored) {
      const { state } = JSON.parse(stored);
      return state?.accessToken || null;
    }
  } catch {
    // Ignore parse errors
  }
  return null;
}

// ── Helper: clear persisted auth and redirect ───────────────
function forceLogout() {
  localStorage.removeItem('campusgenie-auth');
  // Only redirect if not already on a public page
  if (!['/login', '/register', '/'].includes(window.location.pathname)) {
    window.location.href = '/login';
  }
}

// ── Simple Client-Side UUID Generator ───────────────────────
function generateUUID() {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
  } catch {}
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ── Request interceptor: attach access token + Request ID ───
api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Attach a unique X-Request-ID to trace this request end-to-end
    config.headers['X-Request-ID'] = generateUUID();
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: handle 401 + auto-refresh ─────────
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Queue request while refresh is in progress
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const response = await api.post('/auth/refresh');
        const { accessToken } = response.data.data;

        // Update stored token
        try {
          const stored = localStorage.getItem('campusgenie-auth');
          if (stored) {
            const parsed = JSON.parse(stored);
            parsed.state.accessToken = accessToken;
            localStorage.setItem('campusgenie-auth', JSON.stringify(parsed));
          }
        } catch {}

        processQueue(null, accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        forceLogout();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Normalize client-side timeout errors
    if (error.code === 'ECONNABORTED' && error.message.includes('timeout')) {
      error.message = 'Request timed out. Please try again.';
      error.isTimeout = true;
    } else if (!error.response && error.message === 'Network Error') {
      error.message = 'Network error. Please check your internet connection.';
      error.isNetworkError = true;
    }

    return Promise.reject(error);
  }
);

// ── Retry logic for network errors ───────────────────────────
const withRetry = async (fn, retries = 2, delay = 500) => {
  try {
    return await fn();
  } catch (error) {
    if (retries > 0 && !error.response) {
      // Only retry on network errors, not API errors
      await new Promise((res) => setTimeout(res, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
};

export { withRetry };
export default api;
