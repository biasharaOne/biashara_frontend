'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Plus, PackageSearch, Filter } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { useProducts } from '@/hooks/useProducts';
import { ProductList } from '@/components/features/inventory/products/ProductList';
import { UnifiedProductForm } from '@/components/features/inventory/products/UnifiedProductForm';
import { Product } from '@/api/inventory/products';
import { Input } from '@/components/ui/input';

export default function ProductsPage() {
  const t = useTranslations('Inventory.Products');
  
  const [searchQuery, setSearchQuery] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(null);

  // Debounce search input
  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: products = [], isLoading } = useProducts(debouncedSearch);

  const handleAddProduct = () => {
    setSelectedProduct(null);
    setIsSheetOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product);
    setIsSheetOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">{t('title')}</h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            {t('description')}
          </p>
        </div>
        <Button onClick={handleAddProduct} size="sm" className="h-8 rounded-md px-3 text-xs font-medium shadow-none">
          <Plus className="mr-1.5 size-3.5" />
          {t('addProduct')}
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-card p-1.5 rounded-lg border border-border/60 shadow-none">
        <div className="relative w-full sm:max-w-md">
          <PackageSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            type="text"
            placeholder={t('searchPlaceholder')}
            className="pl-8 h-8 text-xs border-0 shadow-none bg-transparent focus-visible:ring-0"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button variant="outline" size="sm" className="w-full sm:w-auto h-7.5 rounded-md text-xs border-border/60">
            <Filter className="mr-1.5 size-3" />
            Filters
          </Button>
        </div>
      </div>

      <div className="min-h-[400px]">
        {isLoading ? (
          <div className="flex h-[400px] items-center justify-center rounded-lg border border-border/60 bg-card">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/30 border-t-primary" />
          </div>
        ) : (
          <ProductList 
            products={products} 
            onEdit={handleEditProduct} 
          />
        )}
      </div>

      <UnifiedProductForm
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        product={selectedProduct}
      />
    </div>
  );
}
