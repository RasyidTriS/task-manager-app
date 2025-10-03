import axios from 'axios';
import { useAuthStore } from '@/app/stores/auth.store';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

// Instance untuk rute yang memerlukan otentikasi (sudah ada)
const api = axios.create({
  baseURL: API_URL,
});

// Instance BARU untuk rute publik (login, register)
export const apiPublic = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Hanya clear auth jika bukan dari halaman login/register
      if (!['/auth/login', '/auth/register'].includes(error.config.url)) {
        useAuthStore.getState().clearAuth();
      }
    }
    return Promise.reject(error);
  }
);

export default api;