'use client';

import * as React from 'react';
import { usePosStore } from '@/store/usePosStore';
import { useCashierAuthStore } from '@/store/useCashierAuthStore';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Printer } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export function ReceiptModal() {
  const { lastCompletedSale, setLastCompletedSale } = usePosStore();
  const { user, tenantContext, posSettings } = useCashierAuthStore();

  const isOpen = lastCompletedSale !== null;

  if (!lastCompletedSale) return null;

  const currency = lastCompletedSale.currency || tenantContext.base_currency || 'USD';
  const rate = tenantContext.exchange_rate || 2500;
  const secondaryCurrency = currency === 'USD' ? 'CDF' : 'USD';
  const secondaryTotal =
    currency === 'USD'
      ? lastCompletedSale.total_amount * rate
      : rate > 0
        ? lastCompletedSale.total_amount / rate
        : 0;

  const paperClass =
    posSettings.paper_size === '58mm' ? 'max-w-[230px]' : 'max-w-[300px]';

  const portalBaseUrl =
    process.env.NEXT_PUBLIC_PORTAL_URL ||
    (typeof window !== 'undefined'
      ? `${window.location.protocol}//${window.location.hostname}:3001`
      : 'http://localhost:3001');

  const qrValue =
    lastCompletedSale.verification_url ||
    `${portalBaseUrl}/en/verify?type=receipt&id=${encodeURIComponent(lastCompletedSale.id)}${
      lastCompletedSale.verification_signature
        ? `&sig=${encodeURIComponent(lastCompletedSale.verification_signature)}`
        : '&offline=1'
    }`;

  const qrSize = posSettings.paper_size === '58mm' ? 76 : 88;

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && setLastCompletedSale(null)}>
      <DialogContent className="max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] overflow-y-auto rounded-lg border bg-card p-4 sm:max-w-md sm:p-6">
        <DialogHeader className="no-print text-center">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <DialogTitle className="text-base font-semibold">Sale Completed</DialogTitle>
          <p className="text-xs text-muted-foreground">
            {lastCompletedSale.offline_queued
              ? 'Saved locally — queued for sync when online.'
              : 'Transaction recorded and inventory updated.'}
          </p>
        </DialogHeader>

        {/* Isolated Thermal Receipt */}
        <div
          id="thermal-receipt"
          className={`mx-auto w-full rounded border bg-white p-4 font-mono text-xs text-black ${paperClass}`}
        >
          <div className="space-y-0.5 border-b border-dashed border-gray-300 pb-2.5 text-center">
            <p className="text-sm font-bold uppercase">
              {tenantContext.business_name || user?.store_name || 'BIASHARA ONE'}
            </p>
            {posSettings.receipt_header ? (
              <p className="text-[11px] text-gray-600">{posSettings.receipt_header}</p>
            ) : null}
            {tenantContext.address ? (
              <p className="text-[11px] text-gray-600">{tenantContext.address}</p>
            ) : null}
            {tenantContext.phone ? (
              <p className="text-[11px] text-gray-600">Tel: {tenantContext.phone}</p>
            ) : null}
            {tenantContext.commerce_reg ? (
              <p className="text-[10px] text-gray-500">RCCM: {tenantContext.commerce_reg}</p>
            ) : null}
            {tenantContext.tax_id ? (
              <p className="text-[10px] text-gray-500">NIF: {tenantContext.tax_id}</p>
            ) : null}
          </div>

          <div className="space-y-0.5 border-b border-dashed border-gray-300 py-2 text-[11px]">
            <div className="flex justify-between">
              <span>Receipt:</span>
              <span className="font-bold">
                RCP-{lastCompletedSale.id.slice(0, 8).toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Date:</span>
              <span>
                {new Date(lastCompletedSale.created_at).toLocaleDateString()}{' '}
                {new Date(lastCompletedSale.created_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Cashier:</span>
              <span>
                {lastCompletedSale.cashier_name ||
                  user?.full_name ||
                  user?.name ||
                  user?.username ||
                  'Cashier'}
              </span>
            </div>
            {lastCompletedSale.customer_name ? (
              <div className="flex justify-between">
                <span>Customer:</span>
                <span>{lastCompletedSale.customer_name}</span>
              </div>
            ) : null}
          </div>

          <div className="space-y-1.5 border-b border-dashed border-gray-300 py-2.5">
            {lastCompletedSale.items.map((item, idx) => (
              <div key={idx} className="flex items-baseline justify-between gap-2 text-[11px]">
                <span className="truncate">
                  {item.quantity}x {item.product_name}
                </span>
                <span className="shrink-0 font-bold tabular-nums">
                  {currency} {item.subtotal.toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1 pt-2.5 text-xs">
            <div className="flex justify-between text-sm font-bold">
              <span>TOTAL</span>
              <span className="tabular-nums">
                {currency} {lastCompletedSale.total_amount.toLocaleString()}
              </span>
            </div>

            {posSettings.show_dual_currency ? (
              <div className="flex justify-between text-[10px] text-gray-600">
                <span>Equiv. {secondaryCurrency}</span>
                <span className="tabular-nums">
                  {secondaryCurrency}{' '}
                  {secondaryTotal.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </span>
              </div>
            ) : null}

            <div className="flex justify-between pt-1 text-[11px]">
              <span>Paid ({lastCompletedSale.payment_method})</span>
              <span className="tabular-nums">
                {currency} {lastCompletedSale.paid_amount.toLocaleString()}
              </span>
            </div>

            {lastCompletedSale.change_due && lastCompletedSale.change_due > 0 ? (
              <div className="flex justify-between text-[11px]">
                <span>Change</span>
                <span className="tabular-nums">
                  {currency} {lastCompletedSale.change_due.toLocaleString()}
                </span>
              </div>
            ) : null}

            {lastCompletedSale.debt_amount > 0 ? (
              <div className="flex justify-between text-[11px] font-bold">
                <span>Balance Due</span>
                <span className="tabular-nums">
                  {currency} {lastCompletedSale.debt_amount.toLocaleString()}
                </span>
              </div>
            ) : null}
          </div>

          <div className="mt-3 border-t border-dashed border-gray-300 pt-2 text-center text-[10px] text-gray-600">
            {posSettings.receipt_footer || 'Merci pour votre visite !'}
          </div>

          <div className="mt-2.5 flex flex-col items-center gap-1 border-t border-dashed border-gray-300 pt-2.5 text-center">
            <div className="rounded bg-white p-1">
              <QRCodeSVG
                value={qrValue}
                size={qrSize}
                level="M"
                bgColor="#ffffff"
                fgColor="#000000"
              />
            </div>
            <p className="text-[9px] uppercase tracking-wider text-gray-500">
              Scan to verify receipt
            </p>
            <p className="text-[9px] text-gray-500">
              {lastCompletedSale.verification_signature
                ? `SIG: ${lastCompletedSale.verification_signature.slice(0, 12).toUpperCase()}`
                : 'OFFLINE QUEUED'}
            </p>
          </div>
        </div>

        <div className="no-print flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => setLastCompletedSale(null)}>
            New Sale
          </Button>
          <Button type="button" className="w-full sm:w-auto" onClick={handlePrint}>
            <Printer className="mr-1.5 h-3.5 w-3.5" />
            Print Receipt
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
