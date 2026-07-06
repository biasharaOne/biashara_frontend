'use client';

import * as React from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Link } from '@/i18n/routing';
import { buttonVariants } from '@/components/ui/button';
import { PlanFormValues } from '../schema';
import { cn } from '@/lib/utils';
import { Activity } from 'lucide-react';

interface VisibilitySectionProps {
  planId?: string;
  readOnly?: boolean;
}

export function VisibilitySection({ planId, readOnly }: VisibilitySectionProps) {
  const t = useTranslations('Billing.plans');
  const { watch, setValue } = useFormContext<PlanFormValues>();
  const labelClasses = "text-xs font-bold text-muted-foreground uppercase tracking-widest";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
      <div className="space-y-3">
        <h3 className="text-lg font-bold tracking-tight">{t('form.visibility')}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Control the availability and visibility of this plan across the marketplace.
        </p>
      </div>

      <div className="lg:col-span-2 space-y-12">
        <div className="grid grid-cols-1 gap-6">
          <div className="flex items-center justify-between p-8 rounded-3xl bg-primary/[0.03] border border-primary/10 transition-all hover:bg-primary/[0.05]">
            <div className="space-y-2">
              <Label className={cn(labelClasses, "text-primary")}>{t('form.isPublic')}</Label>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-md">{t('form.publicDesc')}</p>
            </div>
            <Switch 
              checked={!!watch('is_public')}
              onCheckedChange={(checked: boolean) => { if (!readOnly) setValue('is_public', checked, { shouldValidate: true }); }}
              disabled={readOnly}
              className="data-[state=checked]:bg-primary"
            />
          </div>

          <div className="flex items-center justify-between p-8 rounded-3xl bg-background border shadow-sm transition-all hover:border-muted-foreground/30">
            <div className="space-y-2">
              <Label className={labelClasses}>{t('form.isActive')}</Label>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-md">{t('form.activeDesc')}</p>
            </div>
            <Switch 
              checked={!!watch('is_active')}
              onCheckedChange={(checked: boolean) => { if (!readOnly) setValue('is_active', checked, { shouldValidate: true }); }}
              disabled={readOnly}
            />
          </div>
        </div>

        {planId && (
          <div className="p-8 rounded-3xl bg-muted/20 border border-muted flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                <Activity className="size-3.5" />
                Audit Intelligence
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">View the complete forensic history of this subscription plan.</p>
            </div>
            <Link 
              href={`/system-admin/logs?content_type=subscriptionplan&object_id=${planId}`}
              className={cn(buttonVariants({ variant: 'secondary', size: 'sm' }), "rounded-full px-8 font-bold text-[10px] uppercase tracking-widest")}
            >
              System Logs
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
