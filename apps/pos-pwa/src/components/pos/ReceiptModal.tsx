'use client';

import * as React from 'react';
import { usePosStore } from '@/store/usePosStore';
import { useCashierAuthStore } from '@/store/useCashierAuthStore';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Printer, X } from 'lucide-react';

export function ReceiptModal() {
  const { lastCompletedSale, setLastCompletedSale } = usePosStore();
  const { user } = useCashierAuthStore();

  const isOpen = lastCompletedSale !== null;

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const handleClose = () => {
    setLastCompletedSale(null);
  };

  if (!lastCompletedSale) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-md p-0 overflow-hidden rounded-3xl bg-card border-border shadow-2xl">
        <div className="p-6 text-center border-b border-border bg-emerald-50/50">
          <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto mb-2">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <DialogTitle className="text-xl font-black text-foreground">Sale Completed!</DialogTitle>
          <p className="text-xs text-muted-foreground mt-0.5">
            Transaction recorded to OfflineBox edge ledger
          </p>
        </div>

        {/* Printable Thermal Receipt Mockup */}
        <div className="p-6">
          <div className="p-6 rounded-2xl bg-white text-black font-mono text-xs border border-dashed border-gray-300 shadow-inner">
            <div className="text-center pb-3 border-b border-dashed border-gray-300 space-y-1">
              <h4 className="font-bold text-sm tracking-tight">{user?.store_name || 'BIASHARA ONE RETAIL'}</h4>
              <p className="text-[10px] text-gray-500">Kigali City Market, Ground Floor</p>
              <p className="text-[10px] text-gray-500">Tel: +250 788 000 000</p>
            </div>

            <div className="py-2.5 border-b border-dashed border-gray-300 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span>Receipt:</span>
                <span className="font-bold">RCP-{lastCompletedSale.id.slice(0, 8).toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span>Date:</span>
                <span>{new Date(lastCompletedSale.created_at).toLocaleDateString()} {new Date(lastCompletedSale.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div className="flex justify-between">
                <span>Cashier:</span>
                <span>{user?.username || 'Terminal 01'}</span>
              </div>
            </div>

            <div className="py-3 border-b border-dashed border-gray-300 space-y-1.5">
              {lastCompletedSale.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-baseline text-[11px]">
                  <span className="truncate pr-2">{item.quantity}x Item #{item.variant_id.slice(0, 6)}</span>
                  <span className="font-bold whitespace-nowrap">RWF {item.subtotal.toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 space-y-1.5 text-xs font-bold">
              <div className="flex justify-between text-sm pt-1 border-t border-gray-300">
                <span>TOTAL:</span>
                <span className="text-base font-black">RWF {lastCompletedSale.total_amount.toLocaleString()}</span>
              </div>
              {lastCompletedSale.cash_tendered && lastCompletedSale.cash_tendered > 0 && (
                <>
                  <div className="flex justify-between text-[11px] font-normal text-gray-600">
                    <span>Cash Tendered:</span>
                    <span>RWF {lastCompletedSale.cash_tendered.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-[11px] font-bold text-gray-800">
                    <span>Change Due:</span>
                    <span>RWF {(lastCompletedSale.change_due || 0).toLocaleString()}</span>
                  </div>
                </>
              )}
            </div>

            <div className="text-center pt-4 mt-4 border-t border-dashed border-gray-300 text-[10px] text-gray-400">
              <p>*** THANK YOU FOR SHOPPING ***</p>
              <p>Powered by Biashara One OfflineBox</p>
            </div>
          </div>
        </div>

        {/* Modal Buttons */}
        <div className="p-6 pt-0 flex items-center justify-between gap-3">
          <Button
            variant="outline"
            onClick={handleClose}
            className="flex-1 h-12 rounded-xl font-bold"
          >
            New Sale
          </Button>

          <Button
            onClick={handlePrint}
            className="flex-1 h-12 rounded-xl bg-primary text-primary-foreground font-bold shadow-md hover:bg-primary/90 flex items-center justify-center gap-2"
          >
            <Printer className="h-4 w-4" />
            Print Receipt
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
