'use client';

import * as React from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { PlanFormValues } from '../schema';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';

interface BasicInfoSectionProps {
  readOnly?: boolean;
  isSlugLocked?: boolean;
}

export function BasicInfoSection({ readOnly, isSlugLocked }: BasicInfoSectionProps) {
  const t = useTranslations('Billing.plans');
  const { register, formState: { errors } } = useFormContext<PlanFormValues>();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
      <div className="space-y-3">
        <h3 className="text-lg font-bold tracking-tight">{t('form.basicInfo')}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Define how this plan is identified within the system and displayed to your tenants.
        </p>
      </div>

      <div className="lg:col-span-2 space-y-8">
        <div className="grid gap-2.5">
          <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('form.name')}</Label>
          <Input 
            {...register('name')} 
            disabled={readOnly}
            placeholder="e.g. Professional Tier"
            className="h-12 rounded-xl bg-background shadow-sm border-muted transition-all focus:ring-4 focus:ring-primary/5"
          />
          {errors.name && <p className="text-xs font-medium text-destructive">{errors.name.message}</p>}
        </div>

        <div className="grid gap-2.5">
          <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('form.slug')}</Label>
          <div className="relative">
            <Input 
              {...register('slug')} 
              disabled={readOnly || isSlugLocked}
              placeholder="professional-tier"
              className={cn(
                "h-12 rounded-xl bg-background shadow-sm border-muted transition-all focus:ring-4 focus:ring-primary/5",
                isSlugLocked && "bg-muted/50 cursor-not-allowed"
              )}
            />
            {isSlugLocked && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <span className="text-[10px] font-bold text-muted-foreground uppercase bg-muted px-2 py-1 rounded">Locked</span>
              </div>
            )}
          </div>
          {errors.slug && <p className="text-xs font-medium text-destructive">{errors.slug.message}</p>}
          {isSlugLocked && (
            <p className="text-[10px] text-muted-foreground italic mt-1">
              Slug cannot be changed because this plan has active subscriptions.
            </p>
          )}
        </div>

        <div className="grid gap-2.5">
          <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('form.description')}</Label>
          <Textarea 
            {...register('description')} 
            disabled={readOnly}
            placeholder="Describe the value proposition of this tier..."
            className="min-h-[140px] rounded-xl bg-background shadow-sm border-muted transition-all focus:ring-4 focus:ring-primary/5 py-4 resize-none"
          />
          {errors.description && <p className="text-xs font-medium text-destructive">{errors.description.message}</p>}
        </div>
      </div>
    </div>
  );
}
