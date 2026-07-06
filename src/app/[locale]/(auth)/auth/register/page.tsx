'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from '@/i18n/routing';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { authService } from '@/api/auth';
import { User, Lock, Mail, Rocket, ShieldCheck } from 'lucide-react';

const registerSchema = z.object({
  name: z.string().min(2, "Name is too short"),
  email_or_username: z.string().min(3, "Must be at least 3 characters"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const t = useTranslations('Auth.register');
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError: setFieldError,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true);
    setError(null);
    try {
      await authService.initializeCsrf();
      await authService.register({
        name: data.name,
        email_or_username: data.email_or_username,
        password: data.password,
      });
      
      // Successfully registered - send to login
      router.push('/auth/login');
    } catch (err: any) {
      const backendError = err.response?.data;
      
      if (backendError?.details) {
        Object.keys(backendError.details).forEach((field) => {
          setFieldError(field as any, {
            type: 'manual',
            message: backendError.details[field][0],
          });
        });
        setError("Please correct the errors below.");
      } else {
        setError(backendError?.message || "Registration failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full max-w-[480px] space-y-8 z-10"
    >
      <div className="space-y-4 text-center">
        <h1 className="text-4xl font-heading font-black tracking-tight text-foreground">
          {t('title')}
        </h1>
        <p className="text-muted-foreground text-sm leading-relaxed max-w-sm mx-auto font-medium font-sans">
          {t('subtitle')}
        </p>
      </div>

      <Card className="border-0 shadow-2xl bg-card/60 backdrop-blur-3xl rounded-[2.5rem] overflow-hidden ring-1 ring-border/50">
        <CardContent className="p-10">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-3 text-xs font-bold text-destructive bg-destructive/5 p-4 rounded-2xl border border-destructive/10 font-sans"
                >
                  <div className="size-1.5 rounded-full bg-destructive" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest pl-1 font-sans">
                  {t('name')}
                </Label>
                <div className="relative group">
                  <User className="absolute left-6 top-1/2 -translate-y-1/2 size-5 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                  <Input
                    id="name"
                    placeholder="Jean Dupont"
                    className="h-16 pl-14 border-0 bg-muted/40 rounded-2xl focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all font-semibold text-base placeholder:text-muted-foreground/30 shadow-inner font-sans"
                    {...register('name')}
                  />
                </div>
                {errors.name && (
                  <p className="text-[10px] text-destructive font-bold pl-1 uppercase tracking-wider">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email_or_username" className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest pl-1 font-sans">
                  {t('email_or_username')}
                </Label>
                <div className="relative group">
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 size-5 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                  <Input
                    id="email_or_username"
                    placeholder="name@company.com or username"
                    className="h-16 pl-14 border-0 bg-muted/40 rounded-2xl focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all font-semibold text-base placeholder:text-muted-foreground/30 shadow-inner font-sans"
                    {...register('email_or_username')}
                  />
                </div>
                {errors.email_or_username && (
                  <p className="text-[10px] text-destructive font-bold pl-1 uppercase tracking-wider">{errors.email_or_username.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest pl-1 font-sans">
                    {t('password')}
                  </Label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      className="h-14 pl-10 border-0 bg-muted/40 rounded-2xl focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all font-semibold text-base placeholder:text-muted-foreground/30 shadow-inner font-sans"
                      {...register('password')}
                    />
                  </div>
                  {errors.password && (
                    <p className="text-[10px] text-destructive font-bold pl-1 uppercase tracking-wider">{errors.password.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest pl-1 font-sans">
                    {t('confirm_password')}
                  </Label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="••••••••"
                      className="h-14 pl-10 border-0 bg-muted/40 rounded-2xl focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all font-semibold text-base placeholder:text-muted-foreground/30 shadow-inner font-sans"
                      {...register('confirmPassword')}
                    />
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-[10px] text-destructive font-bold pl-1 uppercase tracking-wider">{errors.confirmPassword.message}</p>
                  )}
                </div>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-16 rounded-2xl bg-primary text-primary-foreground hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 font-bold uppercase tracking-[0.2em] text-xs shadow-xl shadow-primary/20 font-sans"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="h-5 w-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <>
                  <Rocket className="size-5 mr-3" />
                  {t('submit')}
                </>
              )}
            </Button>

            <div className="text-center pt-2">
              <button 
                type="button" 
                onClick={() => router.push('/auth/login')}
                className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors duration-300 font-sans"
              >
                {t('login_link')}
              </button>
            </div>
          </form>
        </CardContent>
      </Card>

      <footer className="text-center pt-4">
        <span className="text-[10px] text-muted-foreground/60 font-black tracking-[0.4em] uppercase flex items-center justify-center gap-2 font-sans">
          <ShieldCheck className="size-3" />
          Biashara Secure &bull; 2026
        </span>
      </footer>
    </motion.div>
  );
}
