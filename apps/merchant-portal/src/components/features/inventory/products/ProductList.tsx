'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { ColumnDef } from '@tanstack/react-table';
import { Product, EntityId } from '@/api/inventory/products';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Edit, Trash2, Package, Printer, ScanBarcode } from 'lucide-react';
import { useDeleteProduct } from '@/hooks/useProducts';
import { useMemo, useCallback } from 'react';
import { PrintBarcodesDialog } from '@/components/features/inventory/barcodes/PrintBarcodesDialog';

interface ProductListProps {
  products: Product[];
  onEdit: (product: Product) => void;
}

/**
 * Formats a numeric or string monetary amount with its currency code.
 * Returns null if the amount is unset (null, undefined, or empty string).
 */
function formatCurrencyAmount(
  amount: string | number | null | undefined,
  currency: string
): string | null {
  if (amount === null || amount === undefined || amount === '') {
    return null;
  }
  const num = Number(amount);
  const formatted = Number.isNaN(num) ? String(amount) : num.toLocaleString();
  return `${formatted} ${currency}`;
}

export function ProductList({ products, onEdit }: ProductListProps) {
  const t = useTranslations('Inventory.Products');
  const deleteProduct = useDeleteProduct();

  const [isPrintOpen, setIsPrintOpen] = React.useState(false);
  const [productsToPrint, setProductsToPrint] = React.useState<Product[]>([]);

  const handleDelete = useCallback(
    (id: EntityId) => {
      if (window.confirm(t('deleteConfirm.description'))) {
        deleteProduct.mutate(id);
      }
    },
    [deleteProduct, t]
  );

  const columns = useMemo<ColumnDef<Product>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && 'indeterminate')
            }
            onCheckedChange={(value: boolean) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
            className="translate-y-[2px]"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value: boolean) => row.toggleSelected(!!value)}
            aria-label="Select row"
            className="translate-y-[2px]"
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: 'name',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.name')} />
        ),
        cell: ({ row }) => {
          const product = row.original;
          const firstVariant = product.variants?.[0];
          const barcode = firstVariant?.barcode || firstVariant?.sku;
          return (
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-md bg-muted/60 flex items-center justify-center shrink-0">
                <Package className="size-4 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <span className="block truncate max-w-[200px] sm:max-w-[280px] font-medium text-xs text-foreground">
                  {product.name}
                </span>
                {barcode && (
                  <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1">
                    <ScanBarcode className="size-2.5" />
                    <span>{barcode}</span>
                  </span>
                )}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: 'category_name',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.category')} />
        ),
        cell: ({ row }) => (
          <span className="text-muted-foreground text-xs">
            {row.getValue('category_name') || '--'}
          </span>
        ),
      },
      {
        id: 'price',
        accessorFn: (row) => {
          const v = row.variants?.[0];
          if (!v) return '-';
          const currency = v.price_currency || (v.attributes?.currency as string) || 'CDF';
          return formatCurrencyAmount(v.price, currency) ?? '-';
        },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.price')} />
        ),
        cell: ({ row }) => (
          <span className="text-xs font-semibold text-foreground">
            {row.getValue('price')}
          </span>
        ),
      },
      {
        id: 'costPrice',
        accessorFn: (row) => {
          const v = row.variants?.[0];
          if (!v) return null;
          const currency =
            v.cost_price_currency ||
            (v.attributes?.cost_currency as string) ||
            v.price_currency ||
            (v.attributes?.currency as string) ||
            'CDF';
          return formatCurrencyAmount(v.cost_price, currency);
        },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.costPrice')} />
        ),
        cell: ({ row }) => {
          const formattedCost = row.getValue('costPrice') as string | null;
          if (!formattedCost) {
            return <span className="text-xs text-muted-foreground/60">--</span>;
          }
          return (
            <span className="text-xs font-medium text-muted-foreground">
              {formattedCost}
            </span>
          );
        },
      },
      {
        id: 'stock',
        accessorFn: (row) => {
          const totalStock =
            row.variants?.reduce(
              (sum, v) => sum + Number(v.stock_quantity ?? v.total_stock ?? 0),
              0
            ) || 0;
          const unit =
            row.variants?.[0]?.unit_of_measure ||
            (row.variants?.[0]?.attributes?.unit as string) ||
            'Pcs';
          return { totalStock, unit };
        },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.stock')} />
        ),
        cell: ({ row }) => {
          const { totalStock, unit } = row.getValue('stock') as {
            totalStock: number;
            unit: string;
          };
          return (
            <div className="flex items-center gap-1.5 text-xs">
              <div
                className={`size-1.5 rounded-full ${
                  totalStock > 0 ? 'bg-emerald-500' : 'bg-destructive'
                }`}
              />
              <span className="font-medium text-foreground">
                {totalStock} {unit} in stock
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: 'is_active',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.status')} />
        ),
        cell: ({ row }) => {
          const isActive = row.getValue('is_active') as boolean;
          return (
            <div className="flex items-center gap-1.5 text-xs">
              <div
                className={`size-1.5 rounded-full ${
                  isActive ? 'bg-emerald-500' : 'bg-muted-foreground/60'
                }`}
              />
              <span className="text-muted-foreground text-xs font-normal">
                {isActive ? t('status.active') : t('status.inactive')}
              </span>
            </div>
          );
        },
      },
      {
        id: 'actions',
        enableSorting: false,
        enableHiding: false,
        cell: ({ row }) => {
          const product = row.original;
          return (
            <div className="text-right" onClick={(e) => e.stopPropagation()}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[160px]">
                  <DropdownMenuItem onClick={() => onEdit(product)} className="cursor-pointer">
                    <Edit className="mr-2 size-4" />
                    {t('actions.edit')}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setProductsToPrint([product]);
                      setIsPrintOpen(true);
                    }}
                    className="cursor-pointer"
                  >
                    <Printer className="mr-2 size-4" />
                    <span>Print Barcodes</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                    onClick={() => handleDelete(product.id)}
                    disabled={deleteProduct.isPending}
                  >
                    <Trash2 className="mr-2 size-4" />
                    {t('actions.delete')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    [t, handleDelete, onEdit, deleteProduct.isPending]
  );

  return (
    <>
      <DataTable
        columns={columns}
        data={products}
        searchKey="name"
        searchPlaceholder="Filter products..."
        onRowClick={(product: Product) => onEdit(product)}
        emptyMessage="No products found in catalog."
        toolbarActions={(table) => {
          const selectedRows = table.getSelectedRowModel().rows.map((row) => row.original);
          const hasSelection = selectedRows.length > 0;
          return (
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-xs rounded-md gap-1.5"
              onClick={() => {
                setProductsToPrint(hasSelection ? selectedRows : products);
                setIsPrintOpen(true);
              }}
              disabled={products.length === 0}
            >
              <Printer className="size-3.5 text-muted-foreground" />
              <span>
                {hasSelection
                  ? `Print Barcodes (${selectedRows.length})`
                  : 'Print Barcodes'}
              </span>
            </Button>
          );
        }}
      />

      <PrintBarcodesDialog
        open={isPrintOpen}
        onOpenChange={setIsPrintOpen}
        products={productsToPrint}
      />
    </>
  );
}
