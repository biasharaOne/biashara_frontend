'use client';

import React, { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useTenantStore } from '@/store/useTenantStore';
import { authService } from '@/api/auth';

import { useQuery } from '@tanstack/react-query';

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const { setAuth, clearAuth } = useAuthStore();
  const { setTenantId } = useTenantStore();
  const [isHydrated, setIsHydrated] = useState(false);

  // Initial session hydration
  const { isLoading } = useQuery({
    queryKey: ['session'],
    queryFn: async () => {
      try {
        await authService.initializeCsrf();
        const user = await authService.getUser();
        if (user) {
          setAuth({
            id: user.id,
            email: user.email,
            name: user.name,
            phone_number: user.phone_number,
            role: user.role,
            is_superuser: user.is_superuser,
            tenant: user.tenant,
            is_onboarded: user.is_onboarded,
            must_change_password: user.must_change_password,
          });
          
          // For regular users, enforce their assigned tenant
          // For superusers, preserve the currently selected tenant from persistent storage
          if (!user.is_superuser) {
            setTenantId(user.tenant?.id || null);
          }
        }
        return user;
      } catch (error) {
        clearAuth();
        setTenantId(null);
        throw error;
      } finally {
        setIsHydrated(true);
      }
    },
    retry: false,
    staleTime: Infinity, // The session is hydrated once per app load
  });

  // Removed SplashScreen blocking to prevent the annoying loading page
  // The app will render immediately and hydrate the session in the background

  return <>{children}</>;
};
