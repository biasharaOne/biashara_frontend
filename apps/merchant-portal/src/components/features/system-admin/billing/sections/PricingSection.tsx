'use client';

import * as React from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { PlanFormValues } from '../schema';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface PricingSectionProps {
  readOnly?: boolean;
}

export function PricingSection({ readOnly }: PricingSectionProps) {
  const t = useTranslations('Billing.plans');
  const { register } = useFormContext<PlanFormValues>();

  const inputClasses = "h-12 rounded-xl bg-background shadow-sm border-muted transition-all focus:ring-4 focus:ring-primary/5";
  const labelClasses = "text-xs font-bold text-muted-foreground uppercase tracking-widest";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
      <div className="space-y-3">
        <h3 className="text-lg font-bold tracking-tight">{t('form.pricing')}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Set the commercial terms for this plan. Users can choose between monthly and yearly billing.
        </p>
      </div>

      <div className="lg:col-span-2 space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-10">
          <div className="grid gap-2.5">
            <Label className={labelClasses}>{t('form.priceMonthly')}</Label>
            <div className="relative">
              <Input 
                type="number" 
                {...register('price_monthly', { valueAsNumber: true })} 
                disabled={readOnly}
                className={cn(inputClasses, "pl-10")}
              />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">$</span>
            </div>
          </div>

          <div className="grid gap-2.5">
            <Label className={labelClasses}>{t('form.priceYearly')}</Label>
            <div className="relative">
              <Input 
                type="number" 
                {...register('price_yearly', { valueAsNumber: true })} 
                disabled={readOnly}
                className={cn(inputClasses, "pl-10")}
              />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">$</span>
            </div>
          </div>

          <div className="grid gap-2.5">
            <Label className={labelClasses}>{t('form.currency')}</Label>
            <Input 
              {...register('currency')} 
              disabled={readOnly}
              className={inputClasses}
            />
          </div>

          <div className="grid gap-2.5">
            <Label className={labelClasses}>{t('form.trialDays')}</Label>
            <Input 
              type="number" 
              {...register('trial_days', { valueAsNumber: true })} 
              disabled={readOnly}
              className={inputClasses}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
