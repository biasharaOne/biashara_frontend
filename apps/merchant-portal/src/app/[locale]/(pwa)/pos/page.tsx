'use client';

import * as React from 'react';
import { ProductGrid } from '@/components/features/pos/ProductGrid';
import { CartPanel } from '@/components/features/pos/CartPanel';

export default function PosPage() {
  return (
    <div className="flex h-full w-full bg-muted/10">
      {/* Left Pane: Product Grid (70% on lg, 60% on md, 100% on small if stacked) */}
      <div className="flex-1 overflow-hidden border-r bg-background">
        <ProductGrid />
      </div>

      {/* Right Pane: Cart & Checkout (30% on lg, fixed 400px on xl) */}
      <div className="hidden w-[350px] shrink-0 flex-col bg-card lg:flex xl:w-[450px]">
        <CartPanel />
      </div>
      
      {/* 
        Note: For mobile screens (< lg), the cart should be a slide-up drawer or bottom sheet.
        To keep it minimalist for this iteration, we focus on tablet landscape (lg and xl).
      */}
    </div>
  );
}
