'use client';

import * as React from 'react';
import { useCashierAuthStore } from '@/store/useCashierAuthStore';
import { usePosStore } from '@/store/usePosStore';
import { PosHeader } from '@/components/pos/PosHeader';
import { CategoryBar } from '@/components/pos/CategoryBar';
import { ProductCatalog } from '@/components/pos/ProductCatalog';
import { CartPanel } from '@/components/pos/CartPanel';
import { CheckoutModal } from '@/components/pos/CheckoutModal';
import { CashierPinModal } from '@/components/pos/CashierPinModal';
import { ReceiptModal } from '@/components/pos/ReceiptModal';

export default function PosPage() {
  const { initFromStorage, bootstrapTenantData, isAuthenticated, isLocked, lockTerminal } =
    useCashierAuthStore();
  const {
    initCatalogFromCache,
    loadCatalog,
    cart,
    isCheckoutOpen,
    setCheckoutOpen,
    lastCompletedSale,
  } = usePosStore();

  React.useEffect(() => {
    initFromStorage();
    initCatalogFromCache();
  }, [initFromStorage, initCatalogFromCache]);

  React.useEffect(() => {
    if (isAuthenticated && !isLocked) {
      bootstrapTenantData();
      loadCatalog();

      const refreshSettings = () => {
        if (document.visibilityState === 'visible') {
          bootstrapTenantData();
        }
      };

      window.addEventListener('focus', refreshSettings);
      document.addEventListener('visibilitychange', refreshSettings);
      const timer = window.setInterval(() => {
        bootstrapTenantData();
      }, 15000);

      return () => {
        window.removeEventListener('focus', refreshSettings);
        document.removeEventListener('visibilitychange', refreshSettings);
        window.clearInterval(timer);
      };
    }
  }, [isAuthenticated, isLocked, bootstrapTenantData, loadCatalog]);

  // Global keyboard shortcuts: F4 (Checkout), Escape (Lock Terminal)
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isAuthenticated || isLocked) return;

      if (e.key === 'F4' && cart.length > 0 && !isCheckoutOpen && !lastCompletedSale) {
        e.preventDefault();
        setCheckoutOpen(true);
      } else if (e.key === 'Escape' && !isCheckoutOpen && !lastCompletedSale) {
        e.preventDefault();
        lockTerminal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isAuthenticated,
    isLocked,
    cart.length,
    isCheckoutOpen,
    lastCompletedSale,
    setCheckoutOpen,
    lockTerminal,
  ]);

  return (
    <main className="flex h-screen w-screen flex-col overflow-hidden bg-background text-foreground">
      <PosHeader />
      <CategoryBar />
      <div className="flex flex-1 overflow-hidden">
        <ProductCatalog />
        <CartPanel />
      </div>

      <CheckoutModal />
      <CashierPinModal />
      <ReceiptModal />
    </main>
  );
}
