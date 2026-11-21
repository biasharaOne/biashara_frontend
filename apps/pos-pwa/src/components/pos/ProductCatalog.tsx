'use client';

import * as React from 'react';
import { usePosStore } from '@/store/usePosStore';
import { Product, ProductVariant } from '@/types/pos';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Barcode, Plus, Search, Sparkles, X } from 'lucide-react';
import { cn } from '@/lib/utils';

// Production fallback catalog for instant in-store usability
export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    name: 'Rwanda Mountain Tea (500g)',
    category_id: 'BEVERAGES',
    category_name: 'Beverages',
    variants: [
      { id: 'var-001', sku: 'RMT-500', name: 'Black Tea', price: 3500, current_stock: 48, barcode: '789101112' },
    ],
  },
  {
    id: 'prod-002',
    name: 'Arabica Bourbon Coffee Beans (1kg)',
    category_id: 'BEVERAGES',
    category_name: 'Beverages',
    variants: [
      { id: 'var-002', sku: 'COF-1KG', name: 'Medium Roast', price: 12500, current_stock: 24, barcode: '789101113' },
    ],
  },
  {
    id: 'prod-003',
    name: 'Inyange Mineral Water (1.5L)',
    category_id: 'BEVERAGES',
    category_name: 'Beverages',
    variants: [
      { id: 'var-003', sku: 'WTR-15L', name: '1.5 Liters', price: 800, current_stock: 120, barcode: '789101114' },
    ],
  },
  {
    id: 'prod-004',
    name: 'Long Grain Basmati Rice (5kg)',
    category_id: 'GROCERIES',
    category_name: 'Groceries',
    variants: [
      { id: 'var-004', sku: 'RIC-5KG', name: '5kg Sack', price: 11000, current_stock: 35, barcode: '789101115' },
    ],
  },
  {
    id: 'prod-005',
    name: 'Pure Sunflower Cooking Oil (3L)',
    category_id: 'GROCERIES',
    category_name: 'Groceries',
    variants: [
      { id: 'var-005', sku: 'OIL-3L', name: '3 Liters Jug', price: 8500, current_stock: 18, barcode: '789101116' },
    ],
  },
  {
    id: 'prod-006',
    name: 'Artisan Baguette & Loaf Bread',
    category_id: 'SNACKS',
    category_name: 'Snacks & Bakery',
    variants: [
      { id: 'var-006', sku: 'BRD-FRESH', name: 'Fresh White', price: 1200, current_stock: 30, barcode: '789101117' },
    ],
  },
  {
    id: 'prod-007',
    name: 'Antibacterial Bar Soap (4-Pack)',
    category_id: 'PERSONAL_CARE',
    category_name: 'Personal Care',
    variants: [
      { id: 'var-007', sku: 'SOP-4PK', name: 'Original Scent', price: 2800, current_stock: 52, barcode: '789101118' },
    ],
  },
  {
    id: 'prod-008',
    name: 'Heavy Duty Washing Detergent (1kg)',
    category_id: 'HOUSEHOLD',
    category_name: 'Household & Cleaning',
    variants: [
      { id: 'var-008', sku: 'DET-1KG', name: 'Powder Sachet', price: 3200, current_stock: 40, barcode: '789101119' },
    ],
  },
  {
    id: 'prod-009',
    name: 'USB-C Braided Fast Charge Cable (1m)',
    category_id: 'ELECTRONICS',
    category_name: 'Accessories',
    variants: [
      { id: 'var-009', sku: 'CAB-USBC', name: 'Black 60W', price: 4500, current_stock: 15, barcode: '789101120' },
    ],
  },
];

export function ProductCatalog() {
  const { selectedCategory, searchQuery, setSearch, addItem } = usePosStore();
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  // Filter products by category and search
  const filteredProducts = React.useMemo(() => {
    return INITIAL_PRODUCTS.filter((prod) => {
      const matchesCategory =
        selectedCategory === 'ALL' || prod.category_id === selectedCategory;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        prod.name.toLowerCase().includes(q) ||
        prod.variants.some(
          (v) =>
            v.sku.toLowerCase().includes(q) ||
            (v.barcode && v.barcode.includes(q))
        );

      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Handle hardware barcode scanner rapid input
  React.useEffect(() => {
    let buffer = '';
    let lastKeyTime = Date.now();

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is manually typing inside an input element other than body
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' && target !== searchInputRef.current) {
        return;
      }

      const currentTime = Date.now();
      if (currentTime - lastKeyTime > 100) {
        buffer = ''; // Reset buffer if typing speed is human rather than scanner
      }
      lastKeyTime = currentTime;

      if (e.key === 'Enter') {
        if (buffer.length >= 4) {
          e.preventDefault();
          // Find matching product variant by barcode
          for (const prod of INITIAL_PRODUCTS) {
            const variant = prod.variants.find((v) => v.barcode === buffer || v.sku === buffer);
            if (variant) {
              addItem(prod, variant);
              buffer = '';
              return;
            }
          }
        }
        buffer = '';
      } else if (e.key.length === 1) {
        buffer += e.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [addItem]);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-background">
      {/* Search Bar & Scanner Shortcut */}
      <div className="p-6 pb-4">
        <div className="relative flex items-center">
          <Search className="absolute left-4 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            ref={searchInputRef}
            type="text"
            placeholder="Scan barcode or search by product name, SKU..."
            value={searchQuery}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-11 pr-24 h-12 bg-card border-border rounded-xl text-sm font-medium shadow-sm focus-visible:ring-primary focus-visible:border-primary"
          />
          <div className="absolute right-3 flex items-center gap-1.5">
            {searchQuery && (
              <button
                onClick={() => setSearch('')}
                className="p-1 rounded-full text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <Badge variant="secondary" className="gap-1 text-[11px] font-mono py-1 px-2 border-border/80">
              <Barcode className="h-3 w-3" />
              <span>SCAN</span>
            </Badge>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="flex-1 overflow-y-auto px-6 pb-8">
        {filteredProducts.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center p-8 border border-dashed border-border rounded-2xl bg-card/50">
            <Search className="h-8 w-8 text-muted-foreground/60 mb-2" />
            <h3 className="text-base font-bold text-foreground">No Products Found</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-xs">
              No inventory item matches "{searchQuery}". Check the barcode or category filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredProducts.map((product) => {
              const mainVariant = product.variants[0];
              const isOutOfStock = mainVariant.current_stock <= 0;
              const isLowStock = mainVariant.current_stock > 0 && mainVariant.current_stock <= 5;

              return (
                <button
                  key={product.id}
                  onClick={() => !isOutOfStock && addItem(product, mainVariant)}
                  disabled={isOutOfStock}
                  className={cn(
                    'group relative text-left p-4 rounded-2xl bg-card border border-border transition-all duration-150 flex flex-col justify-between h-44 shadow-sm hover:shadow-md hover:border-primary/40 active:scale-[0.98]',
                    isOutOfStock && 'opacity-60 cursor-not-allowed hover:border-border hover:shadow-none'
                  )}
                >
                  {/* Category Pill & Stock Badge */}
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground line-clamp-1">
                      {product.category_name || 'Item'}
                    </span>
                    {isOutOfStock ? (
                      <Badge variant="outline" className="text-[10px] py-0 px-1.5 bg-red-50 text-red-700 border-red-200">
                        Out
                      </Badge>
                    ) : isLowStock ? (
                      <Badge variant="outline" className="text-[10px] py-0 px-1.5 bg-amber-50 text-amber-800 border-amber-200">
                        {mainVariant.current_stock} left
                      </Badge>
                    ) : (
                      <span className="text-[11px] font-semibold text-muted-foreground/80">
                        {mainVariant.current_stock} in stock
                      </span>
                    )}
                  </div>

                  {/* Product Title & Variant Name */}
                  <div className="my-auto">
                    <h4 className="text-sm font-bold text-foreground line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                      {product.name}
                    </h4>
                    {mainVariant.name && (
                      <p className="text-xs text-muted-foreground font-medium mt-0.5">
                        {mainVariant.name}
                      </p>
                    )}
                  </div>

                  {/* Price & Add Indicator */}
                  <div className="pt-2 border-t border-border/60 flex items-center justify-between w-full">
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground font-mono leading-none">RWF</span>
                      <span className="text-lg font-extrabold text-primary tracking-tight leading-tight">
                        {mainVariant.price.toLocaleString()}
                      </span>
                    </div>

                    <div className="h-8 w-8 rounded-xl bg-secondary text-secondary-foreground flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors shadow-xs">
                      <Plus className="h-4 w-4" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
