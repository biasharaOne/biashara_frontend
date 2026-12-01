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
import { Sale } from '@/api/sales/sales';
import { formatCurrencyAmount } from '@/lib/currency';

interface SaleDetailsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sale: Sale | null;
}

export function SaleDetailsDrawer({ open, onOpenChange, sale }: SaleDetailsDrawerProps) {
  const t = useTranslations('Sales.Orders');

  if (!sale) return null;

  const saleCurrency = sale.currency || 'CDF';

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md w-full overflow-y-auto">
        <SheetHeader className="pb-4 border-b border-border/50">
          <SheetTitle className="text-sm font-semibold text-foreground">
            {sale.reference || t('drawer.title')}
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            {t('drawer.subtitle')}
          </SheetDescription>
        </SheetHeader>

        <div className="grid grid-cols-2 gap-3 my-4 text-xs">
          <div className="rounded-md border border-border/60 p-2.5">
            <span className="text-[11px] text-muted-foreground block">{t('drawer.customer')}</span>
            <span className="font-medium text-foreground">
              {sale.customer_name || t('walkInCustomer')}
            </span>
          </div>
          <div className="rounded-md border border-border/60 p-2.5">
            <span className="text-[11px] text-muted-foreground block">{t('drawer.cashier')}</span>
            <span className="font-medium text-foreground">{sale.cashier_name || '-'}</span>
          </div>
          <div className="rounded-md border border-border/60 p-2.5">
            <span className="text-[11px] text-muted-foreground block">{t('drawer.method')}</span>
            <span className="font-medium text-foreground">
              {t(`methods.${sale.payment_method}`)}
            </span>
          </div>
          <div className="rounded-md border border-border/60 p-2.5">
            <span className="text-[11px] text-muted-foreground block">{t('drawer.status')}</span>
            <span className="font-medium text-foreground">{t(`statuses.${sale.status}`)}</span>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <h4 className="text-xs font-semibold text-foreground">
            {t('drawer.itemsTitle', { count: sale.items?.length || 0 })}
          </h4>
          {(sale.items || []).map((item) => (
            <div
              key={item.id}
              className="rounded-md border border-border/60 p-2.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-foreground truncate">{item.variant_name}</p>
                <p className="text-[11px] text-muted-foreground">
                  {t('drawer.qtyPrice', {
                    qty: Number(item.quantity),
                    price: formatCurrencyAmount(item.unit_price, saleCurrency),
                  })}
                </p>
              </div>
              <span className="text-xs font-semibold text-foreground whitespace-nowrap">
                {formatCurrencyAmount(item.subtotal, saleCurrency)}
              </span>
            </div>
          ))}
        </div>

        <div className="border-t border-border/50 pt-3 space-y-1.5 text-xs">
          <div className="flex justify-between">
            <span className="text-muted-foreground">{t('drawer.total')}</span>
            <span className="font-semibold text-foreground">
              {formatCurrencyAmount(sale.total_amount, saleCurrency)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">{t('drawer.paid')}</span>
            <span className="font-medium text-emerald-600 dark:text-emerald-400">
              {formatCurrencyAmount(sale.paid_amount, saleCurrency)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">{t('drawer.debt')}</span>
            <span
              className={`font-medium ${
                Number(sale.debt_amount || 0) > 0
                  ? 'text-destructive'
                  : 'text-muted-foreground'
              }`}
            >
              {formatCurrencyAmount(sale.debt_amount, saleCurrency)}
            </span>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
