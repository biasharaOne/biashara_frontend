'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { 
  ShieldCheck, 
  Globe, 
  CreditCard, 
  Calendar, 
  Ban, 
  CheckCircle2, 
  History,
  Activity,
  Zap,
  Clock,
  ExternalLink
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Subscription } from '@/hooks/useSubscriptions';
import { usePlans } from '@/hooks/usePlans';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface SubscriptionDetailSheetProps {
  subscription: Subscription | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onValidate?: (sub: Subscription) => void;
  onHistory?: (sub: Subscription) => void;
}

export function SubscriptionDetailSheet({ 
  subscription, 
  open, 
  onOpenChange,
  onValidate,
  onHistory
}: SubscriptionDetailSheetProps) {
  const t = useTranslations('Subscriptions');
  const { plans } = usePlans({ is_active: true });

  if (!subscription) return null;

  const currentPlan = plans.find((p: any) => p.id === subscription.plan?.id);

  const getStatusInfo = (status: string, isBlocked: boolean) => {
    if (isBlocked) {
      return {
        label: t('status.SUSPENDED'),
        variant: 'destructive' as const,
        icon: Ban,
        color: 'text-destructive',
        bg: 'bg-destructive/10'
      };
    }

    switch (status) {
      case 'ACTIVE':
        return {
          label: t('status.ACTIVE'),
          variant: 'outline' as const,
          icon: CheckCircle2,
          color: 'text-emerald-500',
          bg: 'bg-emerald-500/10',
          border: 'border-emerald-500/20'
        };
      case 'TRIALING':
        return {
          label: t('status.TRIALING'),
          variant: 'outline' as const,
          icon: Clock,
          color: 'text-blue-500',
          bg: 'bg-blue-500/10',
          border: 'border-blue-500/20'
        };
      case 'PAST_DUE':
        return {
          label: t('status.PAST_DUE'),
          variant: 'outline' as const,
          icon: Activity,
          color: 'text-orange-500',
          bg: 'bg-orange-500/10',
          border: 'border-orange-500/20'
        };
      default:
        return {
          label: status,
          variant: 'secondary' as const,
          icon: ShieldCheck,
          color: 'text-muted-foreground',
          bg: 'bg-muted/10'
        };
    }
  };

  const statusInfo = getStatusInfo(subscription.status, subscription.is_blocked);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl w-full p-0 border-l-0 shadow-2xl bg-background">
        <ScrollArea className="h-full">
          <div className="p-8 space-y-8">
            <SheetHeader>
              <div className="flex items-center justify-between">
                <Badge 
                  variant={statusInfo.variant} 
                  className={cn(
                    "uppercase tracking-widest text-[10px] px-3 py-1 gap-1.5",
                    statusInfo.variant === 'outline' && statusInfo.bg,
                    statusInfo.variant === 'outline' && statusInfo.color,
                    statusInfo.variant === 'outline' && statusInfo.border
                  )}
                >
                  <statusInfo.icon className="size-3" />
                  {statusInfo.label}
                </Badge>
                <Badge variant="outline" className="uppercase tracking-widest text-[10px] px-3 py-1 bg-primary/5 text-primary border-primary/20 gap-1.5">
                  <Zap className="size-3" />
                  {subscription.plan?.name || 'Free Plan'}
                </Badge>
              </div>
              
              <div className="flex flex-col mt-6 space-y-1">
                <SheetTitle className="text-3xl font-bold tracking-tight text-foreground">
                  {subscription.tenant?.name}
                </SheetTitle>
                <div className="flex items-center gap-1.5 text-muted-foreground font-medium">
                  <Globe className="size-4" />
                  <span className="text-sm">{subscription.tenant?.subdomain}.biashara.com</span>
                </div>
              </div>
            </SheetHeader>

            <div className="grid grid-cols-2 gap-4">
              <Button 
                variant="outline" 
                className="rounded-xl gap-2 h-11 border-muted-foreground/10"
                onClick={() => onValidate?.(subscription)}
                disabled={subscription.plan?.slug === 'free'}
              >
                <ShieldCheck className="size-4 text-emerald-500" />
                {t('actions.validate')}
              </Button>
              <Button 
                variant="outline" 
                className="rounded-xl gap-2 h-11 border-muted-foreground/10"
                onClick={() => onHistory?.(subscription)}
              >
                <History className="size-4 text-primary" />
                {t('actions.history')}
              </Button>
            </div>

            <Separator className="bg-muted-foreground/5" />

            {/* Plan Details */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Zap className="size-3.5" />
                Subscription Details
              </div>
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center justify-between p-4 rounded-2xl border bg-muted/20 border-muted-foreground/5">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <CreditCard className="size-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">{t('table.plan')}</p>
                      <p className="text-sm font-bold text-foreground">{subscription.plan?.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-primary">
                      {currentPlan?.price_monthly ? `$${currentPlan.price_monthly}` : 'N/A'}
                    </p>
                    <p className="text-[10px] text-muted-foreground font-medium">per month</p>
                  </div>
                </div>
              </div>
            </section>

            <Separator className="bg-muted-foreground/5" />

            {/* Lifecycle Dates */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Calendar className="size-3.5" />
                Lifecycle & Billing
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-muted/20 border border-muted-foreground/5 space-y-1">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase">
                    <Activity className="size-3 text-emerald-500" />
                    Started At
                  </div>
                  <div className="text-sm font-semibold">
                    {subscription.created_at ? format(new Date(subscription.created_at), 'MMM dd, yyyy') : '--'}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-muted/20 border border-muted-foreground/5 space-y-1">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase">
                    <Calendar className="size-3 text-blue-500" />
                    Renewal Date
                  </div>
                  <div className="text-sm font-semibold">
                    {subscription.current_period_end ? format(new Date(subscription.current_period_end), 'MMM dd, yyyy') : '--'}
                  </div>
                </div>
              </div>
              
              {subscription.trial_end && (
                <div className="p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="size-4 text-blue-500" />
                    <span className="text-xs font-medium text-blue-600">Trial Period ending soon</span>
                  </div>
                  <span className="text-xs font-bold text-blue-600">
                    {format(new Date(subscription.trial_end), 'MMM dd')}
                  </span>
                </div>
              )}
            </section>

            <Separator className="bg-muted-foreground/5" />

            {/* System Identifiers */}
            <section className="space-y-4 pb-8">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <ShieldCheck className="size-3.5" />
                System Identifiers
              </div>
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-muted/30 border border-muted-foreground/5 space-y-1">
                  <div className="text-[10px] font-bold text-muted-foreground uppercase">Subscription UUID</div>
                  <div className="text-xs font-mono break-all text-muted-foreground">{subscription.id}</div>
                </div>
                <div className="p-4 rounded-2xl bg-muted/30 border border-muted-foreground/5 space-y-1">
                  <div className="text-[10px] font-bold text-muted-foreground uppercase">Tenant UUID</div>
                  <div className="text-xs font-mono break-all text-muted-foreground">{subscription.tenant?.id}</div>
                </div>
              </div>
            </section>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
