'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter, Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Store, ShieldCheck } from 'lucide-react';
import { tenantService } from '@/api/tenant';
import { useAuthStore } from '@/store/useAuthStore';
import { useTenantStore } from '@/store/useTenantStore';
import { AuthGuard } from '@/components/guards/AuthGuard';

const onboardingSchema = z.object({
  name: z.string().min(2, "Business name is too short"),
  phone: z.string().min(5, "Invalid phone number"),
  business_email: z.string().email("Invalid business email"),
  address: z.string().min(5, "Address is too short"),
  currency: z.string().min(1, "Please select a currency"),
  exchange_rate: z.string().optional(),
  tax_id: z.string().min(5, "NIF is required for legal documentation"),
  commerce_reg: z.string().min(5, "RCCM is required"),
  website: z.string().url("Invalid website URL").optional().or(z.literal('')),
});

type OnboardingValues = z.infer<typeof onboardingSchema>;

export default function OnboardingPage() {
  const t = useTranslations('Auth.onboarding');
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const user = useAuthStore((state) => state.user);
  const setTenantId = useTenantStore((state) => state.setTenantId);
  
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<OnboardingValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      name: user?.tenant?.name || '',
      phone: '',
      business_email: user?.email || '',
      address: '',
      currency: user?.tenant?.base_currency || 'USD',
      exchange_rate: user?.tenant?.current_exchange_rate || '1',
      tax_id: '',
      commerce_reg: '',
      website: '',
    },
  });

  // Sync defaults when user data is available
  useEffect(() => {
    if (user) {
      const currentValues = form.getValues();
      
      // Update fields if they are currently empty
      if (!currentValues.name && user.tenant?.name) {
        form.setValue('name', user.tenant.name);
      }
      if (!currentValues.business_email && user.email) {
        form.setValue('business_email', user.email);
      }
      if (currentValues.currency === 'USD' && user.tenant?.base_currency) {
        form.setValue('currency', user.tenant.base_currency);
      }
      if (currentValues.exchange_rate === '1' && user.tenant?.current_exchange_rate) {
        form.setValue('exchange_rate', user.tenant.current_exchange_rate);
      }
    }
  }, [user, form]);

  const nextStep = async () => {
    let fields: (keyof OnboardingValues)[] = [];
    if (step === 1) fields = ['name', 'phone', 'business_email', 'address'];
    if (step === 2) fields = ['currency', 'exchange_rate', 'tax_id', 'commerce_reg', 'website'];

    const isValid = await form.trigger(fields);
    if (isValid) setStep(step + 1);
  };

  const prevStep = () => setStep(step - 1);

  const onSubmit = async (data: OnboardingValues) => {
    setIsSubmitting(true);
    try {
      // Split data for different endpoints
      const profileData = {
        name: data.name,
        phone: data.phone,
        email: data.business_email,
        address: data.address,
        tax_id: data.tax_id,
        commerce_reg: data.commerce_reg,
        website: data.website,
      };

      const settingsData = {
        base_currency: data.currency,
        current_exchange_rate: data.exchange_rate || '1',
      };

      // Call both endpoints
      await Promise.all([
        tenantService.updateProfile(profileData),
        tenantService.updateSettings(settingsData),
      ]);
      
      if (user) {
        setAuth({ ...user, is_onboarded: true });
      }

      router.push('/dashboard');
    } catch (error) {
      console.error('Onboarding failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const progress = (step / 3) * 100;

  return (
    <AuthGuard>
      <div className="relative flex min-h-screen items-center justify-center bg-background px-4 py-20 font-sans antialiased text-foreground overflow-hidden">
        {/* Premium Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              x: [0, 50, 0],
              y: [0, 30, 0]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -top-[10%] -left-[10%] size-[500px] rounded-full bg-primary/5 blur-[120px] opacity-40 dark:opacity-20" 
          />
          <motion.div 
            animate={{ 
              scale: [1, 1.1, 1],
              x: [0, -30, 0],
              y: [0, -50, 0]
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className="absolute -bottom-[10%] -right-[10%] size-[600px] rounded-full bg-emerald-500/5 blur-[120px] opacity-40 dark:opacity-10" 
          />
        </div>

        <div className="relative w-full max-w-xl space-y-12">
          <div className="space-y-4 text-center">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mx-auto flex size-16 items-center justify-center rounded-3xl bg-card shadow-2xl shadow-slate-200/50 border border-border/50 mb-8"
            >
              <Store className="size-8 text-primary" />
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl font-heading font-bold tracking-tight bg-gradient-to-b from-foreground to-foreground/60 bg-clip-text text-transparent"
            >
              {t('title')}
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-muted-foreground text-sm max-w-sm mx-auto leading-relaxed"
            >
              {t('subtitle')}
            </motion.p>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-end px-1">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary/40 block">Progress</span>
                <span className="text-xs font-semibold text-muted-foreground">
                  {step === 1 ? t('steps.basic') : step === 2 ? t('steps.settings') : 'Final Review'}
                </span>
              </div>
              <span className="text-[10px] font-bold text-muted-foreground/30 uppercase tracking-widest">Step {step} / 3</span>
            </div>
            <Progress value={progress} className="h-1.5 bg-muted" />
          </div>

          <Card className="border-0 shadow-2xl bg-card/80 backdrop-blur-xl rounded-[2.5rem] overflow-hidden ring-1 ring-border/50">
            <CardContent className="p-10 lg:p-12">
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-12">
                <AnimatePresence mode="wait">
                  {step === 1 && (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-8"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <Label className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground/50 pl-1">{t('form.business_name')}</Label>
                          <Input 
                            {...form.register('name')}
                            placeholder="e.g. Boutika Paris"
                            className="h-16 border-0 border-b-2 border-border/50 bg-muted/30 rounded-2xl focus:bg-background focus:ring-0 focus:border-primary transition-all font-semibold text-xl placeholder:text-muted-foreground/20 px-6 shadow-sm"
                          />
                          {form.formState.errors.name && (
                            <p className="text-[10px] text-red-500 font-bold pl-1 uppercase tracking-wider">{form.formState.errors.name.message}</p>
                          )}
                        </div>

                        <div className="space-y-3">
                          <Label className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground/50 pl-1">{t('form.phone')}</Label>
                          <Input 
                            {...form.register('phone')}
                            placeholder="+33 1 23 45 67 89"
                            className="h-16 border-0 border-b-2 border-border/50 bg-muted/30 rounded-2xl focus:bg-background focus:ring-0 focus:border-primary transition-all font-semibold text-xl placeholder:text-muted-foreground/20 px-6 shadow-sm"
                          />
                          {form.formState.errors.phone && (
                            <p className="text-[10px] text-red-500 font-bold pl-1 uppercase tracking-wider">{form.formState.errors.phone.message}</p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground/50 pl-1">{t('form.business_email')}</Label>
                        <Input 
                          {...form.register('business_email')}
                          placeholder="contact@boutikaparis.com"
                          className="h-16 border-0 border-b-2 border-border/50 bg-muted/30 rounded-2xl focus:bg-background focus:ring-0 focus:border-primary transition-all font-semibold text-xl placeholder:text-muted-foreground/20 px-6 shadow-sm"
                        />
                        {form.formState.errors.business_email && (
                          <p className="text-[10px] text-red-500 font-bold pl-1 uppercase tracking-wider">{form.formState.errors.business_email.message}</p>
                        )}
                      </div>

                      <div className="space-y-3">
                        <Label className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground/50 pl-1">{t('form.address')}</Label>
                        <Input 
                          {...form.register('address')}
                          placeholder="123 Rue de Rivoli, Paris"
                          className="h-16 border-0 border-b-2 border-border/50 bg-muted/30 rounded-2xl focus:bg-background focus:ring-0 focus:border-primary transition-all font-semibold text-xl placeholder:text-muted-foreground/20 px-6 shadow-sm"
                        />
                        {form.formState.errors.address && (
                          <p className="text-[10px] text-red-500 font-bold pl-1 uppercase tracking-wider">{form.formState.errors.address.message}</p>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-8"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <Label className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground/50 pl-1">{t('form.currency')}</Label>
                          <Select 
                            defaultValue={form.getValues('currency')} 
                            onValueChange={(val) => {
                              if (val) form.setValue('currency', val);
                            }}
                          >
                            <SelectTrigger className="h-16 border-0 border-b-2 border-border/50 bg-muted/30 rounded-2xl focus:bg-background focus:ring-0 focus:border-primary transition-all font-semibold text-xl px-6 shadow-sm">
                              <SelectValue placeholder="Primary currency" />
                            </SelectTrigger>
                            <SelectContent className="rounded-[1.5rem] border-border/50 shadow-2xl p-2 bg-background/95 backdrop-blur-md">
                              <SelectItem value="USD" className="rounded-xl py-4 cursor-pointer font-medium">USD - US Dollar</SelectItem>
                              <SelectItem value="EUR" className="rounded-xl py-4 cursor-pointer font-medium">EUR - Euro</SelectItem>
                              <SelectItem value="CDF" className="rounded-xl py-4 cursor-pointer font-medium">CDF - Congolese Franc</SelectItem>
                              <SelectItem value="KES" className="rounded-xl py-4 cursor-pointer font-medium">KES - Kenyan Shilling</SelectItem>
                            </SelectContent>
                          </Select>
                          {form.formState.errors.currency && (
                            <p className="text-[10px] text-red-500 font-bold pl-1 uppercase tracking-wider">{form.formState.errors.currency.message}</p>
                          )}
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center justify-between pl-1">
                            <Label className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground/50">{t('form.exchange_rate')}</Label>
                            <span className="text-[10px] text-primary/30 font-bold uppercase tracking-widest italic">Optional</span>
                          </div>
                          <Input 
                            {...form.register('exchange_rate')}
                            placeholder="1.00"
                            className="h-16 border-0 border-b-2 border-border/50 bg-muted/30 rounded-2xl focus:bg-background focus:ring-0 focus:border-primary transition-all font-semibold text-xl placeholder:text-muted-foreground/20 px-6 shadow-sm"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <Label className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground/50 pl-1">{t('form.tax_id')}</Label>
                          <Input 
                            {...form.register('tax_id')}
                            placeholder="1234567-X"
                            className="h-16 border-0 border-b-2 border-border/50 bg-muted/30 rounded-2xl focus:bg-background focus:ring-0 focus:border-primary transition-all font-semibold text-xl placeholder:text-muted-foreground/20 px-6 shadow-sm"
                          />
                          {form.formState.errors.tax_id && (
                            <p className="text-[10px] text-red-500 font-bold pl-1 uppercase tracking-wider">{form.formState.errors.tax_id.message}</p>
                          )}
                        </div>

                        <div className="space-y-3">
                          <Label className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground/50 pl-1">{t('form.commerce_reg')}</Label>
                          <Input 
                            {...form.register('commerce_reg')}
                            placeholder="RCCM-12-345"
                            className="h-16 border-0 border-b-2 border-border/50 bg-muted/30 rounded-2xl focus:bg-background focus:ring-0 focus:border-primary transition-all font-semibold text-xl placeholder:text-muted-foreground/20 px-6 shadow-sm"
                          />
                          {form.formState.errors.commerce_reg && (
                            <p className="text-[10px] text-red-500 font-bold pl-1 uppercase tracking-wider">{form.formState.errors.commerce_reg.message}</p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground/50 pl-1">{t('form.website')}</Label>
                        <Input 
                          {...form.register('website')}
                          placeholder="https://boutikaparis.com"
                          className="h-16 border-0 border-b-2 border-border/50 bg-muted/30 rounded-2xl focus:bg-background focus:ring-0 focus:border-primary transition-all font-semibold text-xl placeholder:text-muted-foreground/20 px-6 shadow-sm"
                        />
                        {form.formState.errors.website && (
                          <p className="text-[10px] text-red-500 font-bold pl-1 uppercase tracking-wider">{form.formState.errors.website.message}</p>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div
                      key="step3"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-8"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                          { label: t('form.business_name'), value: form.getValues('name') },
                          { label: t('form.phone'), value: form.getValues('phone') },
                          { label: t('form.business_email'), value: form.getValues('business_email') },
                          { label: t('form.address'), value: form.getValues('address') },
                          { label: t('form.currency'), value: form.getValues('currency') },
                          { label: t('form.tax_id'), value: form.getValues('tax_id') },
                          { label: t('form.commerce_reg'), value: form.getValues('commerce_reg') },
                          { label: t('form.website'), value: form.getValues('website') || 'Not provided' },
                        ].map((item, i) => (
                          <div key={i} className="group relative bg-muted/20 p-5 rounded-3xl border border-transparent hover:border-border/50 transition-all">
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/30 block mb-1">{item.label}</span>
                            <span className="text-sm font-bold text-foreground/80 truncate block">{item.value}</span>
                          </div>
                        ))}
                      </div>
                      <p className="text-[11px] text-muted-foreground text-center px-8 leading-relaxed font-medium">
                        By completing the setup, you agree to our <Link href="/terms" className="text-primary hover:underline font-bold">Terms of Service</Link> and industrial-grade security standards.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex gap-4 pt-4">
                  {step > 1 && (
                    <Button 
                      type="button" 
                      variant="ghost" 
                      onClick={prevStep}
                      className="h-16 flex-1 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all font-bold uppercase tracking-[0.2em] text-[10px]"
                    >
                      {t('form.back')}
                    </Button>
                  )}
                  
                  {step < 3 ? (
                    <Button 
                      type="button" 
                      onClick={nextStep}
                      className="h-16 flex-1 rounded-full bg-primary text-primary-foreground hover:shadow-2xl hover:shadow-primary/20 active:scale-[0.98] transition-all duration-500 font-bold uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-primary/10"
                    >
                      {t('form.next')}
                    </Button>
                  ) : (
                    <Button 
                      type="submit"
                      disabled={isSubmitting}
                      className="h-16 flex-1 rounded-full bg-primary text-primary-foreground hover:shadow-2xl hover:shadow-primary/30 active:scale-[0.98] transition-all duration-500 font-bold uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-primary/20"
                    >
                      {isSubmitting ? (
                        <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        t('form.finish')
                      )}
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>

          <footer className="pt-8 text-center bg-card/40 border border-border/50 backdrop-blur-sm p-6 rounded-[2rem] shadow-sm">
            <span className="text-[10px] text-muted-foreground font-bold tracking-[0.5em] uppercase flex items-center justify-center gap-3">
              <ShieldCheck className="size-3" />
              Boutika Security &bull; 2026
            </span>
          </footer>
        </div>
      </div>
    </AuthGuard>
  );
}
