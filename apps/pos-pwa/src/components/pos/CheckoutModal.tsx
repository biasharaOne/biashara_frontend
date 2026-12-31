'use client';

import * as React from 'react';
import { usePosStore } from '@/store/usePosStore';
import { useCashierAuthStore } from '@/store/useCashierAuthStore';
import { PaymentMethod, SalePayload } from '@/types/pos';
import { generateUuid7 } from '@/lib/uuid7';
import { edgeFetch } from '@/lib/api';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Banknote, CreditCard, Delete, Smartphone, UserCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

const OFFLINE_QUEUE_KEY = 'biashara_pos_offline_sales_v1';

export function CheckoutModal({ onSaleCompleted }: { onSaleCompleted?: () => void }) {
  const {
    cart,
    selectedCustomer,
    grandTotal,
    clearCart,
    isCheckoutOpen,
    setCheckoutOpen,
    setLastCompletedSale,
    loadCatalog,
  } = usePosStore();
  const { user, posSettings, tenantContext } = useCashierAuthStore();

  const currency = tenantContext.base_currency || 'USD';
  const rate = tenantContext.exchange_rate || 2500;
  const totalAmount = grandTotal();
  const secondaryCurrency = currency === 'USD' ? 'CDF' : 'USD';
  const secondaryAmount = currency === 'USD' ? totalAmount * rate : rate > 0 ? totalAmount / rate : 0;

  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>('CASH');
  const [cashTendered, setCashTendered] = React.useState<string>('0');
  const [reference, setReference] = React.useState<string>('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (isCheckoutOpen) {
      setCashTendered(totalAmount.toString());
      setPaymentMethod('CASH');
      setReference('');
      setSubmitError(null);
    }
  }, [isCheckoutOpen, totalAmount]);

  const tenderedNum = Math.max(0, Number(cashTendered) || 0);
  const isCreditMode = paymentMethod === 'CREDIT';

  // For CREDIT mode, tenderedNum is the partial upfront payment (can be 0..totalAmount)
  const paidAmount = isCreditMode
    ? Math.min(tenderedNum, totalAmount)
    : paymentMethod === 'CASH'
      ? Math.min(tenderedNum, totalAmount)
      : totalAmount;
  const debtAmount = Math.max(0, totalAmount - paidAmount);
  const changeDue = paymentMethod === 'CASH' ? Math.max(0, tenderedNum - totalAmount) : 0;

  const canConfirm =
    cart.length > 0 &&
    !isSubmitting &&
    (isCreditMode
      ? Boolean(selectedCustomer) && posSettings.allow_credit_sales
      : paymentMethod !== 'CASH' || tenderedNum >= totalAmount);

  const quickDenominations =
    currency === 'CDF' ? [5000, 10000, 20000, 50000] : [5, 10, 20, 50, 100];

  const handleKeypadPress = (val: string) => {
    if (val === 'CLEAR') {
      setCashTendered('0');
    } else if (val === 'BACKSPACE') {
      setCashTendered((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'));
    } else if (val === '.') {
      setCashTendered((prev) => (prev.includes('.') ? prev : `${prev}.`));
    } else {
      setCashTendered((prev) => (prev === '0' ? val : prev + val));
    }
  };

  const handleConfirmSale = async () => {
    if (!canConfirm) return;
    setIsSubmitting(true);
    setSubmitError(null);

    const saleId = generateUuid7();
    const paymentId = generateUuid7();
    const storeId = user?.store_id || '';

    const apiPayload = {
      customer_id: selectedCustomer?.id || null,
      currency,
      paid_amount: paidAmount.toFixed(2),
      payment_method: isCreditMode ? (paidAmount > 0 ? 'CASH' : 'CREDIT') : paymentMethod,
      reference: reference.trim(),
      items: cart.map((item) => ({
        variant_id: item.variantId,
        warehouse_id: item.warehouseId,
        quantity: item.quantity,
        unit_price: item.price.toFixed(2),
      })),
    };

    const receiptPayload: SalePayload = {
      id: saleId,
      store_id: storeId,
      customer_id: selectedCustomer?.id || null,
      customer_name: selectedCustomer?.name || 'Walk-in',
      cashier_name: user?.full_name || user?.name || user?.username || undefined,
      currency,
      items: cart.map((item) => ({
        id: generateUuid7(),
        variant_id: item.variantId,
        product_name: item.productName,
        quantity: item.quantity,
        unit_price: item.price,
        subtotal: item.price * item.quantity,
      })),
      payments: [
        {
          id: paymentId,
          amount: paidAmount,
          payment_method: paymentMethod,
          reference: reference.trim() || undefined,
        },
      ],
      payment_method: paymentMethod,
      total_amount: totalAmount,
      paid_amount: paidAmount,
      debt_amount: debtAmount,
      cash_tendered: paymentMethod === 'CASH' || isCreditMode ? tenderedNum : totalAmount,
      change_due: changeDue,
      created_at: new Date().toISOString(),
    };

    try {
      const missingWarehouse = cart.some((item) => !item.warehouseId);
      if (missingWarehouse) {
        setSubmitError('One or more items have no warehouse stock record. Sync catalog or check inventory.');
        setIsSubmitting(false);
        return;
      }

      const res = await edgeFetch<any>('sales/', {
        method: 'POST',
        body: JSON.stringify(apiPayload),
      });

      if (res.error) {
        // Queue offline only if network is disconnected (status 0)
        if (res.status === 0 && typeof window !== 'undefined') {
          const existing = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
          existing.push({ id: saleId, apiPayload, created_at: receiptPayload.created_at });
          localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(existing));
          receiptPayload.offline_queued = true;
        } else {
          setSubmitError(res.error);
          setIsSubmitting(false);
          return;
        }
      } else if (res.data?.id) {
        receiptPayload.id = res.data.id;
        if (res.data.cashier_name) {
          receiptPayload.cashier_name = res.data.cashier_name;
        }
        if (res.data.verification_signature) {
          receiptPayload.verification_signature = res.data.verification_signature;
        }
        if (res.data.verification_url) {
          receiptPayload.verification_url = res.data.verification_url;
        }
      }

      clearCart();
      setCheckoutOpen(false);
      setLastCompletedSale(receiptPayload);
      onSaleCompleted?.();
      if (!receiptPayload.offline_queued) {
        loadCatalog();
      }
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'Checkout failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isCheckoutOpen} onOpenChange={(open) => !open && setCheckoutOpen(false)}>
      <DialogContent className="max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] overflow-y-auto rounded-lg border bg-card p-4 sm:max-w-lg sm:p-6">
        <DialogHeader className="border-b pb-3">
          <DialogTitle className="text-base font-semibold">Complete Payment</DialogTitle>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold tabular-nums">
              {currency} {totalAmount.toLocaleString()}
            </span>
            {posSettings.show_dual_currency ? (
              <span className="text-xs text-muted-foreground tabular-nums">
                ≈ {secondaryCurrency}{' '}
                {secondaryAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
            ) : null}
          </div>
        </DialogHeader>

        {submitError ? (
          <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {submitError}
          </div>
        ) : null}

        {/* Payment Method Selector */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { id: 'CASH' as const, label: 'Cash', icon: Banknote, disabled: false },
            { id: 'MOBILE_MONEY' as const, label: 'Mobile Money', icon: Smartphone, disabled: false },
            { id: 'CARD' as const, label: 'Card', icon: CreditCard, disabled: false },
            {
              id: 'CREDIT' as const,
              label: 'Credit',
              icon: UserCheck,
              disabled: !posSettings.allow_credit_sales || !selectedCustomer,
            },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              disabled={m.disabled}
              onClick={() => {
                setPaymentMethod(m.id);
                if (m.id === 'CREDIT') setCashTendered('0');
                else if (m.id === 'CASH') setCashTendered(totalAmount.toString());
              }}
              className={cn(
                'flex flex-col items-center justify-center gap-1 rounded-md border py-2.5 text-xs font-medium transition-colors',
                paymentMethod === m.id
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'bg-background text-foreground hover:bg-muted/50',
                m.disabled && 'cursor-not-allowed opacity-40',
              )}
            >
              <m.icon className="h-4 w-4" />
              {m.label}
            </button>
          ))}
        </div>

        {!selectedCustomer && posSettings.allow_credit_sales ? (
          <p className="text-[11px] text-muted-foreground">
            Select a registered customer in the cart to enable Credit sales.
          </p>
        ) : null}

        {/* Cash / Credit Tendered Keypad */}
        {paymentMethod === 'CASH' || paymentMethod === 'CREDIT' ? (
          <div className="space-y-3">
            <div className="flex flex-col items-stretch justify-between gap-2 sm:flex-row sm:items-center sm:gap-3">
              <label className="text-xs font-medium text-muted-foreground">
                {isCreditMode ? 'Upfront Deposit (Optional)' : 'Cash Tendered'}
              </label>
              <Input
                type="text"
                inputMode="decimal"
                value={cashTendered}
                onChange={(e) => setCashTendered(e.target.value.replace(/[^0-9.]/g, ''))}
                className="h-10 w-full text-right font-mono text-sm font-semibold tabular-nums sm:h-9 sm:w-40"
              />
            </div>

            {/* Smart Quick Denomination Pills */}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCashTendered(totalAmount.toString())}
                className="rounded border bg-background px-2.5 py-1 text-xs font-medium hover:bg-muted/50"
              >
                Exact
              </button>
              {quickDenominations.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setCashTendered(amt.toString())}
                  className="rounded border bg-background px-2.5 py-1 text-xs font-medium tabular-nums hover:bg-muted/50"
                >
                  {currency} {amt.toLocaleString()}
                </button>
              ))}
            </div>

            {/* Numeric Pad */}
            <div className="grid grid-cols-4 gap-1.5">
              {['7', '8', '9', 'CLEAR', '4', '5', '6', 'BACKSPACE', '1', '2', '3', '.', '0', '00'].map(
                (key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleKeypadPress(key)}
                    className="flex h-11 items-center justify-center rounded border bg-background text-sm font-medium hover:bg-muted/50 sm:h-10"
                  >
                    {key === 'BACKSPACE' ? <Delete className="h-4 w-4" /> : key}
                  </button>
                ),
              )}
            </div>

            <div className="flex items-center justify-between rounded-md border bg-muted/30 px-3 py-2 text-xs">
              <span className="text-muted-foreground">
                {isCreditMode ? 'Remaining Credit Balance' : 'Change Due'}
              </span>
              <span
                className={cn(
                  'text-sm font-semibold tabular-nums',
                  isCreditMode ? 'text-amber-600' : 'text-emerald-600',
                )}
              >
                {currency} {(isCreditMode ? debtAmount : changeDue).toLocaleString()}
              </span>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Transaction Reference (Optional)
            </label>
            <Input
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="e.g. MPESA-89342 or Card Auth"
            />
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 border-t pt-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="w-full sm:w-auto"
            onClick={() => setCheckoutOpen(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="button" className="w-full sm:w-auto" onClick={handleConfirmSale} disabled={!canConfirm}>
            {isSubmitting ? 'Processing...' : 'Confirm & Print Receipt'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
