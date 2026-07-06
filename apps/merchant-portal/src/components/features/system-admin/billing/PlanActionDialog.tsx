'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { AlertCircle, RotateCcw, ShieldAlert } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from '@/lib/utils';
import { SubscriptionPlan } from '@/api/plans';

interface PlanActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'archive' | 'restore';
  plan: SubscriptionPlan | null;
  onConfirm: () => void;
}

export function PlanActionDialog({
  open,
  onOpenChange,
  mode,
  plan,
  onConfirm
}: PlanActionDialogProps) {
  const t = useTranslations('Billing.plans');
  const subscriberCount = plan?.active_subscriptions_count || 0;
  const isCascadeRisk = mode === 'archive' && subscriberCount > 0;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className={cn(isCascadeRisk && "border-destructive/50 shadow-2xl shadow-destructive/10")}>
        <AlertDialogHeader>
          <div className={cn(
            "size-12 rounded-full flex items-center justify-center mb-4",
            isCascadeRisk ? "bg-destructive/20" : mode === 'archive' ? "bg-destructive/10" : "bg-primary/10"
          )}>
            {isCascadeRisk ? (
              <ShieldAlert className="size-6 text-destructive animate-pulse" />
            ) : mode === 'archive' ? (
              <AlertCircle className="size-6 text-destructive" />
            ) : (
              <RotateCcw className="size-6 text-primary" />
            )}
          </div>
          <AlertDialogTitle>
            {isCascadeRisk ? "Critical: Action Required" : mode === 'archive' ? t('archiveConfirmTitle') : t('restoreConfirmTitle')}
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-4">
            {isCascadeRisk ? (
              <div className="p-4 rounded-xl bg-destructive/5 border border-destructive/10 text-destructive font-medium text-sm leading-relaxed">
                {t('cascadeWarning', { count: subscriberCount })}
              </div>
            ) : (
              <span>{mode === 'archive' ? t('archiveConfirmDescription') : t('restoreConfirmDescription')}</span>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="rounded-full">{t('cancel')}</AlertDialogCancel>
          <AlertDialogAction 
            onClick={onConfirm}
            className={cn(
              "rounded-full px-6",
              mode === 'archive' ? "bg-destructive hover:bg-destructive/90" : "bg-primary hover:bg-primary/90"
            )}
          >
            {mode === 'archive' ? (isCascadeRisk ? "Confirm Downgrade & Archive" : t('archivePlan')) : t('restorePlan')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
