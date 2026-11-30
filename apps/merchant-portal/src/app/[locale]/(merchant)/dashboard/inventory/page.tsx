'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useProducts } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Package, AlertCircle, Layers, TrendingDown, ArrowRight, Tags } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function InventoryHubPage() {
  const t = useTranslations('Inventory');
  const { data: productsData, isLoading: isLoadingProducts } = useProducts();
  const { data: categories, isLoading: isLoadingCategories } = useCategories();

  // Calculate metrics
  const products = productsData || [];
  const totalProducts = products.length;
  
  let lowStockCount = 0;
  let outOfStockCount = 0;
  
  products.forEach(p => {
    const isLow = p.variants?.some(v => v.stock_quantity > 0 && v.stock_quantity <= (v.low_stock_threshold || 5));
    const isOut = p.variants?.some(v => v.stock_quantity === 0);
    
    if (isLow) lowStockCount++;
    if (isOut) outOfStockCount++;
  });

  const totalCategories = categories?.length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Inventory</h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            Overview of your store's products, stock levels, and categories.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Products */}
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoadingProducts ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{totalProducts}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Active items in your catalog
            </p>
          </CardContent>
        </Card>

        {/* Low Stock Alerts */}
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-amber-600 dark:text-amber-400">Low Stock</CardTitle>
            <TrendingDown className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </CardHeader>
          <CardContent>
            {isLoadingProducts ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{lowStockCount}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Products nearing depletion
            </p>
          </CardContent>
        </Card>

        {/* Out of Stock */}
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-600 dark:text-red-400">Out of Stock</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
          </CardHeader>
          <CardContent>
            {isLoadingProducts ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-red-600 dark:text-red-400">{outOfStockCount}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Items unavailable for sale
            </p>
          </CardContent>
        </Card>

        {/* Categories */}
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categories</CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoadingCategories ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{totalCategories}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Product groupings
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 shadow-sm">
          <CardHeader>
            <CardTitle>Inventory Management</CardTitle>
            <CardDescription>
              Navigate to specific areas of your inventory.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Link href="/dashboard/inventory/products" className="block group">
              <div className="p-3.5 border border-border/60 rounded-md hover:border-foreground/30 hover:bg-accent/40 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 bg-muted rounded text-foreground">
                      <Package className="size-4" />
                    </div>
                    <div className="text-xs font-medium text-foreground">Products</div>
                  </div>
                  <ArrowRight className="size-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">Manage your catalog, variants, and pricing.</p>
              </div>
            </Link>
            
            <Link href="/dashboard/inventory/categories" className="block group">
              <div className="p-3.5 border border-border/60 rounded-md hover:border-foreground/30 hover:bg-accent/40 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 bg-muted rounded text-foreground">
                      <Tags className="size-4" />
                    </div>
                    <div className="text-xs font-medium text-foreground">Categories</div>
                  </div>
                  <ArrowRight className="size-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">Organize your products into collections.</p>
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
