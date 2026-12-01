'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { ColumnDef } from '@tanstack/react-table';
import { Category, CategoryId } from '@/api/inventory/categories';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MoreHorizontal, Edit, Trash2, FolderTree, Download } from 'lucide-react';
import { toast } from 'sonner';
import { useDeleteCategory } from '@/hooks/useCategories';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { useAuthStore } from '@/store/useAuthStore';
import { useMemo, useCallback } from 'react';
import {
  exportBrandedExcelReport,
  ExcelColumnSpec,
  ExcelMetadataRow,
  ExcelRowCell,
} from '@/lib/excel';

interface CategoryTableProps {
  categories: Category[];
  onEdit: (category: Category) => void;
}

type StatusFilter = 'all' | 'active' | 'inactive';

export function CategoryTable({ categories, onEdit }: CategoryTableProps) {
  const t = useTranslations('Inventory.Categories');
  const deleteCategory = useDeleteCategory();
  const { tenantDetails, businessProfile } = useTenantSettings();
  const user = useAuthStore((state) => state.user);
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('all');

  const handleDelete = useCallback((id: CategoryId) => {
    if (window.confirm(t('deleteConfirm.description'))) {
      deleteCategory.mutate(id);
    }
  }, [deleteCategory, t]);

  const getParentName = useCallback((parentId: CategoryId | null) => {
    if (!parentId) return '--';
    const parent = categories.find((c) => c.id === parentId);
    return parent ? parent.name : '--';
  }, [categories]);

  const filteredCategories = useMemo(() => {
    if (statusFilter === 'all') return categories;
    return categories.filter((c) =>
      statusFilter === 'active' ? c.is_active : !c.is_active
    );
  }, [categories, statusFilter]);

  const handleExport = useCallback(
    (targetCategories: Category[], isSelection: boolean) => {
      if (targetCategories.length === 0) return;

      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const dateStamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      const timeStamp = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      const formattedDateTime = `${dateStamp} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      const reportId = `EXP-CAT-${dateStamp.replace(/-/g, '')}-${timeStamp}`;

      const profile = businessProfile || tenantDetails?.business_profile;
      const businessName = tenantDetails?.name || user?.tenant?.name || 'Biashara One Merchant';
      const exportedBy = user
        ? `${user.name || user.email}${user.role ? ` (${user.role})` : ''}`
        : 'Merchant Portal';

      const metadataRows: ExcelMetadataRow[] = [
        { label: t('export.meta.businessName'), value: businessName },
      ];
      if (profile?.tax_id) {
        metadataRows.push({ label: t('export.meta.taxId'), value: profile.tax_id });
      }
      if (profile?.commerce_reg) {
        metadataRows.push({ label: t('export.meta.commerceReg'), value: profile.commerce_reg });
      }
      if (profile?.address) {
        metadataRows.push({ label: t('export.meta.address'), value: profile.address });
      }
      if (profile?.phone) {
        metadataRows.push({ label: t('export.meta.phone'), value: profile.phone });
      }
      if (profile?.email) {
        metadataRows.push({ label: t('export.meta.email'), value: profile.email });
      }

      metadataRows.push(
        { label: t('export.meta.reportId'), value: reportId },
        {
          label: t('export.meta.scope'),
          value: isSelection
            ? t('export.meta.scopeSelected', { count: targetCategories.length })
            : t('export.meta.scopeAll', { count: targetCategories.length }),
        },
        { label: t('export.meta.exportedBy'), value: exportedBy },
        { label: t('export.meta.generatedOn'), value: formattedDateTime }
      );

      const columns: ExcelColumnSpec[] = [
        { header: t('export.columns.rowNumber'), minWidth: 6, maxWidth: 8, align: 'center' },
        { header: t('export.columns.id'), minWidth: 20, maxWidth: 42 },
        { header: t('export.columns.name'), minWidth: 22, maxWidth: 36 },
        { header: t('export.columns.parent'), minWidth: 18, maxWidth: 32 },
        { header: t('export.columns.description'), minWidth: 24, maxWidth: 44 },
        { header: t('export.columns.status'), minWidth: 14, maxWidth: 18, align: 'center' },
        { header: t('export.columns.createdAt'), minWidth: 16, maxWidth: 20, align: 'center' },
      ];

      const rows: ExcelRowCell[][] = targetCategories.map((cat, index) => {
        const parentName = cat.parent
          ? categories.find((c) => c.id === cat.parent)?.name || ''
          : '';
        const statusLabel = cat.is_active ? t('status.active') : t('status.inactive');
        const createdAt = cat.created_at
          ? new Date(cat.created_at).toISOString().split('T')[0]
          : '';
        return [
          { value: index + 1, align: 'center' },
          cat.id,
          cat.name,
          parentName,
          cat.description || '',
          {
            value: statusLabel,
            tone: cat.is_active ? 'positive' : 'muted',
            align: 'center',
          },
          { value: createdAt, align: 'center' },
        ];
      });

      const activeCount = targetCategories.filter((c) => c.is_active).length;
      const inactiveCount = targetCategories.length - activeCount;
      const topLevelCount = targetCategories.filter((c) => !c.parent).length;
      const subCategoryCount = targetCategories.length - topLevelCount;

      const summaryRows: ExcelMetadataRow[] = [
        { label: t('export.summary.totalExported'), value: targetCategories.length },
        { label: t('export.summary.activeCount'), value: activeCount },
        { label: t('export.summary.inactiveCount'), value: inactiveCount },
        { label: t('export.summary.topLevelCount'), value: topLevelCount },
        { label: t('export.summary.subCategoryCount'), value: subCategoryCount },
      ];

      const footerLines: string[] = [];
      const customFooter = tenantDetails?.settings?.pos_receipt_footer;
      if (customFooter) {
        footerLines.push(customFooter);
      }
      footerLines.push(t('export.footer', { business: businessName }));

      exportBrandedExcelReport({
        filename: `categories-report-${dateStamp}.xlsx`,
        sheetName: t('title'),
        title: t('export.reportTitle'),
        metadataRows,
        columns,
        rows,
        summaryTitle: t('export.summaryTitle'),
        summaryRows,
        footerLines,
      });
      toast.success(t('export.success', { count: targetCategories.length }));
    },
    [businessProfile, categories, t, tenantDetails, user]
  );

  const columns = useMemo<ColumnDef<Category>[]>(() => [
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
        const category = row.original;
        return (
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-md bg-muted/60 flex items-center justify-center shrink-0">
              <FolderTree className="size-4 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <span className="block truncate max-w-[200px] sm:max-w-[280px] font-medium text-xs text-foreground">
                {category.name}
              </span>
              {category.description && (
                <span className="block truncate max-w-[200px] sm:max-w-[280px] text-[11px] text-muted-foreground">
                  {category.description}
                </span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      id: 'parent',
      accessorFn: (row) => getParentName(row.parent),
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('table.parent')} />
      ),
      cell: ({ row }) => (
        <span className="text-muted-foreground text-xs whitespace-nowrap">
          {row.getValue('parent')}
        </span>
      ),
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
        const category = row.original;
        return (
          <div className="text-right" onClick={(e) => e.stopPropagation()}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[150px]">
                <DropdownMenuItem onClick={() => onEdit(category)} className="cursor-pointer">
                  <Edit className="mr-2 size-4" />
                  {t('actions.edit')}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                  onClick={() => handleDelete(category.id)}
                  disabled={deleteCategory.isPending}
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
  ], [t, getParentName, handleDelete, onEdit, deleteCategory.isPending]);

  return (
    <DataTable
      columns={columns}
      data={filteredCategories}
      searchKey="name"
      searchPlaceholder={t('searchPlaceholder')}
      onRowClick={(cat: Category) => onEdit(cat)}
      emptyMessage={t('empty')}
      toolbarActions={(table) => {
        const selectedRows = table.getSelectedRowModel().rows.map((row) => row.original);
        const allFilteredRows = table.getFilteredRowModel().rows.map((row) => row.original);
        const hasSelection = selectedRows.length > 0;
        const rowsToExport = hasSelection ? selectedRows : allFilteredRows;

        return (
          <div className="flex items-center gap-2">
            <Select
              value={statusFilter}
              onValueChange={(val) => setStatusFilter(val as StatusFilter)}
            >
              <SelectTrigger className="h-8 w-[120px] text-xs rounded-md border-border/60 bg-transparent">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end" className="rounded-md">
                <SelectItem value="all" className="text-xs">
                  {t('filters.all')}
                </SelectItem>
                <SelectItem value="active" className="text-xs">
                  {t('filters.active')}
                </SelectItem>
                <SelectItem value="inactive" className="text-xs">
                  {t('filters.inactive')}
                </SelectItem>
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs rounded-md border-border/60 gap-1.5"
              onClick={() => handleExport(rowsToExport, hasSelection)}
              disabled={rowsToExport.length === 0}
            >
              <Download className="size-3.5 text-muted-foreground" />
              <span>
                {hasSelection
                  ? t('export.buttonSelected', { count: selectedRows.length })
                  : t('export.button')}
              </span>
            </Button>
          </div>
        );
      }}
    />
  );
}
