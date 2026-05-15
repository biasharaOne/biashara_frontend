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
import { usePlans } from '@/hooks/usePlans';
import { useRequestUpgrade } from '@/hooks/useSubscriptions';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Check, Zap, Rocket, ShieldCheck, ChevronRight, Star, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface UpgradePlanSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentPlanSlug?: string;
}

export function UpgradePlanSheet({ open, onOpenChange, currentPlanSlug = 'free' }: UpgradePlanSheetProps) {
  const t = useTranslations('Billing');
  const { plans, isLoading } = usePlans({ is_active: true });
  const { requestUpgrade, isSubmitting } = useRequestUpgrade();

  const handleRequestUpgrade = async (plan: any) => {
    try {
      await requestUpgrade(plan.id);
      onOpenChange(false);
    } catch (error) {
      // Error handled by hook toast
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-2xl border-l-0 bg-background/95 backdrop-blur-xl p-0 overflow-hidden shadow-2xl">
        <div className="flex flex-col h-full">
          <SheetHeader className="p-10 pb-8 border-b border-muted-foreground/5 bg-gradient-to-b from-primary/5 to-transparent">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground mb-6 shadow-xl shadow-primary/20">
              <Rocket className="size-7" />
            </div>
            <SheetTitle className="text-3xl font-bold tracking-tight">Scale Your Business</SheetTitle>
            <SheetDescription className="text-base mt-2">
              Choose the plan that fits your growth. Upgrade anytime as your team and sales expand.
            </SheetDescription>
          </SheetHeader>

          <ScrollArea className="flex-1 h-full px-10 py-8">
            <div className="grid grid-cols-1 gap-6">
              {isLoading ? (
                // Loading skeletons
                [1, 2, 3].map(i => (
                  <div key={i} className="h-48 rounded-3xl bg-muted/20 animate-pulse" />
                ))
              ) : (
                plans.map((plan: any, i: number) => {
                  const isCurrent = plan.slug === currentPlanSlug;
                  const isPopular = plan.slug === 'premium'; // Mocking popular choice

                  return (
                    <motion.div
                      key={plan.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className={cn(
                        "relative group p-6 rounded-[2rem] border transition-all duration-500",
                        isCurrent 
                          ? "bg-muted/30 border-muted-foreground/10 opacity-70" 
                          : isPopular 
                            ? "bg-primary/[0.03] border-primary/20 shadow-lg shadow-primary/5" 
                            : "bg-card border-muted-foreground/10 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5"
                      )}
                    >
                      {isPopular && (
                        <div className="absolute -top-3 left-8">
                          <Badge className="bg-primary text-primary-foreground border-none px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20">
                            Most Popular
                          </Badge>
                        </div>
                      )}

                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="space-y-4 flex-1">
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "size-10 rounded-xl flex items-center justify-center shadow-inner",
                              isPopular ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                            )}>
                              {isPopular ? <Zap className="size-5" /> : <Star className="size-5" />}
                            </div>
                            <div>
                              <h3 className="text-xl font-bold">{plan.name}</h3>
                              {isCurrent && (
                                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                                  Current Plan
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                            {/* Simple features preview */}
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Check className="size-4 text-emerald-500" />
                              <span>{plan.quotas?.max_products || 'Unlimited'} Products</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Check className="size-4 text-emerald-500" />
                              <span>{plan.quotas?.max_users || 'Unlimited'} Users</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-center md:items-end gap-4 min-w-[140px]">
                          <div className="text-center md:text-right">
                            <span className="text-3xl font-black text-foreground">${plan.price_monthly}</span>
                            <span className="text-xs text-muted-foreground font-medium">/month</span>
                          </div>

                          <Button
                            disabled={isCurrent || isSubmitting}
                            onClick={() => handleRequestUpgrade(plan)}
                            className={cn(
                              "w-full rounded-2xl h-12 text-xs font-bold uppercase tracking-widest transition-all",
                              isPopular 
                                ? "bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20" 
                                : "variant-outline border-primary/20 text-primary hover:bg-primary/5"
                            )}
                          >
                            {isSubmitting ? (
                              <>
                                <Loader2 className="size-4 mr-2 animate-spin" />
                                Requesting...
                              </>
                            ) : (
                              <>
                                {isCurrent ? 'Active' : 'Upgrade Plan'}
                                {!isCurrent && <ChevronRight className="size-4 ml-2" />}
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
            
            {/* Trusted badge */}
            <div className="mt-12 flex flex-col items-center text-center space-y-4 opacity-50 pb-8">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                <ShieldCheck className="size-4" />
                Secure Billing & 24/7 Support
              </div>
            </div>
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
}
