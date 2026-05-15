'use client';

import * as React from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Separator } from '@/components/ui/separator';
import { SubscriptionPlan } from '@/api/plans';
import { usePlans } from '@/hooks/usePlans';
import { planSchema, PlanFormValues } from './schema';
import { 
  ArrowLeft, 
  Loader2, 
  Save, 
  LayoutGrid, 
  Tag, 
  Database, 
  ShieldCheck, 
  Eye,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

// Modular Sections
import { BasicInfoSection } from './sections/BasicInfoSection';
import { PricingSection } from './sections/PricingSection';
import { QuotasSection } from './sections/QuotasSection';
import { FeaturesSection } from './sections/FeaturesSection';
import { VisibilitySection } from './sections/VisibilitySection';

interface PlanFormProps {
  plan?: SubscriptionPlan | null;
  readOnly?: boolean;
}

export function PlanForm({ plan, readOnly = false }: PlanFormProps) {
  const t = useTranslations('Billing.plans');
  const router = useRouter();
  const { createPlan, updatePlan, isCreating, isUpdating } = usePlans();
  const [activeSection, setActiveSection] = React.useState('basic');

  const sections = [
    { id: 'basic', label: t('form.basicInfo'), icon: LayoutGrid },
    { id: 'pricing', label: t('form.pricing'), icon: Tag },
    { id: 'quotas', label: t('form.quotas'), icon: Database },
    { id: 'features', label: t('form.features'), icon: ShieldCheck },
    { id: 'visibility', label: t('form.visibility'), icon: Eye },
  ];

  const methods = useForm<PlanFormValues>({
    resolver: zodResolver(planSchema) as any,
    defaultValues: plan ? {
      name: plan.name,
      slug: plan.slug,
      description: plan.description,
      price_monthly: Number(plan.price_monthly),
      price_yearly: Number(plan.price_yearly),
      currency: plan.currency,
      trial_days: plan.trial_days,
      is_active: plan.is_active,
      is_public: plan.is_public,
      quotas: plan.quotas || {},
      features: plan.features || {},
    } : {
      name: '',
      slug: '',
      description: '',
      price_monthly: 0,
      price_yearly: 0,
      currency: 'USD',
      trial_days: 14,
      is_active: true,
      is_public: true,
      quotas: {
        max_users: 5,
        max_products: 100,
        storage_mb: 1024,
      },
      features: {
        pos_module: false,
        inventory_tracking: true,
      },
    },
  });

  const onInvalid = (errors: any) => {
    console.error('🚫 [PlanForm] Validation failed:', errors);
    toast.error('Please check the form for errors');
  };

  const onSubmit = async (data: PlanFormValues) => {
    if (readOnly) return;
    try {
      console.log('🚀 [PlanForm] Submitting data:', data);
      if (plan) {
        await updatePlan({ id: plan.id, data: data as any });
      } else {
        await createPlan(data as any);
      }
      router.push('/system-admin/billing/plans');
    } catch (error) {
      console.error('❌ [PlanForm] Submission failed:', error);
    }
  };

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isSlugLocked = !!(plan && (plan.slug === 'free' || (plan.active_subscriptions_count ?? 0) > 0));
  const isProcessing = isCreating || isUpdating;

  return (
    <div className="flex flex-col min-h-screen bg-[#fafafa] dark:bg-[#0a0a0a]">
      {/* Ultra-Minimal Header */}
      <header className="h-20 border-b bg-background/80 backdrop-blur-xl sticky top-0 z-30 px-8">
        <div className="h-full max-w-screen-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => router.back()}
              className="rounded-full hover:bg-muted transition-colors"
            >
              <ArrowLeft className="size-5" />
            </Button>
            <div className="flex flex-col">
              <h1 className="text-xl font-bold tracking-tight">
                {readOnly ? t('viewPlan') : plan ? t('editPlan') : t('addNew')}
              </h1>
              <div className="flex items-center gap-2 text-[10px] font-medium text-muted-foreground uppercase tracking-widest">
                <span>Billing</span>
                <span className="text-muted-foreground/30">/</span>
                <span>Plans</span>
                <span className="text-muted-foreground/30">/</span>
                <span className="text-primary">{plan?.name || 'New Tier'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              onClick={() => router.back()}
              className="rounded-full px-6 font-semibold"
            >
              Cancel
            </Button>
            {!readOnly && (
              <Button 
                onClick={methods.handleSubmit(onSubmit, onInvalid) as any}
                disabled={isProcessing}
                className="rounded-full px-8 font-bold shadow-2xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                {isProcessing ? <Loader2 className="size-4 animate-spin mr-2" /> : <Save className="size-4 mr-2" />}
                {plan ? "Save Changes" : "Create Plan"}
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 flex max-w-screen-2xl mx-auto w-full">
        {/* Minimalist Sidebar Nav */}
        <aside className="w-80 sticky top-20 h-[calc(100vh-5rem)] border-r p-8 hidden lg:block">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-6 px-2">Configuration</p>
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => scrollToSection(section.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group",
                  activeSection === section.id 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <section.icon className={cn(
                  "size-4 transition-colors",
                  activeSection === section.id ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
                )} />
                {section.label}
                {activeSection === section.id && (
                  <motion.div layoutId="active-pill" className="ml-auto">
                    <CheckCircle2 className="size-3.5" />
                  </motion.div>
                )}
              </button>
            ))}
          </div>

          <div className="mt-auto pt-8">
            <div className="p-6 rounded-2xl bg-muted/30 border border-muted-foreground/10 space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Pro Tip</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Quotas and Features are stored as JSONB for maximum extensibility. You can add custom keys as needed.
              </p>
            </div>
          </div>
        </aside>

        {/* Focused Content Area */}
        <main className="flex-1 p-8 lg:p-16 overflow-y-auto">
          <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit, onInvalid) as any} className="max-w-3xl space-y-24 pb-32">
              <div id="basic" className="scroll-mt-32">
                <BasicInfoSection readOnly={readOnly} isSlugLocked={isSlugLocked} />
              </div>
              
              <div id="pricing" className="scroll-mt-32">
                <Separator className="mb-16" />
                <PricingSection readOnly={readOnly} />
              </div>

              <div id="quotas" className="scroll-mt-32">
                <Separator className="mb-16" />
                <QuotasSection readOnly={readOnly} />
              </div>

              <div id="features" className="scroll-mt-32">
                <Separator className="mb-16" />
                <FeaturesSection readOnly={readOnly} />
              </div>

              <div id="visibility" className="scroll-mt-32">
                <Separator className="mb-16" />
                <VisibilitySection planId={plan?.id} readOnly={readOnly} />
              </div>
            </form>
          </FormProvider>
        </main>
      </div>
    </div>
  );
}
