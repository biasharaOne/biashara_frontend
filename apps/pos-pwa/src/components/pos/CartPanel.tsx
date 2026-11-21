'use client';

import * as React from 'react';
import { usePosStore } from '@/store/usePosStore';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, User } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CartPanel() {
  const {
    cart,
    selectedCustomer,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    discountAmount,
    taxAmount,
    grandTotal,
    totalItems,
    setCheckoutOpen,
  } = usePosStore();

  const isEmpty = cart.length === 0;

  return (
    <aside className="w-full lg:w-96 xl:w-[420px] bg-card border-l border-border flex flex-col h-full shadow-xs select-none">
      {/* Cart Header */}
      <div className="h-16 px-6 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-primary" />
          <h3 className="font-bold text-base text-foreground">Current Order</h3>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground ml-1">
            {totalItems()} {totalItems() === 1 ? 'item' : 'items'}
          </span>
        </div>

        {!isEmpty && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearCart}
            className="text-muted-foreground hover:text-destructive h-8 px-2 text-xs"
          >
            <Trash2 className="h-3.5 w-3.5 mr-1" />
            Clear
          </Button>
        )}
      </div>

      {/* Customer Quick Selector */}
      <div className="px-6 py-2.5 bg-background/50 border-b border-border flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-muted-foreground">
          <User className="h-3.5 w-3.5" />
          <span>Customer:</span>
          <span className="font-semibold text-foreground">
            {selectedCustomer ? selectedCustomer.name : 'Walk-in Retail Customer'}
          </span>
        </div>
      </div>

      {/* Cart Line Items */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {isEmpty ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
            <div className="h-14 w-14 rounded-2xl bg-secondary flex items-center justify-center text-muted-foreground/60 mb-3">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <p className="text-sm font-bold text-foreground">Cart is Empty</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-[200px]">
              Tap products on the left or scan a barcode to begin ringing up sales.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {cart.map((item) => {
              const lineTotal = item.price * item.quantity;
              return (
                <div
                  key={item.variantId}
                  className="p-3 rounded-2xl bg-background border border-border/70 flex items-center justify-between gap-3 shadow-2xs hover:border-border transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <h5 className="text-xs font-bold text-foreground truncate leading-tight">
                      {item.productName}
                    </h5>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                      <span className="font-mono">{item.sku}</span>
                      <span>•</span>
                      <span>RWF {item.price.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-1.5 bg-secondary/80 rounded-xl p-1">
                    <button
                      onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                      className="h-6 w-6 rounded-lg bg-card text-foreground flex items-center justify-center shadow-2xs hover:bg-muted active:scale-90 transition-transform"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold font-mono">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                      className="h-6 w-6 rounded-lg bg-card text-foreground flex items-center justify-center shadow-2xs hover:bg-muted active:scale-90 transition-transform"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Line Total */}
                  <div className="text-right min-w-[70px]">
                    <span className="text-xs font-bold text-primary font-mono">
                      {lineTotal.toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Financial Summary & Checkout Action */}
      <div className="p-6 bg-card border-t border-border space-y-3">
        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span className="font-mono font-medium">RWF {subtotal().toLocaleString()}</span>
          </div>

          {discountAmount() > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount</span>
              <span className="font-mono font-medium">- RWF {discountAmount().toLocaleString()}</span>
            </div>
          )}

          {taxAmount() > 0 && (
            <div className="flex justify-between text-muted-foreground">
              <span>VAT / Tax</span>
              <span className="font-mono font-medium">RWF {taxAmount().toLocaleString()}</span>
            </div>
          )}

          <Separator className="my-2 bg-border/80" />

          <div className="flex justify-between items-baseline pt-1">
            <span className="text-sm font-bold text-foreground uppercase tracking-wider">Total Due</span>
            <div className="text-right">
              <span className="text-xs font-mono text-muted-foreground mr-1">RWF</span>
              <span className="text-3xl font-black text-primary tracking-tight font-mono">
                {grandTotal().toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Primary Navy Checkout Button */}
        <Button
          disabled={isEmpty}
          onClick={() => setCheckoutOpen(true)}
          className="w-full h-14 rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 text-base font-bold shadow-md hover:shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-2"
        >
          <span>Complete Sale</span>
          <ArrowRight className="h-5 w-5" />
        </Button>
      </div>
    </aside>
  );
}
