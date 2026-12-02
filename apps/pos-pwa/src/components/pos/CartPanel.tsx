'use client';

import * as React from 'react';
import { usePosStore } from '@/store/usePosStore';
import { useCashierAuthStore } from '@/store/useCashierAuthStore';
import { edgeFetch } from '@/lib/api';
import { Customer } from '@/types/pos';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Minus, Plus, Trash2, User, UserPlus, X } from 'lucide-react';

export function CartPanel() {
  const {
    cart,
    selectedCustomer,
    setCustomer,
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

  const [customerOpen, setCustomerOpen] = React.useState(false);
  const [customerQuery, setCustomerQuery] = React.useState('');
  const [customerResults, setCustomerResults] = React.useState<Customer[]>([]);
  const [isSearching, setIsSearching] = React.useState(false);
  const [creatingMode, setCreatingMode] = React.useState(false);
  const [newName, setNewName] = React.useState('');
  const [newPhone, setNewPhone] = React.useState('');
  const [customerErr, setCustomerErr] = React.useState<string | null>(null);

  const currency = tenantContext.base_currency || 'USD';
  const rate = tenantContext.exchange_rate || 2500;
  const allowOutOfStock = posSettings.allow_out_of_stock;
  const total = grandTotal();
  const itemCount = totalItems();

  const secondaryTotal =
    currency === 'USD' ? total * rate : rate > 0 ? total / rate : 0;
  const secondaryCurrency = currency === 'USD' ? 'CDF' : 'USD';

  React.useEffect(() => {
    if (!customerOpen || creatingMode) return;
    const timer = setTimeout(async () => {
      setIsSearching(true);
      const q = customerQuery.trim();
      const res = await edgeFetch<any>(
        `customers/profiles/${q ? `?search=${encodeURIComponent(q)}` : '?page_size=8'}`,
      );
      setIsSearching(false);
      if (res.data && !res.error) {
        const list = Array.isArray(res.data) ? res.data : res.data.results || [];
        setCustomerResults(
          list.map((c: any) => ({
            id: c.id,
            name: c.name,
            phone_number: c.phone || c.phone_number || '',
            current_debt: Number(c.total_debt || c.current_debt || 0),
            credit_limit: Number(c.credit_limit || 0),
          })),
        );
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [customerOpen, customerQuery, creatingMode]);

  const handleQuickCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    setCustomerErr(null);
    const res = await edgeFetch<any>('customers/profiles/', {
      method: 'POST',
      body: JSON.stringify({
        name: newName.trim(),
        phone: newPhone.trim(),
      }),
    });
    if (res.error || !res.data) {
      setCustomerErr(res.error || 'Could not create customer.');
      return;
    }
    setCustomer({
      id: res.data.id,
      name: res.data.name,
      phone_number: res.data.phone || newPhone.trim(),
      current_debt: Number(res.data.total_debt || 0),
      credit_limit: Number(res.data.credit_limit || 0),
    });
    setNewName('');
    setNewPhone('');
    setCreatingMode(false);
    setCustomerOpen(false);
  };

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

      {/* Minimalist Customer Selector */}
      <div className="border-b px-4 py-2">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setCustomerOpen((prev) => !prev);
              setCreatingMode(false);
              setCustomerErr(null);
            }}
            className="flex min-w-0 flex-1 items-center gap-2 text-left text-xs hover:text-primary"
          >
            <User className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate font-medium">
              {selectedCustomer ? selectedCustomer.name : 'Walk-in Customer'}
            </span>
            {selectedCustomer && selectedCustomer.current_debt > 0 ? (
              <span className="shrink-0 text-[11px] text-amber-600">
                (Debt: {currency} {selectedCustomer.current_debt.toLocaleString()})
              </span>
            ) : null}
          </button>

          {selectedCustomer ? (
            <button
              type="button"
              onClick={() => setCustomer(null)}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Clear customer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setCustomerOpen(true);
                setCreatingMode(true);
              }}
              className="text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              + Add
            </button>
          )}
        </div>

        {customerOpen ? (
          <div className="mt-2 rounded-md border bg-background p-2.5 space-y-2">
            {creatingMode ? (
              <form onSubmit={handleQuickCreateCustomer} className="space-y-2">
                {customerErr ? (
                  <p className="text-[11px] text-red-600">{customerErr}</p>
                ) : null}
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Customer full name"
                  className="h-8 text-xs"
                  required
                />
                <Input
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="Phone (+243...)"
                  className="h-8 text-xs"
                  required
                />
                <div className="flex justify-end gap-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => setCreatingMode(false)}
                  >
                    Back
                  </Button>
                  <Button type="submit" size="sm" className="h-7 text-xs">
                    Save
                  </Button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex items-center gap-1.5">
                  <Input
                    value={customerQuery}
                    onChange={(e) => setCustomerQuery(e.target.value)}
                    placeholder="Search name or phone..."
                    className="h-8 text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 shrink-0"
                    onClick={() => setCreatingMode(true)}
                    title="New Customer"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <div className="max-h-36 divide-y overflow-y-auto text-xs">
                  {isSearching ? (
                    <p className="py-2 text-center text-muted-foreground">Searching...</p>
                  ) : customerResults.length === 0 ? (
                    <p className="py-2 text-center text-muted-foreground">No customers found.</p>
                  ) : (
                    customerResults.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setCustomer(c);
                          setCustomerOpen(false);
                        }}
                        className="flex w-full items-center justify-between py-1.5 text-left hover:text-primary"
                      >
                        <span className="truncate font-medium">{c.name}</span>
                        <span className="ml-2 shrink-0 text-muted-foreground">
                          {c.phone_number}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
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
