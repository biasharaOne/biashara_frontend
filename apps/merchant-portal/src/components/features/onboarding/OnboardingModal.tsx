'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Store, ShieldCheck, Rocket } from 'lucide-react';

import { tenantService } from '@/api/tenant';
import { useAuthStore } from '@/store/useAuthStore';
import { useTenantStore } from '@/store/useTenantStore';

const onboardingSchema = z.object({
  name: z.string().min(2, "Business name is too short"),
  phone: z.string().optional().or(z.literal('')),
  business_email: z.string().email("Invalid business email").optional().or(z.literal('')),
  address: z.string().min(5, "Address is too short"),
  currency: z.string().min(1, "Please select a currency"),
}).refine((data) => {
  const hasPhone = data.phone && data.phone.trim().length >= 5;
  const hasEmail = data.business_email && data.business_email.trim().length >= 5;
  return hasPhone || hasEmail;
}, {
  message: "Either Phone or Business Email is required to complete onboarding",
  path: ["phone"],
});

type OnboardingValues = z.infer<typeof onboardingSchema>;

export function OnboardingModal() {
  const t = useTranslations('Auth.onboarding');
  const setAuth = useAuthStore((state) => state.setAuth);
  const user = useAuthStore((state) => state.user);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Show modal only if user is an owner and not onboarded
    if (user && user.role?.toUpperCase() === 'OWNER' && !user.is_onboarded) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }, [user]);

  const form = useForm<OnboardingValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      name: user?.tenant?.name || '',
      phone: '',
      business_email: user?.email || '',
      address: '',
      currency: user?.tenant?.base_currency || 'USD',
    },
  });

  useEffect(() => {
    if (user) {
      const currentValues = form.getValues();
      if (!currentValues.name && user.tenant?.name) {
        form.setValue('name', user.tenant.name);
      }
      if (!currentValues.business_email && user.email) {
        form.setValue('business_email', user.email);
      }
      if (currentValues.currency === 'USD' && user.tenant?.base_currency) {
        form.setValue('currency', user.tenant.base_currency);
      }
    }
  }, [user, form]);

  const onSubmit = async (data: OnboardingValues) => {
    setIsSubmitting(true);
    try {
      const profileData = {
        phone: data.phone,
        email: data.business_email,
        address: data.address,
      };

      const settingsData = {
        name: data.name,
        base_currency: data.currency,
      };

      await Promise.all([
        tenantService.updateProfile(profileData),
        tenantService.updateSettings(settingsData),
      ]);
      
      if (user) {
        setAuth({ ...user, is_onboarded: true });
        setIsOpen(false);
      }
    } catch (error) {
      console.error('Onboarding failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/40 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-xl relative"
          >
            <Card className="border-0 shadow-2xl bg-card/90 backdrop-blur-2xl rounded-3xl overflow-hidden ring-1 ring-border/30">
              <CardContent className="p-6 sm:p-8">
                <div className="space-y-2 text-center mb-6">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4"
                  >
                    <Store className="size-6" />
                  </motion.div>
                  <h2 className="text-2xl font-heading font-bold tracking-tight text-foreground">
                    Welcome to Biashara One
                  </h2>
                  <p className="text-muted-foreground text-xs leading-relaxed max-w-xs mx-auto font-medium font-sans">
                    Complete your basic profile to jump right in.
                  </p>
                </div>

                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70 pl-1 font-sans">Business Name</Label>
                    <Input 
                      {...form.register('name')}
                      placeholder="e.g. My Awesome Shop"
                      className="h-12 border-0 bg-muted/50 rounded-xl focus:bg-background focus:ring-1 focus:ring-primary/30 transition-all font-medium text-sm px-4 font-sans"
                    />
                    {form.formState.errors.name && (
                      <p className="text-[10px] text-destructive font-semibold pl-1">{form.formState.errors.name.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between pl-1">
                        <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70 font-sans">Phone</Label>
                      </div>
                      <Input 
                        {...form.register('phone')}
                        placeholder="+33 123 456 789"
                        className="h-12 border-0 bg-muted/50 rounded-xl focus:bg-background focus:ring-1 focus:ring-primary/30 transition-all font-medium text-sm px-4 font-sans"
                      />
                      {form.formState.errors.phone && (
                        <p className="text-[10px] text-destructive font-semibold pl-1">{form.formState.errors.phone.message}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between pl-1">
                        <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70 font-sans">Email</Label>
                      </div>
                      <Input 
                        {...form.register('business_email')}
                        placeholder="contact@shop.com"
                        className="h-12 border-0 bg-muted/50 rounded-xl focus:bg-background focus:ring-1 focus:ring-primary/30 transition-all font-medium text-sm px-4 font-sans"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70 pl-1 font-sans">Business Address</Label>
                    <Input 
                      {...form.register('address')}
                      placeholder="123 Main Street"
                      className="h-12 border-0 bg-muted/50 rounded-xl focus:bg-background focus:ring-1 focus:ring-primary/30 transition-all font-medium text-sm px-4 font-sans"
                    />
                    {form.formState.errors.address && (
                      <p className="text-[10px] text-destructive font-semibold pl-1">{form.formState.errors.address.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70 pl-1 font-sans">Currency</Label>
                    <Select 
                      defaultValue={form.getValues('currency')} 
                      onValueChange={(val) => {
                        if (val) form.setValue('currency', val);
                      }}
                    >
                      <SelectTrigger className="h-12 border-0 bg-muted/50 rounded-xl focus:bg-background focus:ring-1 focus:ring-primary/30 transition-all font-medium text-sm px-4 font-sans">
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-border/40 shadow-xl p-1 bg-background/95 backdrop-blur-md">
                        <SelectItem value="USD" className="rounded-lg py-2 cursor-pointer font-medium font-sans text-sm">USD - US Dollar</SelectItem>
                        <SelectItem value="EUR" className="rounded-lg py-2 cursor-pointer font-medium font-sans text-sm">EUR - Euro</SelectItem>
                        <SelectItem value="XAF" className="rounded-lg py-2 cursor-pointer font-medium font-sans text-sm">XAF - Central African CFA</SelectItem>
                        <SelectItem value="XOF" className="rounded-lg py-2 cursor-pointer font-medium font-sans text-sm">XOF - West African CFA</SelectItem>
                        <SelectItem value="CDF" className="rounded-lg py-2 cursor-pointer font-medium font-sans text-sm">CDF - Congolese Franc</SelectItem>
                        <SelectItem value="KES" className="rounded-lg py-2 cursor-pointer font-medium font-sans text-sm">KES - Kenyan Shilling</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-12 mt-4 rounded-xl bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.98] transition-all duration-300 font-bold uppercase tracking-widest text-[11px] shadow-lg shadow-primary/20 font-sans"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <div className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    ) : (
                      <>
                        <Rocket className="size-3.5 mr-2" />
                        Complete Setup
                      </>
                    )}
                  </Button>
                </form>

              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
