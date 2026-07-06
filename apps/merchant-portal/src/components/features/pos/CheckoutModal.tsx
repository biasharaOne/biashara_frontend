'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, Banknote, Smartphone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { usePosStore } from '@/store/usePosStore';
import api from '@/api/axios';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalAmount: number;
}

export function CheckoutModal({ isOpen, onClose, totalAmount }: CheckoutModalProps) {
  const t = useTranslations('Pos.checkout');
  const { cart, customerId, clearCart } = usePosStore();
  const [paymentMethod, setPaymentMethod] = React.useState<'CASH' | 'MOBILE_MONEY' | 'CARD'>('CASH');
  const [amountReceived, setAmountReceived] = React.useState<string>(totalAmount.toString());
  const [isProcessing, setIsProcessing] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setAmountReceived(totalAmount.toString());
      setPaymentMethod('CASH');
    }
  }, [isOpen, totalAmount]);

  const changeDue = Math.max(0, Number(amountReceived || 0) - totalAmount);

  const handleQuickAmount = (amount: number) => {
    setAmountReceived(amount.toString());
  };

  const handleCheckout = async () => {
    setIsProcessing(true);
    try {
      const payload = {
        customer_id: customerId,
        payment_method: paymentMethod,
        paid_amount: Number(amountReceived),
        currency: 'USD',
        items: cart.map(item => ({
          variant_id: item.variantId,
          warehouse_id: item.warehouseId,
          quantity: item.quantity,
          unit_price: item.price
        }))
      };

      await api.post('/sales/', payload);
      
      // Success!
      clearCart();
      onClose();
      // Optionally trigger a success toast or print receipt here
    } catch (error) {
      console.error('Checkout failed', error);
      // Handle error visually
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl overflow-hidden rounded-[2rem] bg-card p-8 shadow-2xl ring-1 ring-border border border-border/50"
        >
          <button
            onClick={onClose}
            className="absolute right-6 top-6 rounded-full bg-muted/50 p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="h-6 w-6" />
          </button>

          <div className="mb-8 text-center">
            <h2 className="text-3xl font-black tracking-tight">{t('title')}</h2>
            <p className="text-sm font-semibold text-muted-foreground mt-2 uppercase tracking-widest">
              {t('total_due')}
            </p>
            <div className="mt-2 text-6xl font-black text-primary">
              ${totalAmount.toFixed(2)}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <button
              onClick={() => setPaymentMethod('CASH')}
              className={`flex flex-col items-center justify-center gap-3 rounded-2xl border-2 p-4 transition-all ${
                paymentMethod === 'CASH'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-border/50 bg-background hover:bg-muted/50'
              }`}
            >
              <Banknote className="h-8 w-8" />
              <span className="font-bold uppercase tracking-wider text-xs">Cash</span>
            </button>
            <button
              onClick={() => setPaymentMethod('MOBILE_MONEY')}
              className={`flex flex-col items-center justify-center gap-3 rounded-2xl border-2 p-4 transition-all ${
                paymentMethod === 'MOBILE_MONEY'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-border/50 bg-background hover:bg-muted/50'
              }`}
            >
              <Smartphone className="h-8 w-8" />
              <span className="font-bold uppercase tracking-wider text-xs">Mobile</span>
            </button>
            <button
              onClick={() => setPaymentMethod('CARD')}
              className={`flex flex-col items-center justify-center gap-3 rounded-2xl border-2 p-4 transition-all ${
                paymentMethod === 'CARD'
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-border/50 bg-background hover:bg-muted/50'
              }`}
            >
              <CreditCard className="h-8 w-8" />
              <span className="font-bold uppercase tracking-wider text-xs">Card</span>
            </button>
          </div>

          {paymentMethod === 'CASH' && (
            <div className="mb-8 rounded-2xl bg-muted/20 p-6 border border-border/50">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Received</span>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-foreground">$</span>
                  <input
                    type="number"
                    value={amountReceived}
                    onChange={(e) => setAmountReceived(e.target.value)}
                    className="h-12 w-32 rounded-xl bg-background pl-8 text-right font-bold focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                  />
                </div>
              </div>
              
              <div className="flex gap-2 mb-6">
                {[10, 20, 50, 100].map(amount => (
                  <button
                    key={amount}
                    onClick={() => handleQuickAmount(amount)}
                    className="flex-1 rounded-xl bg-background py-2 text-sm font-bold shadow-sm hover:bg-muted transition-colors border border-border/50"
                  >
                    ${amount}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-border/50 pt-4">
                <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Change</span>
                <span className="text-2xl font-black text-emerald-500">${changeDue.toFixed(2)}</span>
              </div>
            </div>
          )}

          <button
            onClick={handleCheckout}
            disabled={isProcessing || (paymentMethod === 'CASH' && Number(amountReceived) < totalAmount)}
            className="w-full h-16 rounded-2xl bg-primary text-primary-foreground text-xl font-black uppercase tracking-[0.2em] hover:shadow-2xl hover:shadow-primary/30 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none transition-all duration-300 flex items-center justify-center gap-3"
          >
            {isProcessing ? (
               <div className="h-6 w-6 border-4 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
            ) : (
              t('confirm')
            )}
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
