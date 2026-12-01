import axios from 'axios';

export const TOKEN_KEY = 'njoro_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired/invalid session anywhere in the app sends the farmer back to login
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const isLoginCall = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !isLoginCall) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('njoro_farmer');
      window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

/** Turns any axios error into a friendly message */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ECONNABORTED') return 'The request timed out. Check your connection.';
  if (error.request && !error.response) return 'Cannot reach the server. Check your internet connection.';
  return fallback;
}

export const formatKES = (n) =>
  new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(Number(n) || 0);

export const formatNumber = (n) => new Intl.NumberFormat('en-KE').format(Number(n) || 0);

export default api;
