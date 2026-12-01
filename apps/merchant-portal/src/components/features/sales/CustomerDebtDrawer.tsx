'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Customer } from '@/api/sales/customers';
import { useCustomerDebtHistory } from '@/hooks/useCustomers';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { formatCurrencyAmount, getTenantBaseCurrency } from '@/lib/currency';

interface CustomerDebtDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer: Customer | null;
}

export function CustomerDebtDrawer({
  open,
  onOpenChange,
  customer,
}: CustomerDebtDrawerProps) {
  const t = useTranslations('Sales.Customers');
  const { tenantDetails } = useTenantSettings();
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const { data: records = [], isLoading } = useCustomerDebtHistory(customer?.id, open);

  if (!customer) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md w-full overflow-y-auto">
        <SheetHeader className="pb-4 border-b border-border/50">
          <SheetTitle className="text-sm font-semibold text-foreground">
            {t('drawer.title')}
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            {t('drawer.subtitle', { name: customer.name, phone: customer.phone })}
          </SheetDescription>
        </SheetHeader>

        <div className="grid grid-cols-2 gap-3 my-4">
          <div className="rounded-lg border border-border/60 p-3 bg-card">
            <span className="text-[11px] text-muted-foreground">{t('drawer.currentDebt')}</span>
            <p className="text-base font-semibold text-foreground mt-1">
              {formatCurrencyAmount(customer.total_debt, baseCurrency)}
            </p>
          </div>
          <div className="rounded-lg border border-border/60 p-3 bg-card">
            <span className="text-[11px] text-muted-foreground">{t('drawer.creditLimit')}</span>
            <p className="text-base font-semibold text-foreground mt-1">
              {formatCurrencyAmount(customer.credit_limit, baseCurrency)}
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {isLoading ? (
            <p className="text-xs text-muted-foreground py-6 text-center">...</p>
          ) : records.length === 0 ? (
            <p className="text-xs text-muted-foreground py-8 text-center">{t('drawer.empty')}</p>
          ) : (
            records.map((rec) => {
              const amount = Number(rec.amount || 0);
              const isPayment = rec.type === 'PAYMENT' || amount < 0;
              const dateStr = rec.created_at ? new Date(rec.created_at).toLocaleString() : '-';

              return (
                <div
                  key={rec.id}
                  className="rounded-md border border-border/60 p-3 bg-card flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground">
                      {rec.reference || rec.type}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{dateStr}</p>
                    {rec.user_name && (
                      <p className="text-[11px] text-muted-foreground/80 mt-0.5">
                        {t('drawer.byUser', { user: rec.user_name })}
                      </p>
                    )}
                  </div>
                  <span
                    className={`text-xs font-semibold whitespace-nowrap ${
                      isPayment
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-destructive'
                    }`}
                  >
                    {isPayment ? '-' : '+'}
                    {formatCurrencyAmount(Math.abs(amount), baseCurrency)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
