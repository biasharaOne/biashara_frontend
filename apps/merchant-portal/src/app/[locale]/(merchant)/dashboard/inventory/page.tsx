'use client';

import * as React from 'react';
import { Link } from '@/i18n/routing';
import { 
  Package, 
  Layers, 
  ArrowRight, 
  Boxes, 
  SlidersHorizontal, 
  ScrollText, 
  Warehouse, 
  Plus, 
  AlertTriangle 
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useProducts } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { useStocks } from '@/hooks/useStocks';
import { StockAdjustmentDialog } from '@/components/features/inventory/adjustments/StockAdjustmentDialog';

export default function InventoryHubPage() {
  const [isAdjustmentDialogOpen, setIsAdjustmentDialogOpen] = React.useState(false);

  const { data: productsData, isLoading: isLoadingProducts } = useProducts();
  const { data: categories = [], isLoading: isLoadingCategories } = useCategories();
  const { data: stocks = [], isLoading: isLoadingStocks } = useStocks();

  const products = productsData || [];
  const totalProducts = products.length;

  // Compute metrics
  const { totalUnits, lowStockCount, outOfStockCount, estimatedValuation } = React.useMemo(() => {
    let units = 0;
    let low = 0;
    let out = 0;
    let valuation = 0;

    products.forEach((p) => {
      p.variants?.forEach((v) => {
        const qty = Number(v.stock_quantity || 0);
        const price = Number(v.price || 0);
        units += qty;
        valuation += qty * price;

        if (qty === 0) {
          out++;
        } else if (qty <= (v.low_stock_threshold || 5)) {
          low++;
        }
      });
    });

    return {
      totalUnits: units,
      lowStockCount: low,
      outOfStockCount: out,
      estimatedValuation: valuation,
    };
  }, [products]);

  const navCards = [
    {
      title: 'Products',
      description: 'Manage product catalog, variants, pricing, and barcodes.',
      href: '/dashboard/inventory/products',
      icon: Package,
    },
    {
      title: 'Categories',
      description: 'Organize catalog into hierarchical product groupings.',
      href: '/dashboard/inventory/categories',
      icon: Layers,
    },
    {
      title: 'Stock Levels',
      description: 'Monitor real-time on-hand stock and safety thresholds.',
      href: '/dashboard/inventory/stock',
      icon: Boxes,
    },
    {
      title: 'Stock Adjustments',
      description: 'Record stock shrinkage, breakages, theft, and count discrepancies.',
      href: '/dashboard/inventory/adjustments',
      icon: SlidersHorizontal,
    },
    {
      title: 'Audit Ledger',
      description: 'Complete immutable transaction trail across all stock movements.',
      href: '/dashboard/inventory/movements',
      icon: ScrollText,
    },
    {
      title: 'Warehouse Hub',
      description: 'Multi-location storage facilities, transfers, and inbound receipts.',
      href: '/dashboard/warehouse',
      icon: Warehouse,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Inventory Operations
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            Overview of store catalog, commercial stock availability, and discrepancy tracking.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAdjustmentDialogOpen(true)}
            className="h-8 px-3 rounded-md text-xs font-medium gap-1.5 border-border/60"
          >
            <SlidersHorizontal className="size-3.5" />
            <span>Record Adjustment</span>
          </Button>

          <Button
            asChild
            size="sm"
            className="h-8 px-3 rounded-md text-xs font-medium gap-1.5"
          >
            <Link href="/dashboard/inventory/products">
              <Plus className="size-3.5" />
              <span>Add Product</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-lg border border-border/60 bg-card">
          <div className="flex items-center justify-between text-muted-foreground mb-1">
            <span className="text-[11px] font-medium">Catalog Products</span>
            <Package className="size-3.5" />
          </div>
          {isLoadingProducts ? (
            <Skeleton className="h-6 w-16" />
          ) : (
            <div className="text-lg font-semibold text-foreground tracking-tight">
              {totalProducts}
            </div>
          )}
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Active items across {categories.length} categories
          </p>
        </div>

        <div className="p-3.5 rounded-lg border border-border/60 bg-card">
          <div className="flex items-center justify-between text-muted-foreground mb-1">
            <span className="text-[11px] font-medium">Total On Hand</span>
            <Boxes className="size-3.5" />
          </div>
          {isLoadingProducts ? (
            <Skeleton className="h-6 w-16" />
          ) : (
            <div className="text-lg font-semibold text-foreground tracking-tight">
              {totalUnits.toLocaleString()} units
            </div>
          )}
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Estimated value: ${estimatedValuation.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>

        <div className="p-3.5 rounded-lg border border-border/60 bg-card">
          <div className="flex items-center justify-between text-muted-foreground mb-1">
            <span className="text-[11px] font-medium">Low Stock Alerts</span>
            <AlertTriangle className="size-3.5 text-amber-500" />
          </div>
          {isLoadingProducts ? (
            <Skeleton className="h-6 w-16" />
          ) : (
            <div className="text-lg font-semibold text-amber-600 tracking-tight">
              {lowStockCount}
            </div>
          )}
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Variants nearing safety threshold
          </p>
        </div>

        <div className="p-3.5 rounded-lg border border-border/60 bg-card">
          <div className="flex items-center justify-between text-muted-foreground mb-1">
            <span className="text-[11px] font-medium">Out of Stock</span>
            <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
          </div>
          {isLoadingProducts ? (
            <Skeleton className="h-6 w-16" />
          ) : (
            <div className="text-lg font-semibold text-destructive tracking-tight">
              {outOfStockCount}
            </div>
          )}
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Items currently unavailable for sale
          </p>
        </div>
      </div>

      {/* Navigation Sections Grid */}
      <div className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Inventory Modules
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {navCards.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="group block p-4 rounded-lg border border-border/60 bg-card hover:border-foreground/30 hover:bg-muted/10 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="h-7 w-7 rounded-md bg-muted/60 border border-border/40 flex items-center justify-center text-foreground shrink-0">
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <ArrowRight className="size-3.5 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
                </div>
                <h3 className="font-medium text-xs text-foreground">{item.title}</h3>
                <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                  {item.description}
                </p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Quick Adjustment Dialog */}
      <StockAdjustmentDialog
        open={isAdjustmentDialogOpen}
        onOpenChange={setIsAdjustmentDialogOpen}
      />
    </div>
  );
}
