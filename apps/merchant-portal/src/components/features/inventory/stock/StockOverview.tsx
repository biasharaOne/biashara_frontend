'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Stock } from '@/api/inventory/stocks';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Package, TrendingUp, TrendingDown } from 'lucide-react';
import { QuickAdjustPopover } from './QuickAdjustPopover';

interface StockOverviewProps {
  stocks: Stock[];
}

export function StockOverview({ stocks }: StockOverviewProps) {
  const t = useTranslations('Inventory.Stock');

  if (!stocks.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center rounded-lg border border-dashed border-border/60 bg-muted/10">
        <div className="size-10 rounded-md bg-muted/60 flex items-center justify-center mb-3">
          <Package className="size-5 text-muted-foreground" />
        </div>
        <h3 className="text-sm font-medium text-foreground">No stock data available</h3>
        <p className="text-xs text-muted-foreground mt-1 max-w-sm">
          Once you receive products or adjust inventory, your stock levels will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border/60 bg-card shadow-none overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-muted/20">
            <TableRow className="border-b border-border/40 hover:bg-transparent">
              <TableHead className="text-xs font-medium">Product / Variant</TableHead>
              <TableHead className="text-xs font-medium">Location</TableHead>
              <TableHead className="text-xs font-medium text-right">In Stock</TableHead>
              <TableHead className="text-xs font-medium text-right">Last Counted</TableHead>
              <TableHead className="w-[120px] text-right text-xs font-medium">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stocks.map((stock) => {
              const qty = Number(stock.quantity);
              // Inferring name since Stock API only returns variant details.
              // A real app might expand variant details to include the product name.
              const variantName = stock.variant_details?.sku || stock.variant;
              const threshold = stock.variant_details?.low_stock_threshold || 0;
              
              const isLowStock = qty <= threshold;

              return (
                <TableRow key={stock.id} className="group hover:bg-muted/30 transition-colors">
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <Package className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <span className="block truncate max-w-[200px] sm:max-w-[300px]">
                          {variantName}
                        </span>
                        {isLowStock && (
                          <span className="text-xs text-red-500 font-medium flex items-center mt-0.5">
                            <TrendingDown className="h-3 w-3 mr-1" />
                            Low Stock
                          </span>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {stock.warehouse_name || 'Main Warehouse'}
                  </TableCell>
                  <TableCell className="text-right">
                    <span className={`font-semibold ${isLowStock ? 'text-red-500' : ''}`}>
                      {qty}
                    </span>
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground text-sm">
                    {stock.last_counted_at ? new Date(stock.last_counted_at).toLocaleDateString() : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    <QuickAdjustPopover 
                      variantId={stock.variant_details?.id?.toString() || stock.variant} 
                      warehouseId={stock.warehouse}
                      currentQuantity={qty}
                    />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
