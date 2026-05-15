'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { 
  Sheet, 
  SheetContent, 
  SheetDescription, 
  SheetHeader, 
  SheetTitle 
} from '@/components/ui/sheet';
import { usePaymentHistory, Subscription } from '@/hooks/useSubscriptions';
import { format } from 'date-fns';
import { 
  History, 
  Banknote, 
  Smartphone, 
  CreditCard, 
  HelpCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface PaymentHistorySheetProps {
  subscription: Subscription | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PaymentHistorySheet({ subscription, open, onOpenChange }: PaymentHistorySheetProps) {
  const t = useTranslations('Subscriptions');
  const { data: payments, isLoading } = usePaymentHistory(subscription?.id || null);

  const paymentsList = Array.isArray(payments) ? payments : (payments?.results || []);

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'BANK_TRANSFER': return Banknote;
      case 'MOBILE_MONEY': return Smartphone;
      case 'CASH': return CreditCard;
      default: return HelpCircle;
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md border-l border-muted-foreground/10 bg-background/95 backdrop-blur-xl p-0 overflow-hidden">
        <div className="flex flex-col h-full">
          <SheetHeader className="p-8 pb-6 border-b border-muted-foreground/5 bg-background/60 backdrop-blur-xl sticky top-0 z-20">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4 shadow-inner">
              <History className="size-6" />
            </div>
            <SheetTitle className="text-2xl font-bold">{t('history.title')}</SheetTitle>
            <SheetDescription className="text-sm">
              {t('history.description', { tenant: subscription?.tenant.name || '' })}
            </SheetDescription>
          </SheetHeader>

          <ScrollArea className="flex-1 h-full px-8 py-6">
            {isLoading ? (
              <div className="space-y-6">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="flex gap-4">
                    <Skeleton className="size-10 rounded-xl" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-48" />
                    </div>
                  </div>
                ))}
              </div>
            ) : paymentsList.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center opacity-40">
                <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <History className="size-8" />
                </div>
                <p className="text-sm font-medium">{t('history.noPayments')}</p>
              </div>
            ) : (
              <div className="space-y-8 relative">
                {/* Timeline line */}
                <div className="absolute left-5 top-2 bottom-2 w-px bg-muted-foreground/10" />

                {paymentsList.map((payment: any, i: number) => {
                  const Icon = getMethodIcon(payment.method);
                  return (
                    <div key={payment.id} className="relative flex gap-6 group">
                      {/* Icon Container */}
                      <div className="relative z-10 flex size-10 items-center justify-center rounded-xl bg-card border shadow-sm transition-transform group-hover:scale-110">
                        <Icon className="size-5 text-primary" />
                      </div>

                      <div className="flex-1 space-y-3 pb-8">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold">${payment.amount}</span>
                            <Badge variant="outline" className="h-5 px-1.5 text-[9px] uppercase tracking-wider bg-emerald-500/5 text-emerald-500 border-emerald-500/10">
                              {payment.status}
                            </Badge>
                          </div>
                          <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest flex items-center gap-1">
                            <Clock className="size-3" />
                            {payment.created_at ? format(new Date(payment.created_at), 'MMM dd, HH:mm') : '--'}
                          </span>
                        </div>

                        <div className="p-3 rounded-xl bg-muted/30 border border-muted-foreground/5 space-y-2">
                          <div className="flex items-center justify-between text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                            <span>{t('validation.reference')}</span>
                            <span className="text-foreground">{payment.reference}</span>
                          </div>
                          {payment.notes && (
                            <p className="text-xs text-muted-foreground italic border-t border-muted-foreground/5 pt-2">
                              "{payment.notes}"
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
          
          <div className="p-8 bg-muted/30 border-t border-muted-foreground/5">
            <div className="flex items-center justify-between text-xs font-bold uppercase text-muted-foreground tracking-widest">
              <span>Next Renewal</span>
              <div className="flex items-center gap-2 text-primary">
                {subscription?.current_period_end ? format(new Date(subscription.current_period_end), 'MMM dd, yyyy') : '--'}
                <ArrowRight className="size-3" />
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
