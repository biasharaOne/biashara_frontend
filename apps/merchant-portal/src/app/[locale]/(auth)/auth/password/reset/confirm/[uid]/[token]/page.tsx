'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from '@/i18n/routing';
import { useParams } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { authService } from '@/api/auth';
import { Eye, EyeOff } from 'lucide-react';

const resetPasswordSchema = z
  .object({
    new_password1: z
      .string()
      .min(8, "Password must be at least 8 characters"),
    new_password2: z
      .string()
      .min(8, "Confirm password must be at least 8 characters"),
  })
  .refine((data) => data.new_password1 === data.new_password2, {
    message: "Passwords do not match",
    path: ["new_password2"],
  });

type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordConfirmPage() {
  const t = useTranslations('Auth.reset_password_confirm');
  const router = useRouter();
  const routeParams = useParams();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    authService.initializeCsrf().catch((err) => {
      console.error('❌ [ResetPasswordConfirmPage] Failed to initialize CSRF:', err);
    });
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (data: ResetPasswordValues) => {
    console.log('📝 [ResetPasswordConfirmPage] Submitting password reset confirm');
    setIsLoading(true);
    setError(null);
    try {
      const uid = decodeURIComponent(routeParams.uid as string);
      const token = decodeURIComponent(routeParams.token as string);
      
      console.log('🚀 [ResetPasswordConfirmPage] Using decoded UID:', uid);

      await authService.confirmPasswordReset({
        uid,
        token,
        password1: data.new_password1,
        password2: data.new_password2,
      });

      console.log('✅ [ResetPasswordConfirmPage] Reset successful');
      setIsSuccess(true);
      setTimeout(() => {
        router.push('/auth/login');
      }, 3000);
    } catch (err: any) {
      console.error('❌ [ResetPasswordConfirmPage] Reset failed:', err.response?.data || err.message);
      
      const data = err.response?.data;
      let message = "An error occurred. Please try again.";
      
      if (data) {
        if (data.details?.token) message = `Token Error: ${data.details.token[0]}`;
        else if (data.token) message = `Token Error: ${data.token[0]}`;
        else if (data.detail) message = data.detail;
        else if (data.non_field_errors) message = data.non_field_errors[0];
        else if (data.message) message = data.message;
      }
      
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

      <Card className="border-0 shadow-xl bg-card rounded-2xl overflow-hidden ring-1 ring-border/50">
        <CardContent className="p-8 lg:p-10">
          {isSuccess ? (
            <div className="text-center space-y-6">
              <div className="size-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto text-emerald-500">
                <div className="size-2.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <p className="text-muted-foreground font-medium text-sm leading-relaxed">
                {t('success_message')}
              </p>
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
                  <Label htmlFor="new_password1" className="text-xs font-medium text-muted-foreground uppercase tracking-wider pl-1">
                    {t('new_password')}
                  </Label>
                  <div className="relative">
                    <Input
                      id="new_password1"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••••••"
                      className="h-12 border-border bg-background dark:bg-white/10 dark:text-gray-900 dark:border-gray-200 rounded-xl font-base dark:placeholder:text-muted-foreground/90 text-sm placeholder:text-muted-foreground/40 px-4 shadow-sm pr-12"
                      {...register('new_password1')}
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
                  {errors.new_password1 && (
                    <p className="text-[10px] text-red-500 font-medium pl-1 uppercase tracking-wider">{errors.new_password1.message}</p>
                  )}
                </div>

                <div className="flex flex-col gap-3">
                  <Label htmlFor="new_password2" className="text-xs font-medium text-muted-foreground uppercase tracking-wider pl-1">
                    {t('confirm_password')}
                  </Label>
                  <div className="relative">
                    <Input
                      id="new_password2"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="••••••••••••"
                      className="h-12 border-border bg-background dark:bg-white/10 dark:text-gray-900 dark:border-gray-200 rounded-xl font-base dark:placeholder:text-muted-foreground/90 text-sm placeholder:text-muted-foreground/40 px-4 shadow-sm pr-12"
                      {...register('new_password2')}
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
                  {errors.new_password2 && (
                    <p className="text-[10px] text-red-500 font-medium pl-1 uppercase tracking-wider">{errors.new_password2.message}</p>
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
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
