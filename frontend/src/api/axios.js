
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8014/api/',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach JWT access token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('crm_access_token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
