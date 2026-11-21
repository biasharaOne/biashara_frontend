'use client';

import * as React from 'react';
import { useCashierAuthStore } from '@/store/useCashierAuthStore';
import { PosHeader } from '@/components/pos/PosHeader';
import { CategoryBar } from '@/components/pos/CategoryBar';
import { ProductCatalog } from '@/components/pos/ProductCatalog';
import { CartPanel } from '@/components/pos/CartPanel';
import { CheckoutModal } from '@/components/pos/CheckoutModal';
import { CashierPinModal } from '@/components/pos/CashierPinModal';
import { ReceiptModal } from '@/components/pos/ReceiptModal';

export default function PosPage() {
  const { initFromStorage } = useCashierAuthStore();

  React.useEffect(() => {
    initFromStorage();
  }, [initFromStorage]);

  return (
    <main className="h-screen w-screen flex flex-col bg-background overflow-hidden text-foreground">
      {/* 1. Top Header with Edge Status Pill & Cashier Controls */}
      <PosHeader />

      {/* 2. Horizontal Minimalist Category Filter Bar */}
      <CategoryBar />

      {/* 3. Main Workspace: Product Catalog (Left) + Cart Summary (Right) */}
      <div className="flex-1 flex overflow-hidden">
        <ProductCatalog />
        <CartPanel />
      </div>

      {/* 4. Overlay Modals */}
      <CheckoutModal />
      <CashierPinModal />
      <ReceiptModal />
    </main>
  );
}
