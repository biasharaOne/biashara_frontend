'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from '@/i18n/routing';
import { useGoogleLogin } from '@react-oauth/google';
import { useAuthStore } from '@/store/useAuthStore';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { authService } from '@/api/auth';
import { Eye, EyeOff } from 'lucide-react';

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
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError: setFieldError,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
  });

  const setAuth = useAuthStore((state) => state.setAuth);

  const loginGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setIsLoading(true);
      setError(null);
      try {
        await authService.initializeCsrf();
        await authService.googleLogin(tokenResponse.access_token);
        // After successful google signup/login, fetch the user and redirect to dashboard
        const user = await authService.getUser();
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
        
        // Push directly to home, handleAuthRedirect is not strictly imported here but / redirects to default
        router.push('/');
      } catch (err: any) {
        setError(err.response?.data?.message || "Google authentication failed.");
      } finally {
        setIsLoading(false);
      }
    },
    onError: () => {
      setError("Google authentication failed.");
    }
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
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            {error && (
              <div className="flex items-center gap-3 text-xs font-medium text-red-500 bg-red-500/5 p-4 rounded-xl border border-red-500/10">
                <div className="size-1.5 rounded-full bg-red-500" />
                {error}
              </div>
            )}

            <div className="space-y-6">
              <div className="flex flex-col gap-3">
                <Label htmlFor="name" className="text-xs font-medium text-muted-foreground uppercase tracking-wider pl-1">
                  {t('name')}
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Jean Dupont"
                  className="h-12 border-border bg-background rounded-xl text-sm font-base placeholder:text-muted-foreground/40 px-4 shadow-sm"
                  {...register('name')}
                />
                {errors.name && (
                  <p className="text-[10px] text-red-500 font-medium pl-1 uppercase tracking-wider">{errors.name.message}</p>
                )}
              </div>

              <div className="flex flex-col gap-3">
                <Label htmlFor="email_or_username" className="text-xs font-medium text-muted-foreground uppercase tracking-wider pl-1">
                  {t('email_or_username')}
                </Label>
                <Input
                  id="email_or_username"
                  type="text"
                  placeholder="name@company.com or username"
                  className="h-12 border-border bg-background rounded-xl text-sm font-base placeholder:text-muted-foreground/40 px-4 shadow-sm"
                  {...register('email_or_username')}
                />
                {errors.email_or_username && (
                  <p className="text-[10px] text-red-500 font-medium pl-1 uppercase tracking-wider">{errors.email_or_username.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-3">
                  <Label htmlFor="password" className="text-xs font-medium text-muted-foreground uppercase tracking-wider pl-1">
                    {t('password')}
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••••••"
                      className="h-12 border-border bg-background rounded-xl font-base text-sm placeholder:text-muted-foreground/40 px-4 shadow-sm pr-12"
                      {...register('password')}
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
                  {errors.password && (
                    <p className="text-[10px] text-red-500 font-medium pl-1 uppercase tracking-wider">{errors.password.message}</p>
                  )}
                </div>

                <div className="flex flex-col gap-3">
                  <Label htmlFor="confirmPassword" className="text-xs font-medium text-muted-foreground uppercase tracking-wider pl-1">
                    {t('confirm_password')}
                  </Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="••••••••••••"
                      className="h-12 border-border bg-background rounded-xl font-base text-sm placeholder:text-muted-foreground/40 px-4 shadow-sm pr-12"
                      {...register('confirmPassword')}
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
                  {errors.confirmPassword && (
                    <p className="text-[10px] text-red-500 font-medium pl-1 uppercase tracking-wider">{errors.confirmPassword.message}</p>
                  )}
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
                  t('submit')
                )}
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    Or sign up with
                  </span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full h-12 rounded-xl border-border bg-transparent hover:bg-gray-50 transition-all font-medium text-xs shadow-sm"
                disabled={isLoading}
                onClick={() => loginGoogle()}
              >
                <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                  <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
                </svg>
                Google
              </Button>

              <div className="text-center pt-2">
                <button 
                  type="button" 
                  onClick={() => router.push('/auth/login')}
                  className="text-xs font-medium uppercase text-gray-900/70 hover:text-gray-900/60 transition-colors duration-200"
                >
                  {t('login_link')}
                </button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
