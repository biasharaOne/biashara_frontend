'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { useAuthStore } from '@/store/useAuthStore';
import { authService } from '@/api/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  LockKeyhole, 
  ShieldAlert, 
  ArrowRight, 
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

import { handleAuthRedirect } from '@/lib/auth-redirect';

export default function ForcePasswordChangePage() {
  const t = useTranslations('Auth.forcePasswordChange');
  const router = useRouter();
  const { user, setAuth } = useAuthStore();
  
  const [formData, setFormData] = useState({
    old_password: '',
    new_password1: '',
    new_password2: '',
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (formData.new_password1 !== formData.new_password2) {
      setError(t('passwordMismatch'));
      setIsLoading(false);
      return;
    }

    try {
      await authService.changePassword(formData);
      setSuccess(true);
      toast.success(t('successMessage'));
      
      // Update local state to clear the flag
      if (user) {
        const updatedUser = {
          ...user,
          must_change_password: false
        };
        setAuth(updatedUser);

        // Redirect based on role after a short delay
        setTimeout(() => {
          handleAuthRedirect(updatedUser, router);
        }, 2000);
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || err.message || t('errorMessage');
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="w-full max-w-md text-center space-y-6 animate-in fade-in zoom-in duration-500">
          <div className="inline-flex size-20 items-center justify-center rounded-3xl bg-emerald-500/10 text-emerald-500 mb-4 shadow-inner">
            <CheckCircle2 className="size-10" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">{t('successTitle')}</h1>
            <p className="text-muted-foreground">{t('successDescription')}</p>
          </div>
          <div className="flex items-center justify-center gap-2 text-sm font-medium text-emerald-600">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            {t('redirecting')}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6 relative overflow-hidden">
      {/* Abstract Background Accents */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 opacity-30 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] size-[500px] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] size-[500px] rounded-full bg-amber-500/5 blur-[120px]" />
      </div>

      <div className="w-full max-w-md space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="text-center space-y-3">
          <div className="inline-flex size-16 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500 mb-2 shadow-inner border border-amber-500/10">
            <ShieldAlert className="size-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{t('title')}</h1>
          <p className="text-muted-foreground text-sm max-w-[320px] mx-auto leading-relaxed">
            {t('description')}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 bg-card p-8 rounded-3xl border shadow-xl shadow-foreground/5">
          {error && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-destructive/5 border border-destructive/10 text-destructive text-sm animate-in fade-in slide-in-from-top-1">
              <AlertCircle className="size-4 shrink-0" />
              <p className="font-medium">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1" htmlFor="old_password">
                {t('currentPassword')}
              </label>
              <div className="relative group">
                <LockKeyhole className="absolute left-4 top-3 size-4 text-muted-foreground/50 group-focus-within:text-primary transition-colors" />
                <Input
                  id="old_password"
                  type="password"
                  required
                  className="pl-12 h-11 bg-muted/30 border-muted-foreground/10 focus:bg-background rounded-xl transition-all"
                  placeholder="••••••••"
                  value={formData.old_password}
                  onChange={(e) => setFormData({ ...formData, old_password: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1" htmlFor="new_password1">
                {t('newPassword')}
              </label>
              <div className="relative group">
                <LockKeyhole className="absolute left-4 top-3 size-4 text-muted-foreground/50 group-focus-within:text-emerald-500 transition-colors" />
                <Input
                  id="new_password1"
                  type="password"
                  required
                  className="pl-12 h-11 bg-muted/30 border-muted-foreground/10 focus:bg-background rounded-xl transition-all"
                  placeholder="••••••••"
                  value={formData.new_password1}
                  onChange={(e) => setFormData({ ...formData, new_password1: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1" htmlFor="new_password2">
                {t('confirmNewPassword')}
              </label>
              <div className="relative group">
                <LockKeyhole className="absolute left-4 top-3 size-4 text-muted-foreground/50 group-focus-within:text-emerald-500 transition-colors" />
                <Input
                  id="new_password2"
                  type="password"
                  required
                  className="pl-12 h-11 bg-muted/30 border-muted-foreground/10 focus:bg-background rounded-xl transition-all"
                  placeholder="••••••••"
                  value={formData.new_password2}
                  onChange={(e) => setFormData({ ...formData, new_password2: e.target.value })}
                />
              </div>
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 rounded-xl text-base font-semibold shadow-lg shadow-primary/20 gap-2 mt-4"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <div className="size-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
                {t('processing')}
              </span>
            ) : (
              <>
                {t('submitButton')}
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>

          <p className="text-[10px] text-center text-muted-foreground uppercase tracking-wider pt-2">
            Platform Security Enforcement
          </p>
        </form>

        <div className="text-center">
          <p className="text-xs text-muted-foreground">
            {t('securityNotice')}
          </p>
        </div>
      </div>
    </div>
  );
}
