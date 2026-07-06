'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@/i18n/routing';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Loader2, AlertCircle } from 'lucide-react';
import { authService } from '@/api/auth';
import { useAuthStore } from '@/store/useAuthStore';
import { useTenantStore } from '@/store/useTenantStore';
import { Button } from '@/components/ui/button';

/**
 * ImpersonateHandshakePage
 * 
 * A high-utility, minimalist bridge page that exchanges a temporary 
 * magic token for a secure tenant session.
 */
export default function ImpersonateHandshakePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const { setTenantId } = useTenantStore();
  
  const [status, setStatus] = React.useState<'initializing' | 'authenticating' | 'ready' | 'error'>('initializing');
  const [error, setError] = React.useState<string | null>(null);

  const token = searchParams.get('token');

  React.useEffect(() => {
    const performHandshake = async () => {
      if (!token) {
        setStatus('error');
        setError('No impersonation token provided');
        return;
      }

      try {
        setStatus('authenticating');
        
        // 1. Exchange magic token for session cookies
        await authService.exchangeImpersonationToken(token);
        
        // 2. Hydrate the impersonated user profile
        const user = await authService.getUser();
        
        if (user) {
          // 3. Update global state
          setAuth(user);
          if (user.tenant?.id) {
            setTenantId(user.tenant.id);
          }
          
          setStatus('ready');
          
          // 4. Smooth transition to dashboard
          setTimeout(() => {
            router.push('/dashboard');
          }, 800);
        } else {
          throw new Error('Failed to retrieve impersonated profile');
        }
      } catch (err: any) {
        console.error('🛡️ [ImpersonateHandshake] Failed:', err);
        setStatus('error');
        setError(err.response?.data?.detail || 'Your support session could not be initialized. It may have expired.');
      }
    };

    performHandshake();
  }, [token, router, setAuth, setTenantId]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 selection:bg-primary/10">
      <AnimatePresence mode="wait">
        {status === 'error' ? (
          <ErrorState key="error" error={error} />
        ) : (
          <LoadingState key="loading" status={status} />
        )}
      </AnimatePresence>
      
      {/* Absolute Bottom Branding (Subtle) */}
      <footer className="absolute bottom-8 left-0 w-full text-center opacity-20">
        <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-muted-foreground">
          Biashara Secure Handshake
        </span>
      </footer>
    </div>
  );
}

/**
 * Minimalist Loading/Handshake UI
 */
function LoadingState({ status }: { status: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex flex-col items-center space-y-10"
    >
      <div className="relative">
        <div className="size-16 bg-primary/5 rounded-2xl flex items-center justify-center relative z-10 border border-primary/10">
          <ShieldCheck className="size-8 text-primary" />
        </div>
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 bg-primary/20 rounded-2xl z-0"
        />
      </div>

      <div className="space-y-4 text-center">
        <h2 className="text-xl font-semibold tracking-tight">
          {status === 'ready' ? 'Access Granted' : 'Support Handshake'}
        </h2>
        <div className="flex items-center justify-center gap-3">
          <Loader2 className="size-3 animate-spin text-primary" />
          <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-widest">
            {status === 'ready' ? 'Entering Dashboard' : 'Verifying Session Credentials'}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Clean Error UI
 */
function ErrorState({ error }: { error: string | null }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-sm text-center space-y-8"
    >
      <div className="size-16 bg-destructive/5 rounded-full flex items-center justify-center mx-auto">
        <AlertCircle className="size-8 text-destructive" />
      </div>
      <div className="space-y-3">
        <h3 className="text-xl font-semibold tracking-tight text-foreground">Session Initialization Failed</h3>
        <p className="text-muted-foreground text-sm leading-relaxed px-4">
          {error}
        </p>
      </div>
      <Button 
        variant="outline" 
        className="h-12 rounded-xl px-8 font-medium border-border/50 hover:bg-muted/50 transition-all"
        onClick={() => window.close()}
      >
        Close Session
      </Button>
    </motion.div>
  );
}
