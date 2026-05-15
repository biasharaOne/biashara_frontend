'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { ShieldCheck, Banknote, CreditCard, Smartphone, HelpCircle } from 'lucide-react';
import {
  Dialog as ShadDialog,
  DialogContent as ShadDialogContent,
  DialogDescription as ShadDialogDescription,
  DialogFooter as ShadDialogFooter,
  DialogHeader as ShadDialogHeader,
  DialogTitle as ShadDialogTitle,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from '@/components/ui/textarea';
import { Subscription, useSubscriptionActions, PaymentMethod } from '@/hooks/useSubscriptions';
import { usePlans } from '@/hooks/usePlans';

interface ManualValidationDialogProps {
  subscription: Subscription | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ManualValidationDialog({ subscription, open, onOpenChange }: ManualValidationDialogProps) {
  const t = useTranslations('Subscriptions');
  const { validate, isValidating } = useSubscriptionActions();
  const { plans, isLoading: isPlansLoading } = usePlans({ is_active: true });

  const [formData, setFormData] = React.useState({
    amount: '',
    method: 'BANK_TRANSFER' as PaymentMethod,
    days: '30',
    reference: '',
    notes: '',
    plan_id: ''
  });

  const currentPlan = React.useMemo(() => {
    return plans.find((p: any) => p.id === formData.plan_id);
  }, [plans, formData.plan_id]);

  React.useEffect(() => {
    if (subscription) {
      setFormData(prev => ({
        ...prev,
        plan_id: subscription.plan.id,
      }));
    }
  }, [subscription]);

  // Update amount when plan changes
  React.useEffect(() => {
    if (currentPlan) {
      setFormData(prev => ({ ...prev, amount: currentPlan.price_monthly?.toString() || '' }));
    }
  }, [currentPlan]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subscription) return;

    await validate({
      id: subscription.id,
      data: {
        amount: parseFloat(formData.amount),
        method: formData.method,
        days: parseInt(formData.days),
        reference: formData.reference,
        notes: formData.notes || undefined,
        plan_id: formData.plan_id || undefined
      }
    });
    
    onOpenChange(false);
    setFormData({
      amount: '',
      method: 'BANK_TRANSFER',
      days: '30',
      reference: '',
      notes: '',
      plan_id: ''
    });
  };

  const methods = [
    { value: 'BANK_TRANSFER', label: t('validation.methods.BANK_TRANSFER'), icon: Banknote },
    { value: 'MOBILE_MONEY', label: t('validation.methods.MOBILE_MONEY'), icon: Smartphone },
    { value: 'CASH', label: t('validation.methods.CASH'), icon: CreditCard },
    { value: 'OTHER', label: t('validation.methods.OTHER'), icon: HelpCircle },
  ];

  return (
    <ShadDialog open={open} onOpenChange={onOpenChange}>
      <ShadDialogContent className="sm:max-w-[480px] rounded-3xl border-muted-foreground/10 p-0 overflow-hidden bg-background">
        <form onSubmit={handleSubmit}>
          <div className="p-8 space-y-6">
            <ShadDialogHeader>
              <div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 mb-4 shadow-inner">
                <ShieldCheck className="size-6" />
              </div>
              <ShadDialogTitle className="text-2xl font-bold">{t('validation.title')}</ShadDialogTitle>
              <ShadDialogDescription className="text-sm">
                {t('validation.description')}
              </ShadDialogDescription>
            </ShadDialogHeader>

            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest pl-1">{t('table.plan')}</Label>
              <Select 
                value={formData.plan_id} 
                onValueChange={(val) => setFormData(prev => ({ ...prev, plan_id: val as string }))}
              >
                <SelectTrigger className="h-11 bg-muted/50 rounded-xl border-none ring-offset-background focus:ring-1 focus:ring-ring">
                  <SelectValue placeholder="Select Plan" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-muted-foreground/10">
                  {plans.map((plan: any) => (
                    <SelectItem key={plan.id} value={plan.id} className="rounded-lg">
                      <div className="flex items-center justify-between w-full gap-4">
                        <span>{plan.name}</span>
                        <span className="text-[10px] font-bold text-primary">${plan.price_monthly}/mo</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest pl-1">{t('validation.amount')}</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">$</span>
                  <Input 
                    type="number" 
                    placeholder="0.00" 
                    className="pl-7 h-11 bg-muted/50 rounded-xl"
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest pl-1">{t('validation.days')}</Label>
                <Select 
                  value={formData.days} 
                  onValueChange={(val) => setFormData(prev => ({ ...prev, days: val as string }))}
                >
                  <SelectTrigger className="h-11 bg-muted/50 rounded-xl border-none ring-offset-background focus:ring-1 focus:ring-ring">
                    <SelectValue placeholder="Days" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-muted-foreground/10">
                    <SelectItem value="7" className="rounded-lg">7 Days</SelectItem>
                    <SelectItem value="30" className="rounded-lg">30 Days</SelectItem>
                    <SelectItem value="90" className="rounded-lg">90 Days</SelectItem>
                    <SelectItem value="365" className="rounded-lg">1 Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest pl-1">{t('validation.method')}</Label>
              <Select 
                value={formData.method} 
                onValueChange={(val) => val && setFormData(prev => ({ ...prev, method: val as PaymentMethod }))}
              >
                <SelectTrigger className="h-11 bg-muted/50 rounded-xl border-none ring-offset-background focus:ring-1 focus:ring-ring">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-muted-foreground/10 p-1">
                  {methods.map((method) => (
                    <SelectItem key={method.value} value={method.value} className="rounded-lg gap-2">
                      <div className="flex items-center gap-2">
                        <method.icon className="size-4 text-muted-foreground" />
                        {method.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest pl-1">{t('validation.reference')}</Label>
              <Input 
                placeholder="TXN-XXXX-XXXX" 
                className="h-11 bg-muted/50 rounded-xl"
                required
                value={formData.reference}
                onChange={(e) => setFormData(prev => ({ ...prev, reference: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest pl-1">{t('validation.notes')}</Label>
              <Textarea 
                placeholder="Internal verification notes..." 
                className="resize-none h-20 bg-muted/50 rounded-xl border-none"
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              />
            </div>
          </div>

          <div className="bg-muted/30 p-8 pt-6 border-t border-muted-foreground/5">
            <ShadDialogFooter className="flex-row gap-3 sm:justify-end">
              <Button 
                type="button" 
                variant="ghost" 
                className="flex-1 sm:flex-none rounded-xl h-11"
                onClick={() => onOpenChange(false)}
                disabled={isValidating}
              >
                {t('cancel')}
              </Button>
              <Button 
                type="submit" 
                className="flex-1 sm:flex-none bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl h-11 px-8 shadow-lg shadow-emerald-500/20"
                disabled={isValidating}
              >
                {isValidating ? 'Validating...' : t('actions.validate')}
              </Button>
            </ShadDialogFooter>
          </div>
        </form>
      </ShadDialogContent>
    </ShadDialog>
  );
}
