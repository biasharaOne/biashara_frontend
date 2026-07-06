'use client';

import * as React from 'react';
import { usePosStore } from '@/store/usePosStore';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { CheckoutModal } from './CheckoutModal';

export function CartPanel() {
  const t = useTranslations('Pos');
  const { cart, updateQuantity, removeItem, cartTotal, itemCount, clearCart } = usePosStore();
  const [isCheckoutOpen, setIsCheckoutOpen] = React.useState(false);

  // Example tax rate calculation (optional, can be moved to store or settings)
  const taxRate = 0; // 0% for now
  const subtotal = cartTotal();
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  return (
    <>
      <div className="flex h-full flex-col bg-card relative shadow-[-10px_0_30px_-15px_rgba(0,0,0,0.1)] z-10">
        {/* Cart Header */}
        <div className="flex items-center justify-between border-b border-border/50 p-6 shrink-0 bg-muted/10">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold tracking-tight">{t('current_order')}</h2>
            <span className="flex h-6 items-center justify-center rounded-full bg-primary/10 px-2.5 text-xs font-bold text-primary">
              {itemCount()}
            </span>
          </div>
          
          <button 
            onClick={clearCart}
            disabled={cart.length === 0}
            className="text-xs font-bold uppercase tracking-wider text-red-500/70 hover:text-red-500 disabled:opacity-30 transition-colors p-2 -mr-2"
          >
            {t('clear')}
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-muted-foreground/40">
              <ShoppingBag className="h-20 w-20 mb-4 opacity-50" />
              <p className="text-lg font-bold">{t('cart_empty')}</p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {cart.map((item) => (
                <motion.div
                  key={item.variantId}
                  layout
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20, scale: 0.95 }}
                  className="flex flex-col gap-3 rounded-2xl border border-border/50 bg-background p-4 shadow-sm"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-sm leading-tight line-clamp-2 pr-4">{item.name}</h4>
                      <p className="text-xs font-medium text-muted-foreground mt-1">SKU: {item.sku}</p>
                    </div>
                    <div className="font-bold text-primary shrink-0">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-1 rounded-full bg-muted p-1">
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-background text-foreground shadow-sm hover:bg-muted-foreground/10 active:scale-95 transition-all"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-10 text-center text-sm font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-background text-foreground shadow-sm hover:bg-muted-foreground/10 active:scale-95 transition-all"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.variantId)}
                      className="flex h-10 w-10 items-center justify-center rounded-full text-red-500/70 hover:bg-red-500/10 hover:text-red-500 active:scale-95 transition-all"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Totals & Checkout Button */}
        <div className="border-t border-border/50 bg-background p-6 shrink-0 space-y-6">
          <div className="space-y-3 text-sm font-medium">
            <div className="flex justify-between text-muted-foreground">
              <span>{t('subtotal')}</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>{t('tax')}</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="my-2 h-[1px] w-full bg-border/50" />
            <div className="flex justify-between text-xl font-black">
              <span>{t('total')}</span>
              <span className="text-primary">${total.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={() => setIsCheckoutOpen(true)}
            disabled={cart.length === 0}
            className="w-full h-16 rounded-2xl bg-primary text-primary-foreground text-lg font-black uppercase tracking-[0.15em] hover:shadow-2xl hover:shadow-primary/30 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none transition-all duration-300 flex items-center justify-center gap-3"
          >
            <span>{t('pay')}</span>
            <span>${total.toFixed(2)}</span>
          </button>
        </div>
      </div>
      
      <CheckoutModal 
        isOpen={isCheckoutOpen} 
        onClose={() => setIsCheckoutOpen(false)} 
        totalAmount={total}
      />
    </>
  );
}
