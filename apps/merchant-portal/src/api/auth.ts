import api, { setCsrfToken } from './axios';

export interface UserResponse {
  id: string;
  email: string;
  name: string;
  phone_number?: string;
  role: string;
  is_verified: boolean;
  tenant: {
    id: string;
    name: string;
    subdomain: string;
    base_currency?: string;
    current_exchange_rate?: string;
  } | null;
  is_onboarded: boolean;
  is_superuser: boolean;
  must_change_password: boolean;
}

export const authService = {
  /**
   * Initializes CSRF protection by fetching the token from the handshake endpoint.
   */
  initializeCsrf: async () => {
    const response = await api.get('csrf/');
    if (response.data.csrfToken) {
      setCsrfToken(response.data.csrfToken);
    }
    return response.data;
  },

  /**
   * Fetches the current authenticated user's details.
   */
  getUser: async (): Promise<UserResponse> => {
    const response = await api.get('users/auth/user/');
    return response.data;
  },

  /**
   * Updates the current authenticated user's profile details.
   */
  updateProfile: async (userId: string, data: { name?: string; phone_number?: string }) => {
    const response = await api.patch(`users/${userId}/`, data);
    return response.data;
  },

  /**
   * Registers a new user.
   */
  register: async (data: any) => {
    const response = await api.post('users/auth/tenant-registrations/', data);
    return response.data;
  },

  /**
   * Requests a password reset link.
   */
  requestPasswordReset: async (email: string) => {
    console.log('🔑 [authService] Requesting password reset for:', email);
    const response = await api.post('users/auth/password/reset/', { email });
    console.log('✅ [authService] Reset request success:', response.data);
    return response.data;
  },

  /**
   * Confirms password reset with uid, token and new password.
   */
  confirmPasswordReset: async (data: { uid: string; token: string; password1: string; password2: string }) => {
    console.log('🔐 [authService] Confirming password reset for UID:', data.uid);
    
    // dj-rest-auth exact specs: uid, token, new_password1, new_password2
    const response = await api.post('users/auth/password/reset/confirm/', {
      uid: data.uid,
      token: data.token,
      new_password1: data.password1,
      new_password2: data.password2
    });
    
    console.log('✅ [authService] Password reset confirm success');
    return response.data;
  },

  /**
   * Exchanges an impersonation magic token for actual session tokens.
   */
  exchangeImpersonationToken: async (token: string) => {
    console.log('🛡️ [authService] Exchanging impersonation token');
    const response = await api.post('users/auth/impersonation-sessions/', { token });
    console.log('✅ [authService] Token exchange success');
    return response.data;
  },

  /**
   * Changes the current user's password.
   */
  changePassword: async (data: any) => {
    const response = await api.post('users/auth/password/change/', data);
    return response.data;
  },

  /**
   * Logs out the current user and clears session cookies on the backend.
   */
  logout: async () => {
    await api.post('users/auth/logout/');
  },
};
