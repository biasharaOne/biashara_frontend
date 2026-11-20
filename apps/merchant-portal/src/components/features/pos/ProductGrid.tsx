'use client';

import * as React from 'react';
import { Search, PackageOpen } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { useProducts, Product } from '@/hooks/useProducts';
import { usePosStore } from '@/store/usePosStore';

export function ProductGrid() {
  const t = useTranslations('Pos');
  const [search, setSearch] = React.useState('');
  const { data: products = [], isLoading } = useProducts(search);
  const addItem = usePosStore((state) => state.addItem);
  const warehouseId = usePosStore((state) => state.warehouseId);

  const handleProductClick = (product: Product) => {
    if (!product.variants || product.variants.length === 0) return;
    
    // For MVP POS, we select the first variant automatically.
    // In a full version, a modal would open if product.variants.length > 1
    const variant = product.variants[0];
    
    addItem({
      variantId: String(variant.id),
      name: product.name,
      sku: variant.sku,
      price: Number(variant.price),
      maxQuantity: variant.stock_quantity,
      warehouseId: warehouseId || 'default-warehouse-id', // ensure warehouse is handled in full flow
    });
  };

  return (
    <div className="flex h-full flex-col">
      {/* Search Header */}
      <div className="p-6 pb-2">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground/50" />
          <input
            type="text"
            placeholder={t('search_products')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-16 w-full rounded-2xl bg-muted/40 pl-14 pr-6 text-lg font-semibold placeholder:text-muted-foreground/40 focus:bg-background focus:outline-none focus:ring-2 focus:ring-primary shadow-sm transition-all"
          />
        </div>
      </div>

      {/* Grid Area */}
      <div className="flex-1 overflow-y-auto p-6 pt-4">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i} className="aspect-square rounded-2xl bg-muted/30 animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-muted-foreground/50">
            <PackageOpen className="h-20 w-20 mb-4 opacity-50" />
            <p className="text-xl font-bold">{t('no_products')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((product) => (
              <motion.button
                whileTap={{ scale: 0.95 }}
                key={product.id}
                onClick={() => handleProductClick(product)}
                className="group relative flex aspect-square flex-col overflow-hidden rounded-2xl border border-border/40 bg-card p-4 text-left shadow-sm hover:shadow-md hover:border-primary/50 transition-all focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {/* Image Placeholder or Actual Image */}
                <div className="flex-1 flex items-center justify-center">
                  {product.images && product.images.length > 0 ? (
                    <img 
                      src={product.images[0].url} 
                      alt={product.name} 
                      className="h-full w-full object-contain rounded-xl"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted/50 text-2xl font-black text-muted-foreground/30 uppercase group-hover:bg-primary/10 group-hover:text-primary/40 transition-colors">
                      {product.name.substring(0, 2)}
                    </div>
                  )}
                </div>

                <div className="mt-4 shrink-0">
                  <h3 className="line-clamp-2 text-sm font-bold leading-tight">
                    {product.name}
                  </h3>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground">
                      {product.variants[0]?.stock_quantity} in stock
                    </span>
                    <span className="font-bold text-primary">
                      ${Number(product.variants[0]?.price || 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
