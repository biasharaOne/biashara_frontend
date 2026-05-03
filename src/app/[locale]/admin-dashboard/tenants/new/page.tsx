'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from '@/i18n/routing';
import { 
  Check, 
  ChevronRight, 
  ChevronLeft,
  Loader2,
  ArrowLeft,
  Info,
  AlertCircle,
  Mail,
  Store,
  Globe,
  User,
  CreditCard,
  Sparkles,
  Fingerprint,
  Activity
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useTenantActions } from '@/hooks/useTenants';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import api from '@/api/axios';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  subdomain: z.string().min(2, 'Subdomain must be at least 2 characters').regex(/^[a-z0-9-]+$/, 'Only lowercase letters, numbers, and hyphens'),
  admin_email: z.string().email('Invalid email address'),
  admin_name: z.string().min(2, 'Admin name must be at least 2 characters'),
  plan: z.string().min(1, 'Please select a plan'),
  base_currency: z.string().min(1, 'Please select a currency'),
});

type FormValues = z.infer<typeof formSchema>;

const PLANS = [
  { slug: 'free', name: 'Free', price: '0', quota: '100 products, 1 staff' },
  { slug: 'basic', name: 'Basic', price: '29', quota: '1,000 products, 5 staff' },
  { slug: 'premium', name: 'Premium', price: '99', quota: '10,000 products, 20 staff' },
  { slug: 'enterprise', name: 'Enterprise', price: 'Custom', quota: 'Unlimited everything' },
];

export default function CreateTenantPage() {
  const t = useTranslations('Tenants.create');
  const [step, setStep] = React.useState(0);
  const [isSuccess, setIsSuccess] = React.useState(false);
  const [createdTenant, setCreatedTenant] = React.useState<{ id: string; name: string } | null>(null);
  const [isSubdomainAvailable, setIsSubdomainAvailable] = React.useState<boolean | null>(null);
  const [isValidatingSubdomain, setIsValidatingSubdomain] = React.useState(false);
  const { createTenant } = useTenantActions();
  const router = useRouter();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      subdomain: '',
      admin_email: '',
      admin_name: '',
      plan: 'free',
      base_currency: 'USD',
    },
  });

  const subdomain = form.watch('subdomain');

  // Real Subdomain Validation
  React.useEffect(() => {
    if (subdomain.length < 2) {
      setIsSubdomainAvailable(null);
      return;
    }

    const timer = setTimeout(async () => {
      setIsValidatingSubdomain(true);
      try {
        console.log(`🔍 [CreateTenantPage] Checking availability for: ${subdomain}`);
        const response = await api.get(`platform-admin/tenants/?search=${subdomain}`);
        const exists = response.data.results.some((t: any) => t.subdomain.toLowerCase() === subdomain.toLowerCase());
        
        console.log(`📊 [CreateTenantPage] Result for '${subdomain}': ${exists ? 'TAKEN' : 'AVAILABLE'}`);
        setIsSubdomainAvailable(!exists);
      } catch (err) {
        console.error('⚠️ [CreateTenantPage] Availability check failed:', err);
        setIsSubdomainAvailable(null);
      } finally {
        setIsValidatingSubdomain(false);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [subdomain]);

  const onSubmit = async (values: FormValues) => {
    console.log('📝 [CreateTenantPage] onSubmit triggered with values:', values);
    if (isSubdomainAvailable === false) {
      console.warn('🚫 [CreateTenantPage] Submission blocked: Subdomain is already taken.');
      return;
    }
    
    createTenant.mutate(values, {
      onSuccess: (data) => {
        console.log('✅ [CreateTenantPage] Mutation successful. Received data:', data);
        setCreatedTenant(data);
        setIsSuccess(true);
      },
      onError: (error: any) => {
        console.error('❌ [CreateTenantPage] Mutation failed:', error.response?.data || error.message);
      }
    });
  };

  const nextStep = async () => {
    const fields = step === 0 ? ['name', 'subdomain'] : step === 1 ? ['admin_email', 'admin_name'] : ['plan', 'base_currency'];
    const isValid = await form.trigger(fields as any);
    if (isValid) setStep((s) => s + 1);
  };

  const prevStep = () => setStep((s) => s - 1);

  const isLastStep = step === 2;

  if (isSuccess && createdTenant) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-lg text-center space-y-8"
        >
          <div className="size-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="size-10 text-primary" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Organization Created</h1>
            <p className="text-muted-foreground">
              <span className="font-bold text-foreground">{createdTenant.name}</span> has been successfully onboarded.
            </p>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            <div className="bg-muted/30 border border-muted p-6 rounded-3xl text-sm text-left flex gap-4">
              <Mail className="size-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-foreground">Welcome email queued</p>
                <p className="text-muted-foreground mt-1 leading-relaxed">
                  The administrator <span className="font-medium text-foreground">{form.getValues('admin_email')}</span> has been assigned the <span className="font-black text-primary px-1.5 py-0.5 bg-primary/10 rounded text-[10px] uppercase">Owner</span> role. They will receive an email shortly to set their password.
                </p>
              </div>
            </div>

            <div className="bg-muted/30 border border-muted p-6 rounded-3xl text-sm text-left flex gap-4">
              <Fingerprint className="size-5 text-muted-foreground shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-foreground">Technical Identity</p>
                <p className="text-[11px] font-mono text-muted-foreground mt-1 break-all bg-background/50 p-2 rounded-lg border border-muted">
                  ID: {createdTenant.id}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button 
              onClick={() => router.push('/admin-dashboard/tenants')} 
              className="h-12 rounded-full font-bold order-2 sm:order-1"
              variant="outline"
            >
              Back to List
            </Button>
            <Button 
              onClick={() => router.push(`/admin-dashboard/system/logs?tenant_id=${createdTenant.id}`)} 
              className="h-12 rounded-full font-bold order-1 sm:order-2 gap-2 shadow-lg shadow-primary/20"
            >
              <Activity className="size-4" />
              Verify Audit Log
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/50 backdrop-blur-sm sticky top-0 z-10 h-16 flex items-center px-6">
        <div className="mx-auto w-full max-w-2xl flex items-center justify-between">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => router.back()}
            className="rounded-full gap-2 px-3 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Cancel</span>
          </Button>
          
          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <div 
                key={i} 
                className={cn(
                  "h-1 rounded-full transition-all duration-300",
                  step === i ? "w-8 bg-primary" : "w-2 bg-muted-foreground/20"
                )} 
              />
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-12 md:py-20">
        <div className="space-y-12">
          {/* Form Header */}
          <div className="space-y-4">
            <p className="text-primary text-[10px] font-black uppercase tracking-[0.2em]">
              Step {step + 1} of 3
            </p>
            <h1 className="text-4xl font-bold tracking-tight">
              {step === 0 ? "Boutique Details" : step === 1 ? "Administrative User" : "Subscription Plan"}
            </h1>
            <p className="text-muted-foreground">
              {step === 0 ? "Set up the basic identity for the new organization." : step === 1 ? "Information for the primary tenant administrator." : "Select the appropriate growth plan for this tenant."}
            </p>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-8"
              >
                {step === 0 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Official Name</label>
                      <Input 
                        {...form.register('name')}
                        placeholder="e.g. Elegance Boutique" 
                        className="h-14 bg-muted/20 border-muted rounded-2xl focus:border-primary/50 transition-all text-base px-6"
                      />
                      {form.formState.errors.name && <p className="text-[10px] font-bold text-destructive ml-1">{form.formState.errors.name.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Subdomain</label>
                      <div className="relative">
                        <Input 
                          {...form.register('subdomain')}
                          placeholder="elegance" 
                          className={cn(
                            "h-14 bg-muted/20 border-muted rounded-2xl focus:border-primary/50 transition-all text-base px-6 pr-32",
                            isSubdomainAvailable === true && "border-emerald-500/50",
                            isSubdomainAvailable === false && "border-destructive/50"
                          )}
                        />
                        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-3">
                          {isValidatingSubdomain ? (
                            <Loader2 className="size-4 animate-spin text-muted-foreground" />
                          ) : subdomain.length >= 2 && (
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-background border border-muted shadow-sm">
                              {isSubdomainAvailable ? (
                                <>
                                  <Check className="size-3 text-emerald-500" />
                                  <span className="text-[10px] font-black uppercase text-emerald-500">Available</span>
                                </>
                              ) : (
                                <>
                                  <AlertCircle className="size-3 text-destructive" />
                                  <span className="text-[10px] font-black uppercase text-destructive">Taken</span>
                                </>
                              )}
                            </div>
                          )}
                          <span className="text-xs font-bold text-muted-foreground mr-4">.boutika.africa</span>
                        </div>
                      </div>
                      {form.formState.errors.subdomain && <p className="text-[10px] font-bold text-destructive ml-1">{form.formState.errors.subdomain.message}</p>}
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Administrator Full Name</label>
                      <Input 
                        {...form.register('admin_name')}
                        placeholder="Jean Dupont" 
                        className="h-14 bg-muted/20 border-muted rounded-2xl focus:border-primary/50 transition-all text-base px-6"
                      />
                      {form.formState.errors.admin_name && <p className="text-[10px] font-bold text-destructive ml-1">{form.formState.errors.admin_name.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Email Address</label>
                      <Input 
                        {...form.register('admin_email')}
                        type="email"
                        placeholder="admin@boutika.africa" 
                        className="h-14 bg-muted/20 border-muted rounded-2xl focus:border-primary/50 transition-all text-base px-6"
                      />
                      {form.formState.errors.admin_email && <p className="text-[10px] font-bold text-destructive ml-1">{form.formState.errors.admin_email.message}</p>}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {PLANS.map((p) => (
                        <div 
                          key={p.slug}
                          onClick={() => form.setValue('plan', p.slug)}
                          className={cn(
                            "cursor-pointer p-6 rounded-3xl border-2 transition-all duration-200 flex flex-col gap-4 relative",
                            form.watch('plan') === p.slug 
                              ? "border-primary bg-primary/[0.02]" 
                              : "border-muted bg-muted/5 hover:border-muted-foreground/20"
                          )}
                        >
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{p.name}</span>
                            {form.watch('plan') === p.slug && (
                              <div className="size-5 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/20">
                                <Check className="size-2.5 text-primary-foreground" />
                              </div>
                            )}
                          </div>
                          <div>
                            <span className="text-3xl font-bold tracking-tight">
                              {p.price === 'Custom' ? 'Custom' : `$${p.price}`}
                            </span>
                            {p.price !== 'Custom' && <span className="text-xs text-muted-foreground font-medium ml-1">/mo</span>}
                          </div>
                          <div className="flex items-center gap-2 pt-2 border-t border-muted-foreground/10">
                            <Info className="size-3 text-muted-foreground" />
                            <span className="text-[10px] font-bold text-muted-foreground uppercase">{p.quota}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Base Currency</label>
                      <Select 
                        value={form.watch('base_currency')} 
                        onValueChange={(v) => form.setValue('base_currency', v as string)}
                      >
                        <SelectTrigger className="h-14 bg-muted/20 border-muted rounded-2xl focus:border-primary/50 transition-all text-base px-6">
                          <SelectValue placeholder="Select Currency" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl border-none shadow-2xl">
                          <SelectItem value="USD" className="rounded-xl">USD - US Dollar</SelectItem>
                          <SelectItem value="CDF" className="rounded-xl">CDF - Congolese Franc</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Actions */}
            <div className="pt-10 flex items-center justify-between">
              <Button
                type="button"
                variant="ghost"
                onClick={prevStep}
                disabled={step === 0}
                className="rounded-full gap-2 px-8 h-12 font-bold text-xs uppercase tracking-wider"
              >
                <ChevronLeft className="size-4" />
                Back
              </Button>

              {!isLastStep ? (
                <Button
                  type="button"
                  onClick={nextStep}
                  className="rounded-full gap-2 px-10 h-12 font-bold text-xs uppercase tracking-wider shadow-sm"
                >
                  Continue
                  <ChevronRight className="size-4" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={createTenant.isPending}
                  className="rounded-full gap-3 px-12 h-14 font-black uppercase tracking-widest shadow-xl shadow-primary/10"
                >
                  {createTenant.isPending ? (
                    <Loader2 className="size-5 animate-spin" />
                  ) : (
                    "Complete Onboarding"
                  )}
                </Button>
              )}
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
