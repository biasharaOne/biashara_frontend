'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Product } from '@/api/inventory/products';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { MoreHorizontal, Edit, Trash2, Package } from 'lucide-react';
import { useDeleteProduct } from '@/hooks/useProducts';

interface ProductListProps {
  products: Product[];
  onEdit: (product: Product) => void;
}

export function ProductList({ products, onEdit }: ProductListProps) {
  const t = useTranslations('Inventory.Products');
  const deleteProduct = useDeleteProduct();

  const handleDelete = (id: number) => {
    if (window.confirm(t('deleteConfirm.description'))) {
      deleteProduct.mutate(id);
    }
  };

  if (!products.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center rounded-lg border border-dashed border-border/60 bg-muted/10">
        <div className="size-10 rounded-md bg-muted/60 flex items-center justify-center mb-3">
          <Package className="size-5 text-muted-foreground" />
        </div>
        <h3 className="text-sm font-medium text-foreground">No products found</h3>
        <p className="text-xs text-muted-foreground mt-1 max-w-sm">
          Get started by adding your first product to your catalog.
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
              <TableHead className="text-xs font-medium">{t('table.name')}</TableHead>
              <TableHead className="hidden sm:table-cell text-xs font-medium">{t('table.category')}</TableHead>
              <TableHead className="hidden md:table-cell text-xs font-medium">{t('table.price')}</TableHead>
              <TableHead className="text-xs font-medium">{t('table.stock')}</TableHead>
              <TableHead className="text-xs font-medium">{t('table.status')}</TableHead>
              <TableHead className="w-[80px] text-right text-xs font-medium"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => {
              // Calculate aggregate data for display
              const variantCount = product.variants?.length || 0;
              const totalStock = product.variants?.reduce((sum, v) => sum + (v.stock_quantity || 0), 0) || 0;
              const displayPrice = variantCount > 0 ? product.variants![0].price : '-';

              return (
                <TableRow key={product.id} className="group hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => onEdit(product)}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        {/* Placeholder for image */}
                        <Package className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <span className="block truncate max-w-[200px] sm:max-w-[300px]">{product.name}</span>
                        {variantCount > 1 && (
                          <span className="text-xs text-muted-foreground">{variantCount} variants</span>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-muted-foreground">
                    {product.category_name || '-'}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {displayPrice}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className={`h-2 w-2 rounded-full ${totalStock > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
                      <span>{totalStock} in stock</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge 
                      status={product.is_active ? 'active' : 'suspended'} 
                      label={product.is_active ? t('status.active') : t('status.inactive')} 
                    />
                  </TableCell>
                  <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-[160px]">
                        <DropdownMenuItem onClick={() => onEdit(product)}>
                          <Edit className="mr-2 h-4 w-4" />
                          {t('actions.edit')}
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-red-600 focus:bg-red-50 focus:text-red-700" 
                          onClick={() => handleDelete(product.id)}
                          disabled={deleteProduct.isPending}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          {t('actions.delete')}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
