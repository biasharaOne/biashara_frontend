'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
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
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full max-w-[500px] space-y-10 z-10"
    >
      <div className="space-y-6 text-center">
        <div className="space-y-2">
          <h1 className="text-3xl font-heading font-bold tracking-tight bg-gradient-to-b from-foreground to-foreground/60 bg-clip-text text-transparent">
            {t('title')}
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto font-medium">
            {t('subtitle')}
          </p>
        </div>
      </div>

      <Card className="border-0 shadow-2xl bg-card/80 backdrop-blur-xl rounded-[2.5rem] overflow-hidden ring-1 ring-border/50">
        <CardContent className="p-10 lg:p-12">
          <AnimatePresence mode="wait">
            {isSuccess ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center space-y-6"
              >
                <div className="size-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto text-emerald-500">
                  <div className="size-2.5 rounded-full bg-emerald-500 animate-ping" />
                </div>
                <p className="text-muted-foreground font-medium text-sm leading-relaxed">
                  {t('success_message')}
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                <AnimatePresence mode="wait">
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center gap-3 text-xs font-bold text-red-500 bg-red-500/5 p-4 rounded-2xl border border-red-500/10"
                    >
                      <div className="size-1.5 rounded-full bg-red-500" />
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="new_password1" className="text-xs font-bold text-muted-foreground/50 uppercase tracking-[0.2em] pl-1">
                      {t('new_password')}
                    </Label>
                    <Input
                      id="new_password1"
                      type="password"
                      placeholder="••••••••"
                      className="h-14 border-0 border-b-2 border-border/50 bg-muted/30 rounded-2xl focus:bg-background focus:ring-0 focus:border-primary transition-all font-semibold text-lg placeholder:text-muted-foreground/20 px-6 shadow-sm"
                      {...register('new_password1')}
                    />
                    {errors.new_password1 && (
                      <p className="text-[10px] text-red-500 font-bold pl-1 uppercase tracking-wider">{errors.new_password1.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="new_password2" className="text-xs font-bold text-muted-foreground/50 uppercase tracking-[0.2em] pl-1">
                      {t('confirm_password')}
                    </Label>
                    <Input
                      id="new_password2"
                      type="password"
                      placeholder="••••••••"
                      className="h-14 border-0 border-b-2 border-border/50 bg-muted/30 rounded-2xl focus:bg-background focus:ring-0 focus:border-primary transition-all font-semibold text-lg placeholder:text-muted-foreground/20 px-6 shadow-sm"
                      {...register('new_password2')}
                    />
                    {errors.new_password2 && (
                      <p className="text-[10px] text-red-500 font-bold pl-1 uppercase tracking-wider">{errors.new_password2.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                  <Button
                    type="submit"
                    className="w-full h-14 rounded-full bg-primary text-primary-foreground hover:shadow-2xl hover:shadow-primary/30 active:scale-[0.98] transition-all duration-500 font-bold uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-primary/20"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    ) : (
                      t('submit')
                    )}
                  </Button>
                </div>
              </form>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
}
