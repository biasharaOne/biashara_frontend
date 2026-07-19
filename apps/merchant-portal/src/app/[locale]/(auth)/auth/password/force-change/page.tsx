'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { useAuthStore } from '@/store/useAuthStore';
import { authService } from '@/api/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import {
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff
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
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
      <div className="min-h-screen flex items-center justify-center bg-card dark:bg-white p-6">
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
    <div className="relative w-full max-w-[500px] space-y-8 z-10 mx-auto">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-medium">
          {t('title')}
        </h1>
        <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto font-medium">
          {t('description')}
        </p>
      </div>

      <Card className="border-0 shadow-xl bg-card dark:bg-white rounded-2xl overflow-hidden ring-1 ring-border/50">
        <CardContent className="p-8 lg:p-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="flex items-center gap-3 text-xs font-medium text-red-500 bg-red-500/5 p-4 rounded-xl border border-red-500/10">
                <div className="size-1.5 rounded-full bg-red-500" />
                {error}
              </div>
            )}

            <div className="space-y-6">
              <div className="flex flex-col gap-3">
                <Label htmlFor="old_password" className="text-xs font-medium text-muted-foreground uppercase tracking-wider pl-1">
                  {t('currentPassword')}
                </Label>
                <div className="relative">
                  <Input
                    id="old_password"
                    type={showOldPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••••••"
                    className="h-12 border-border bg-background dark:bg-white/10 dark:text-gray-900 dark:border-gray-200 rounded-xl font-base dark:placeholder:text-muted-foreground/90 text-sm placeholder:text-muted-foreground/40 px-4 shadow-sm pr-12"
                    value={formData.old_password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, old_password: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowOldPassword(!showOldPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-900/60 cursor-pointer outline-none focus:text-gray-200"
                    aria-label={showOldPassword ? "Hide password" : "Show password"}
                  >
                    {showOldPassword ? (
                      <EyeOff className="size-5" />
                    ) : (
                      <Eye className="size-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Label htmlFor="new_password1" className="text-xs font-medium text-muted-foreground uppercase tracking-wider pl-1">
                  {t('newPassword')}
                </Label>
                <div className="relative">
                  <Input
                    id="new_password1"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••••••"
                    className="h-12 border-border bg-background dark:bg-white/10 dark:text-gray-900 dark:border-gray-200 rounded-xl font-base dark:placeholder:text-muted-foreground/90 text-sm placeholder:text-muted-foreground/40 px-4 shadow-sm pr-12"
                    value={formData.new_password1}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, new_password1: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-900/60 cursor-pointer outline-none focus:text-gray-200"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="size-5" />
                    ) : (
                      <Eye className="size-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Label htmlFor="new_password2" className="text-xs font-medium text-muted-foreground uppercase tracking-wider pl-1">
                  {t('confirmNewPassword')}
                </Label>
                <div className="relative">
                  <Input
                    id="new_password2"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••••••"
                    className="h-12 border-border bg-background dark:bg-white/10 dark:text-gray-900 dark:border-gray-200 rounded-xl font-base dark:placeholder:text-muted-foreground/90 text-sm placeholder:text-muted-foreground/40 px-4 shadow-sm pr-12"
                    value={formData.new_password2}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, new_password2: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-900/60 cursor-pointer outline-none focus:text-gray-200"
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="size-5" />
                    ) : (
                      <Eye className="size-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-6 pt-2">
              <Button 
                type="submit" 
                className="w-full h-12 rounded-xl bg-[#1a1414] text-white hover:bg-[#1a1414]/90 transition-all font-medium uppercase tracking-wider text-xs shadow-sm"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="h-4 w-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />
                ) : (
                  t('submitButton')
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      
      <div className="text-center pt-2">
        <p className="text-xs text-muted-foreground">
          {t('securityNotice')}
        </p>
      </div>
    </div>
  );
}
