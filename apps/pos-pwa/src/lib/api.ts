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
  const url = `${BASE_URL.replace(/\/$/, '')}/${endpoint.replace(/^\//, '')}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (typeof window !== 'undefined') {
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
    const data = isJson ? await res.json() : null;

    if (!res.ok) {
      const errorMessage =
        data?.details?.detail?.[0] ||
        data?.details?.pin?.[0] ||
        data?.details?.password?.[0] ||
        (Array.isArray(data?.detail) ? data?.detail[0] : data?.detail) ||
        data?.message ||
        `HTTP error ${res.status}`;
      return { status: res.status, error: errorMessage };
    }

    return { status: res.status, data };
  } catch (err: any) {
    return {
      status: 0,
      error: err?.message || 'Network disconnected from edge appliance.',
    };
  }
}
