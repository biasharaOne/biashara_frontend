/**
 * Edge-Aware API Client
 * Targets local Caddy reverse proxy at /api/v1/ or configured host
 */

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://localhost:8000/api/v1'
    : '/api/v1');

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  status: number;
}

export async function edgeFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const cleanEndpoint = endpoint.replace(/^\//, '');
  const url = `${BASE_URL.replace(/\/$/, '')}/${cleanEndpoint}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  // Never attach stale JWT tokens on login endpoints
  const isAuthLogin = cleanEndpoint.startsWith('users/auth/cashier-login');
  if (typeof window !== 'undefined' && !isAuthLogin) {
    const token = localStorage.getItem('biashara_pos_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    const contentType = res.headers.get('content-type');
    const isJson = contentType && contentType.includes('application/json');
    const raw = isJson ? await res.json() : null;

    if (!res.ok) {
      const errorMessage =
        raw?.details?.detail?.[0] ||
        raw?.details?.pin?.[0] ||
        raw?.details?.password?.[0] ||
        raw?.details?.non_field_errors?.[0] ||
        (Array.isArray(raw?.detail) ? raw.detail[0] : raw?.detail) ||
        raw?.message ||
        `HTTP error ${res.status}`;
      return { status: res.status, error: errorMessage };
    }

    // Unwrap CentralResponseRenderer: { success: true, code: "success", data: ... }
    const unwrapped =
      raw && typeof raw === 'object' && 'success' in raw && 'data' in raw
        ? (raw.data as T)
        : (raw as T);

    return { status: res.status, data: unwrapped };
  } catch (err: unknown) {
    return {
      status: 0,
      error: err instanceof Error ? err.message : 'Network disconnected from edge appliance.',
    };
  }
}
