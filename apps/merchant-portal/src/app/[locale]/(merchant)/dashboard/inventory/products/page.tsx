'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProducts } from '@/hooks/useProducts';
import { ProductList } from '@/components/features/inventory/products/ProductList';
import { ProductDialog } from '@/components/features/inventory/products/ProductDialog';
import { Product } from '@/api/inventory/products';

export default function ProductsPage() {
  const t = useTranslations('Inventory.Products');

  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(null);

  const { data: products = [], isLoading } = useProducts();

  const handleAddProduct = () => {
    setSelectedProduct(null);
    setIsDialogOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product);
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">{t('title')}</h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            {t('description')}
          </p>
        </div>
        <Button
          onClick={handleAddProduct}
          size="sm"
          className="h-8 rounded-md px-3 text-xs font-medium shadow-none gap-1.5"
        >
          <Plus className="size-3.5" />
          <span>{t('addProduct')}</span>
        </Button>
      </div>

      {/* Main Products Data Table */}
      <div className="min-h-[400px]">
        {isLoading ? (
          <div className="flex h-[400px] items-center justify-center rounded-lg border border-border/60 bg-card">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : (
          <ProductList products={products} onEdit={handleEditProduct} />
        )}
      </div>

      {/* Centered Minimalist Product Dialog */}
      <ProductDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        product={selectedProduct}
      />
    </div>
  );
}
