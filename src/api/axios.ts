import axios from 'axios';
import { useAuthStore } from '@/store/useAuthStore';
import { useTenantStore } from '@/store/useTenantStore';

let csrfToken: string | null = null;

export const setCsrfToken = (token: string) => {
  csrfToken = token;
};

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1/',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: Inject Tenant ID and CSRF Token
api.interceptors.request.use(
  (config) => {
    const { tenantId } = useTenantStore.getState();

    if (tenantId) {
      config.headers['X-Tenant-ID'] = tenantId;
    }

    if (csrfToken) {
      config.headers['X-CSRFToken'] = csrfToken;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Handle 401 Unauthorized & Token Refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Avoid infinite loop by checking if the request has already been retried
    // or if the error is coming from the refresh token endpoint itself
    if (
      error.response?.status === 401 && 
      !originalRequest._retry && 
      !originalRequest.url?.includes('users/auth/token/refresh/')
    ) {
      (originalRequest as any)._retry = true;

      try {
        // Attempt to refresh the token cookie
        await api.post('users/auth/token/refresh/');
        
        // Retry the original request with the new session
        return api(originalRequest);
      } catch (refreshError) {
        // If refresh fails, clear auth state and reject
        useAuthStore.getState().clearAuth();
        return Promise.reject(refreshError);
      }
    }

    // Standard 401 handling for already retried requests or failed refreshes
    if (error.response?.status === 401) {
      useAuthStore.getState().clearAuth();
    }

    return Promise.reject(error);
  }
);


export default api;
