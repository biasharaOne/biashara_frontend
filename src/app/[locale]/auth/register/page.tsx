'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from '@/i18n/routing';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { authService } from '@/api/auth';
import { slugify } from '@/lib/utils';
import { User, Building2, ChevronRight, ChevronLeft, Rocket, ShieldCheck } from 'lucide-react';

const registerSchema = z.object({
  // Step 1: Personal Info
  name: z.string().min(2, "Name is too short"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
  
  // Step 2: Business Info
  company_name: z.string().min(2, "Business name is too short"),
  subdomain: z.string().min(2, "Subdomain is too short").regex(/^[a-z0-9-]+$/, "Subdomain can only contain lowercase letters, numbers, and hyphens"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const t = useTranslations('Auth.register');
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubdomainManual, setIsSubdomainManual] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    trigger,
    control,
    setError: setFieldError,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
  });

  const companyName = useWatch({ control, name: 'company_name' });

  // Auto-slugify company name into subdomain
  useEffect(() => {
    if (!isSubdomainManual && companyName) {
      setValue('subdomain', slugify(companyName), { shouldValidate: true });
    }
  }, [companyName, isSubdomainManual, setValue]);

  const nextStep = async () => {
    const fieldsToValidate = step === 1 
      ? ['name', 'email', 'password', 'confirmPassword'] 
      : ['company_name', 'subdomain'];
    
    const isValid = await trigger(fieldsToValidate as any);
    if (isValid) {
      setStep(step + 1);
    }
  };

  const prevStep = () => setStep(step - 1);

  const onSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true);
    setError(null);
    try {
      await authService.initializeCsrf();
      await authService.register({
        name: data.name,
        email: data.email,
        password: data.password,
        company_name: data.company_name,
        subdomain: data.subdomain,
        role: 'owner', // Hardcoded lowercase role as per backend requirements
      });
      
      // Successfully registered - send to login
      router.push('/auth/login');
    } catch (err: any) {
      const backendError = err.response?.data;
      
      if (backendError?.details) {
        // Map field-specific errors from backend
        Object.keys(backendError.details).forEach((field) => {
          setFieldError(field as any, {
            type: 'manual',
            message: backendError.details[field][0],
          });
        });
        
        // If there's a field error in step 1 but we are on step 2, move back
        const step1Fields = ['name', 'email', 'password'];
        const hasStep1Error = Object.keys(backendError.details).some(f => step1Fields.includes(f));
        if (hasStep1Error && step === 2) {
          setStep(1);
        }
        
        setError(backendError.message || "Please correct the errors below.");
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
      className="relative w-full max-w-[550px] space-y-8 z-10"
    >
      <div className="space-y-6 text-center">
        <div className="space-y-2">
          <h1 className="text-4xl font-heading font-bold tracking-tight bg-gradient-to-b from-foreground to-foreground/60 bg-clip-text text-transparent">
            {t('title')}
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto font-medium">
            {t('subtitle')}
          </p>
        </div>
      </div>

      {/* Step Indicators */}
      <div className="flex justify-center items-center gap-4 mb-8">
        <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl transition-all duration-500 ${step === 1 ? 'bg-primary/10 ring-1 ring-primary/20' : 'bg-muted/30'}`}>
          <div className={`size-6 rounded-lg flex items-center justify-center text-[10px] font-bold ${step === 1 ? 'bg-primary text-primary-foreground' : 'bg-muted-foreground/20 text-muted-foreground'}`}>1</div>
          <span className={`text-[10px] font-bold uppercase tracking-widest ${step === 1 ? 'text-primary' : 'text-muted-foreground/50'}`}>{t('steps.personal')}</span>
        </div>
        <div className="h-px w-8 bg-border" />
        <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl transition-all duration-500 ${step === 2 ? 'bg-primary/10 ring-1 ring-primary/20' : 'bg-muted/30'}`}>
          <div className={`size-6 rounded-lg flex items-center justify-center text-[10px] font-bold ${step === 2 ? 'bg-primary text-primary-foreground' : 'bg-muted-foreground/20 text-muted-foreground'}`}>2</div>
          <span className={`text-[10px] font-bold uppercase tracking-widest ${step === 2 ? 'text-primary' : 'text-muted-foreground/50'}`}>{t('steps.business')}</span>
        </div>
      </div>

      <Card className="border-0 shadow-2xl bg-card/80 backdrop-blur-xl rounded-[2.5rem] overflow-hidden ring-1 ring-border/50">
        <CardContent className="p-10 lg:p-12">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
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

            <div className="min-h-[300px]">
              <AnimatePresence mode="wait">
                {step === 1 ? (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-xs font-bold text-muted-foreground/50 uppercase tracking-[0.2em] pl-1">
                        {t('name')}
                      </Label>
                      <div className="relative group">
                        <User className="absolute left-6 top-1/2 -translate-y-1/2 size-5 text-muted-foreground/30 group-focus-within:text-primary transition-colors" />
                        <Input
                          id="name"
                          placeholder="John Doe"
                          className="h-16 pl-14 border-0 border-b-2 border-border/50 bg-muted/30 rounded-2xl focus:bg-background focus:ring-0 focus:border-primary transition-all font-semibold text-lg placeholder:text-muted-foreground/20 shadow-sm"
                          {...register('name')}
                        />
                      </div>
                      {errors.name && (
                        <p className="text-[10px] text-red-500 font-bold pl-1 uppercase tracking-wider">{errors.name.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-xs font-bold text-muted-foreground/50 uppercase tracking-[0.2em] pl-1">
                        {t('email')}
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="name@company.com"
                        className="h-16 border-0 border-b-2 border-border/50 bg-muted/30 rounded-2xl focus:bg-background focus:ring-0 focus:border-primary transition-all font-semibold text-lg placeholder:text-muted-foreground/20 px-6 shadow-sm"
                        {...register('email')}
                      />
                      {errors.email && (
                        <p className="text-[10px] text-red-500 font-bold pl-1 uppercase tracking-wider">{errors.email.message}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="password" className="text-xs font-bold text-muted-foreground/50 uppercase tracking-[0.2em] pl-1">
                          {t('password')}
                        </Label>
                        <Input
                          id="password"
                          type="password"
                          placeholder="••••••••"
                          className="h-16 border-0 border-b-2 border-border/50 bg-muted/30 rounded-2xl focus:bg-background focus:ring-0 focus:border-primary transition-all font-semibold text-lg placeholder:text-muted-foreground/20 px-6 shadow-sm"
                          {...register('password')}
                        />
                        {errors.password && (
                          <p className="text-[10px] text-red-500 font-bold pl-1 uppercase tracking-wider">{errors.password.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword" className="text-xs font-bold text-muted-foreground/50 uppercase tracking-[0.2em] pl-1">
                          {t('confirm_password')}
                        </Label>
                        <Input
                          id="confirmPassword"
                          type="password"
                          placeholder="••••••••"
                          className="h-16 border-0 border-b-2 border-border/50 bg-muted/30 rounded-2xl focus:bg-background focus:ring-0 focus:border-primary transition-all font-semibold text-lg placeholder:text-muted-foreground/20 px-6 shadow-sm"
                          {...register('confirmPassword')}
                        />
                        {errors.confirmPassword && (
                          <p className="text-[10px] text-red-500 font-bold pl-1 uppercase tracking-wider">{errors.confirmPassword.message}</p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="space-y-2">
                      <Label htmlFor="company_name" className="text-xs font-bold text-muted-foreground/50 uppercase tracking-[0.2em] pl-1">
                        {t('company_name')}
                      </Label>
                      <div className="relative group">
                        <Building2 className="absolute left-6 top-1/2 -translate-y-1/2 size-5 text-muted-foreground/30 group-focus-within:text-primary transition-colors" />
                        <Input
                          id="company_name"
                          placeholder="Boutika Paris"
                          className="h-16 pl-14 border-0 border-b-2 border-border/50 bg-muted/30 rounded-2xl focus:bg-background focus:ring-0 focus:border-primary transition-all font-semibold text-lg placeholder:text-muted-foreground/20 shadow-sm"
                          {...register('company_name')}
                        />
                      </div>
                      {errors.company_name && (
                        <p className="text-[10px] text-red-500 font-bold pl-1 uppercase tracking-wider">{errors.company_name.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between pl-1">
                        <Label htmlFor="subdomain" className="text-xs font-bold text-muted-foreground/50 uppercase tracking-[0.2em]">
                          {t('subdomain')}
                        </Label>
                        {!isSubdomainManual && companyName && (
                          <button 
                            type="button" 
                            onClick={() => setIsSubdomainManual(true)}
                            className="text-[9px] font-bold text-primary uppercase tracking-widest hover:underline"
                          >
                            Edit Manually
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <Input
                          id="subdomain"
                          className="h-16 border-0 border-b-2 border-border/50 bg-muted/30 rounded-2xl focus:bg-background focus:ring-0 focus:border-primary transition-all font-bold text-xl px-6 shadow-sm pr-32"
                          {...register('subdomain')}
                          onChange={(e) => {
                            setIsSubdomainManual(true);
                            register('subdomain').onChange(e);
                          }}
                        />
                        <div className="absolute right-6 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground/30">
                          .boutika.io
                        </div>
                      </div>
                      {errors.subdomain && (
                        <p className="text-[10px] text-red-500 font-bold pl-1 uppercase tracking-wider">{errors.subdomain.message}</p>
                      )}
                      <p className="text-[10px] text-muted-foreground/40 font-medium pl-1 italic">
                        This will be your unique business URL.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex gap-4">
              {step > 1 && (
                <Button 
                  type="button" 
                  variant="ghost" 
                  onClick={prevStep}
                  className="h-16 flex-1 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all font-bold uppercase tracking-[0.2em] text-[10px]"
                >
                  <ChevronLeft className="size-4 mr-2" />
                  {t('back')}
                </Button>
              )}
              
              {step === 1 ? (
                <Button 
                  type="button" 
                  onClick={nextStep}
                  className="h-16 flex-1 rounded-full bg-primary text-primary-foreground hover:shadow-2xl hover:shadow-primary/20 active:scale-[0.98] transition-all duration-500 font-bold uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-primary/10"
                >
                  {t('next')}
                  <ChevronRight className="size-4 ml-2" />
                </Button>
              ) : (
                <Button 
                  type="submit" 
                  className="h-16 flex-1 rounded-full bg-primary text-primary-foreground hover:shadow-2xl hover:shadow-primary/30 active:scale-[0.98] transition-all duration-500 font-bold uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-primary/20"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  ) : (
                    <>
                      <Rocket className="size-4 mr-2" />
                      {t('submit')}
                    </>
                  )}
                </Button>
              )}
            </div>

            <div className="flex flex-col items-center pt-2">
              <button 
                type="button" 
                onClick={() => router.push('/auth/login')}
                className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground hover:text-primary transition-colors duration-300"
              >
                {t('login_link')}
              </button>
            </div>
          </form>
        </CardContent>
      </Card>

      <footer className="pt-8 text-center bg-card/40 border border-border/50 backdrop-blur-sm p-6 rounded-[2rem] shadow-sm">
        <span className="text-[10px] text-muted-foreground font-bold tracking-[0.5em] uppercase flex items-center justify-center gap-3">
          <ShieldCheck className="size-3" />
          Boutika Secure Registration &bull; 2026
        </span>
      </footer>
    </motion.div>
  );
}
