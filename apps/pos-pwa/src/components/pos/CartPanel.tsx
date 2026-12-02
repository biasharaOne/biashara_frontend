'use client';

import * as React from 'react';
import { usePosStore } from '@/store/usePosStore';
import { useCashierAuthStore } from '@/store/useCashierAuthStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Minus, Plus, Trash2 } from 'lucide-react';

export function CartPanel() {
  const {
    cart,
    discountPercent,
    setDiscount,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    discountAmount,
    grandTotal,
    totalItems,
    setCheckoutOpen,
  } = usePosStore();

  const { posSettings, tenantContext } = useCashierAuthStore();

  const currency = tenantContext.base_currency || 'USD';
  const rate = tenantContext.exchange_rate || 2500;
  const allowOutOfStock = posSettings.allow_out_of_stock;
  const total = grandTotal();
  const itemCount = totalItems();

  const secondaryTotal =
    currency === 'USD' ? total * rate : rate > 0 ? total / rate : 0;
  const secondaryCurrency = currency === 'USD' ? 'CDF' : 'USD';

  return (
    <aside className="flex w-full max-w-[380px] shrink-0 flex-col border-l bg-card">
      {/* Cart Header */}
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold">Current Sale</h2>
          <p className="text-xs text-muted-foreground">{itemCount} items</p>
        </div>
        {cart.length > 0 ? (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-medium text-muted-foreground hover:text-red-600"
          >
            Clear
          </button>
        ) : null}
      </div>

      {/* Cart Items */}
      <div className="flex-1 divide-y overflow-y-auto px-4">
        {cart.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center text-xs text-muted-foreground">
            Scan a barcode or tap a product to begin.
          </div>
        ) : (
          cart.map((item) => (
            <div key={item.variantId} className="py-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.productName}</p>
                  <p className="text-xs text-muted-foreground">
                    {currency} {item.price.toLocaleString()} × {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-semibold tabular-nums">
                  {currency} {(item.price * item.quantity).toLocaleString()}
                </p>
              </div>

              <div className="mt-2 flex items-center justify-between">
                <div className="inline-flex items-center rounded-md border bg-background">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.variantId, item.quantity - 1, allowOutOfStock)
                    }
                    className="flex h-7 w-7 items-center justify-center text-muted-foreground hover:text-foreground"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-8 text-center text-xs font-medium tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.variantId, item.quantity + 1, allowOutOfStock)
                    }
                    className="flex h-7 w-7 items-center justify-center text-muted-foreground hover:text-foreground"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.variantId)}
                  className="text-muted-foreground hover:text-red-600"
                  aria-label="Remove item"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Totals & Charge Footer */}
      <div className="space-y-3 border-t bg-muted/20 p-4">
        {posSettings.allow_discounts && cart.length > 0 ? (
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">Discount %</span>
            <Input
              type="number"
              min={0}
              max={100}
              value={discountPercent || ''}
              onChange={(e) => {
                const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                setDiscount(val);
              }}
              placeholder="0"
              className="h-7 w-20 text-right text-xs tabular-nums"
            />
          </div>
        ) : null}

        <div className="space-y-1 text-xs">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span className="tabular-nums">
              {currency} {subtotal().toLocaleString()}
            </span>
          </div>
          {discountAmount() > 0 ? (
            <div className="flex justify-between text-emerald-600">
              <span>Discount ({discountPercent}%)</span>
              <span className="tabular-nums">
                -{currency} {discountAmount().toLocaleString()}
              </span>
            </div>
          ) : null}
          <div className="flex items-baseline justify-between border-t pt-2 text-base font-semibold">
            <span>Total</span>
            <span className="tabular-nums">
              {currency} {total.toLocaleString()}
            </span>
          </div>
          {posSettings.show_dual_currency && total > 0 ? (
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>≈ {secondaryCurrency}</span>
              <span className="tabular-nums">
                {secondaryCurrency}{' '}
                {secondaryTotal.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
            </div>
          ) : null}
        </div>

        <Button
          type="button"
          className="h-11 w-full text-sm font-semibold"
          disabled={cart.length === 0}
          onClick={() => setCheckoutOpen(true)}
        >
          Charge {currency} {total.toLocaleString()} (F4)
        </Button>
      </div>
    </aside>
  );
}
