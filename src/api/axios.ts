import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Future interceptors for JWT and X-Tenant-ID will be added here
api.interceptors.request.use((config) => {
  return config;
});

export default api;
