'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from '@/i18n/routing';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { authService } from '@/api/auth';

const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const t = useTranslations('Auth.forgot_password');
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordValues) => {
    console.log('📝 [ForgotPasswordPage] Submitting password reset request for:', data.email);
    setIsLoading(true);
    setError(null);
    try {
      console.log('🛡️ [ForgotPasswordPage] Initializing CSRF');
      await authService.initializeCsrf();
      
      console.log('🚀 [ForgotPasswordPage] Calling requestPasswordReset');
      await authService.requestPasswordReset(data.email);
      
      console.log('✅ [ForgotPasswordPage] Reset request successful');
      setIsSuccess(true);
    } catch (err: any) {
      console.error('❌ [ForgotPasswordPage] Reset request failed:', err.response?.data || err.message);
      const message = err.response?.data?.email?.[0] || err.response?.data?.detail || "An error occurred. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative w-full max-w-[500px] space-y-8 z-10 mx-auto">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-medium">
          {t('title')}
        </h1>
        <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto font-medium">
          {t('subtitle')}
        </p>
      </div>

      <Card className="border-0 shadow-xl bg-card dark:bg-white rounded-2xl overflow-hidden ring-1 ring-border/50">
        <CardContent className="p-8 lg:p-10">
          {isSuccess ? (
            <div className="text-center space-y-6">
              <div className="size-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto text-emerald-500">
                <div className="size-2.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <p className="text-muted-foreground font-medium text-sm leading-relaxed">
                {t('success_message')}
              </p>
              <Button
                onClick={() => router.push('/auth/login')}
                variant="outline"
                className="w-full h-12 rounded-xl border-border bg-background transition-all font-medium uppercase tracking-wider text-xs shadow-sm hover:bg-muted"
              >
                {t('back_to_login')}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              
              {error && (
                <div className="flex items-center gap-3 text-xs font-medium text-red-500 bg-red-500/5 p-4 rounded-xl border border-red-500/10">
                  <div className="size-1.5 rounded-full bg-red-500" />
                  {error}
                </div>
              )}

              <div className="space-y-6">
                <div className="flex flex-col gap-3">
                  <Label htmlFor="email" className="text-xs font-medium text-muted-foreground uppercase tracking-wider pl-1">
                    {t('email')}
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@company.com"
                    className="h-12 border-border bg-background dark:bg-white/10 dark:text-gray-900 dark:border-gray-200 rounded-xl text-sm font-base dark:placeholder:text-muted-foreground/90 placeholder:text-muted-foreground/40 px-4 shadow-sm"
                    {...register('email')}
                  />
                  {errors.email && (
                    <p className="text-[10px] text-red-500 font-medium pl-1 uppercase tracking-wider">{errors.email.message}</p>
                  )}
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
                    t('submit')
                  )}
                </Button>

                <div className="text-center pt-2">
                  <button 
                    type="button" 
                    onClick={() => router.push('/auth/login')}
                    className="text-xs font-medium uppercase text-gray-900/70 hover:text-gray-900/60 transition-colors duration-200"
                  >
                    {t('back_to_login')}
                  </button>
                </div>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
