'use client';

import * as React from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Plus, X } from 'lucide-react';
import { PlanFormValues } from '../schema';
import { Label } from '@/components/ui/label';

interface FeaturesSectionProps {
  readOnly?: boolean;
}

export function FeaturesSection({ readOnly }: FeaturesSectionProps) {
  const t = useTranslations('Billing.plans');
  const { watch, setValue, getValues } = useFormContext<PlanFormValues>();
  const [newFeatureKey, setNewFeatureKey] = React.useState('');

  const features = watch('features') || {};
  const labelClasses = "text-xs font-bold text-muted-foreground uppercase tracking-widest";

  const addFeature = () => {
    if (!newFeatureKey) return;
    const current = getValues('features');
    setValue('features', { ...current, [newFeatureKey.toLowerCase().replace(/\s+/g, '_')]: false });
    setNewFeatureKey('');
  };

  const removeFeature = (key: string) => {
    const current = { ...getValues('features') };
    delete current[key];
    setValue('features', current, { shouldValidate: true });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
      <div className="space-y-3">
        <h3 className="text-lg font-bold tracking-tight">{t('form.features')}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Enable or disable specific modules and capabilities for this plan level.
        </p>
      </div>

      <div className="lg:col-span-2 space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {Object.keys(features).map((key) => (
            <div 
              key={key} 
              className="flex items-center justify-between p-6 rounded-2xl bg-background border shadow-sm transition-all hover:border-primary/20 group"
            >
              <div className="space-y-1">
                <Label className={labelClasses}>{key.replace('_', ' ')}</Label>
                <p className="text-[10px] text-muted-foreground italic font-medium">Feature flag</p>
              </div>
              <div className="flex items-center gap-4">
                <Switch 
                  checked={!!features[key]}
                  onCheckedChange={(checked: boolean) => {
                    if (!readOnly) setValue(`features.${key}` as any, checked, { shouldValidate: true });
                  }}
                  disabled={readOnly}
                />
                {!readOnly && (
                  <button 
                    type="button" 
                    onClick={() => removeFeature(key)} 
                    className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}

          {!readOnly && (
            <div className="flex flex-col gap-3 p-6 rounded-2xl border-2 border-dashed border-muted transition-colors hover:border-primary/20">
              <Label className={labelClasses}>New Feature Capability</Label>
              <div className="flex gap-2">
                <Input 
                  placeholder="e.g. advance_analytics" 
                  value={newFeatureKey} 
                  onChange={e => setNewFeatureKey(e.target.value)}
                  className="h-10 text-xs rounded-lg border-none bg-muted/50 focus:bg-background"
                />
                <Button 
                  type="button" 
                  size="sm" 
                  className="h-10 px-3 rounded-lg" 
                  onClick={addFeature}
                  disabled={!newFeatureKey}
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
