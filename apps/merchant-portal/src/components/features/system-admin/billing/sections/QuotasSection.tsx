'use client';

import * as React from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus, X } from 'lucide-react';
import { PlanFormValues } from '../schema';
import { Label } from '@/components/ui/label';

interface QuotasSectionProps {
  readOnly?: boolean;
}

export function QuotasSection({ readOnly }: QuotasSectionProps) {
  const t = useTranslations('Billing.plans');
  const { register, watch, setValue, getValues } = useFormContext<PlanFormValues>();
  const [newQuotaKey, setNewQuotaKey] = React.useState('');

  const quotas = watch('quotas') || {};
  const inputClasses = "h-12 rounded-xl bg-background shadow-sm border-muted transition-all focus:ring-4 focus:ring-primary/5";
  const labelClasses = "text-xs font-bold text-muted-foreground uppercase tracking-widest";

  const addQuota = () => {
    if (!newQuotaKey) return;
    const current = getValues('quotas');
    setValue('quotas', { ...current, [newQuotaKey.toLowerCase().replace(/\s+/g, '_')]: 0 });
    setNewQuotaKey('');
  };

  const removeQuota = (key: string) => {
    const current = { ...getValues('quotas') };
    delete current[key];
    setValue('quotas', current);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
      <div className="space-y-3">
        <h3 className="text-lg font-bold tracking-tight">{t('form.quotas')}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Manage hard limits for system resources. These values enforce restrictions on tenant usage.
        </p>
      </div>

      <div className="lg:col-span-2 space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-10">
          {Object.keys(quotas).map((key) => (
            <div key={key} className="grid gap-2.5 group relative">
              <div className="flex justify-between items-center">
                <Label className={labelClasses}>{key.replace('_', ' ')}</Label>
                {!readOnly && (
                  <button 
                    type="button" 
                    onClick={() => removeQuota(key)} 
                    className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
              <Input 
                type="number" 
                {...register(`quotas.${key}` as any, { valueAsNumber: true })} 
                disabled={readOnly}
                className={inputClasses}
              />
            </div>
          ))}

          {!readOnly && (
            <div className="grid gap-2.5 border-2 border-dashed border-muted rounded-2xl p-4 transition-colors hover:border-primary/20">
              <Label className={labelClasses}>New Resource Limit</Label>
              <div className="flex gap-2">
                <Input 
                  placeholder="e.g. max_orders" 
                  value={newQuotaKey} 
                  onChange={e => setNewQuotaKey(e.target.value)}
                  className="h-10 text-xs rounded-lg border-none bg-muted/50 focus:bg-background"
                />
                <Button 
                  type="button" 
                  size="sm" 
                  className="h-10 px-3 rounded-lg" 
                  onClick={addQuota}
                  disabled={!newQuotaKey}
                >
                  <Plus className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
