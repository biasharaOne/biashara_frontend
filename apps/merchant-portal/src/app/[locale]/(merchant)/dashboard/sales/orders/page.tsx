'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { ColumnDef } from '@tanstack/react-table';
import { Eye, MoreHorizontal, Download, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { Sale, SaleStatus } from '@/api/sales/sales';
import { useSales, useMarkSalePaid, useCancelSale } from '@/hooks/useSales';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { useAuthStore } from '@/store/useAuthStore';
import {
  convertToBaseCurrency,
  formatCurrencyAmount,
  getTenantBaseCurrency,
} from '@/lib/currency';
import {
  exportBrandedExcelReport,
  ExcelColumnSpec,
  ExcelMetadataRow,
  ExcelRowCell,
} from '@/lib/excel';
import { SaleDetailsDrawer } from '@/components/features/sales/SaleDetailsDrawer';

type QuickStatusGroup = 'ALL' | 'CREDIT' | 'PAID';

export default function SalesOrdersPage() {
  const t = useTranslations('Sales.Orders');
  const { data: sales = [], isLoading } = useSales();
  const markPaid = useMarkSalePaid();
  const cancelSale = useCancelSale();
  const { tenantDetails, businessProfile } = useTenantSettings();
  const user = useAuthStore((state) => state.user);
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const [quickGroup, setQuickGroup] = React.useState<QuickStatusGroup>('ALL');
  const [statusFilter, setStatusFilter] = React.useState<string>('ALL');
  const [methodFilter, setMethodFilter] = React.useState<string>('ALL');
  const [selectedSale, setSelectedSale] = React.useState<Sale | null>(null);

  const toBase = React.useCallback(
    (amount: string | number, currency?: string) => {
      const conv = convertToBaseCurrency(amount, currency || baseCurrency, tenantDetails);
      return conv.missingRate ? Number(amount || 0) : conv.amountInBase;
    },
    [baseCurrency, tenantDetails]
  );

  const metrics = React.useMemo(() => {
    let total = 0;
    let revenueInBase = 0;
    let creditCount = 0;
    let paidCount = 0;

    for (const s of sales) {
      total += 1;
      if (s.status !== 'CANCELLED') {
        revenueInBase += toBase(s.total_amount, s.currency);
      }
      if (s.status === 'PARTIALLY_PAID' || s.status === 'PENDING_PAYMENT') {
        creditCount += 1;
      }
      if (s.status === 'PAID' || s.status === 'FULFILLED') {
        paidCount += 1;
      }
    }

    return { total, revenueInBase, creditCount, paidCount };
  }, [sales, toBase]);

  const filteredSales = React.useMemo(() => {
    return sales.filter((s) => {
      if (quickGroup === 'CREDIT' && s.status !== 'PARTIALLY_PAID' && s.status !== 'PENDING_PAYMENT') {
        return false;
      }
      if (quickGroup === 'PAID' && s.status !== 'PAID' && s.status !== 'FULFILLED') {
        return false;
      }
      if (statusFilter !== 'ALL' && s.status !== statusFilter) {
        return false;
      }
      if (methodFilter !== 'ALL' && s.payment_method !== methodFilter) {
        return false;
      }
      return true;
    });
  }, [sales, quickGroup, statusFilter, methodFilter]);

  const toggleGroupCard = (target: 'CREDIT' | 'PAID') => {
    setQuickGroup((prev) => (prev === target ? 'ALL' : target));
  };

  const getStatusBadgeClass = (status: SaleStatus) => {
    switch (status) {
      case 'PAID':
      case 'FULFILLED':
        return 'bg-emerald-500/10 text-emerald-600';
      case 'PARTIALLY_PAID':
      case 'PENDING_PAYMENT':
        return 'bg-amber-500/10 text-amber-600';
      case 'CANCELLED':
        return 'bg-destructive/10 text-destructive';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const handleExport = React.useCallback(
    (targetRows: Sale[], isSelection: boolean) => {
      if (targetRows.length === 0) return;

      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const dateStamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      const timeStamp = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      const formattedDateTime = `${dateStamp} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      const reportId = `EXP-SAL-${dateStamp.replace(/-/g, '')}-${timeStamp}`;

      const businessName = tenantDetails?.name || user?.tenant?.name || 'Biashara One Merchant';
      const exportedBy = user
        ? `${user.name || user.email}${user.role ? ` (${user.role})` : ''}`
        : 'Merchant Portal';

      const metadataRows: ExcelMetadataRow[] = [
        { label: t('export.meta.businessName'), value: businessName },
        { label: t('export.meta.reportId'), value: reportId },
        {
          label: t('export.meta.scope'),
          value: isSelection
            ? t('export.meta.scopeSelected', { count: targetRows.length })
            : t('export.meta.scopeAll', { count: targetRows.length }),
        },
        { label: t('export.meta.baseCurrency'), value: baseCurrency },
        { label: t('export.meta.exportedBy'), value: exportedBy },
        { label: t('export.meta.generatedOn'), value: formattedDateTime },
      ];
      if (businessProfile?.phone) {
        metadataRows.splice(1, 0, { label: 'Phone', value: businessProfile.phone });
      }

      const columns: ExcelColumnSpec[] = [
        { header: t('export.columns.rowNumber'), minWidth: 6, maxWidth: 8, align: 'center' },
        { header: t('export.columns.date'), minWidth: 14, maxWidth: 18, align: 'center' },
        { header: t('export.columns.reference'), minWidth: 16, maxWidth: 24 },
        { header: t('export.columns.customer'), minWidth: 20, maxWidth: 30 },
        { header: t('export.columns.cashier'), minWidth: 16, maxWidth: 24 },
        { header: t('export.columns.method'), minWidth: 14, maxWidth: 18, align: 'center' },
        { header: t('export.columns.status'), minWidth: 14, maxWidth: 18, align: 'center' },
        { header: t('export.columns.totalBase', { currency: baseCurrency }), minWidth: 16, maxWidth: 22 },
        { header: t('export.columns.paidBase', { currency: baseCurrency }), minWidth: 16, maxWidth: 22 },
        { header: t('export.columns.debtBase', { currency: baseCurrency }), minWidth: 16, maxWidth: 22 },
      ];

      let totalRev = 0;
      let totalPaid = 0;
      let totalDebt = 0;

      const rows: ExcelRowCell[][] = targetRows.map((s, idx) => {
        const rev = toBase(s.total_amount, s.currency);
        const paid = toBase(s.paid_amount, s.currency);
        const debt = toBase(s.debt_amount, s.currency);
        if (s.status !== 'CANCELLED') {
          totalRev += rev;
          totalPaid += paid;
          totalDebt += debt;
        }
        const dateStr = s.created_at ? new Date(s.created_at).toISOString().split('T')[0] : '';

        return [
          { value: idx + 1, align: 'center' },
          { value: dateStr, align: 'center' },
          s.reference || s.id.slice(0, 8),
          s.customer_name || t('walkInCustomer'),
          s.cashier_name || '-',
          { value: t(`methods.${s.payment_method}`), align: 'center' },
          { value: t(`statuses.${s.status}`), align: 'center' },
          formatCurrencyAmount(rev, baseCurrency),
          formatCurrencyAmount(paid, baseCurrency),
          {
            value: formatCurrencyAmount(debt, baseCurrency),
            tone: debt > 0 ? 'muted' : 'positive',
          },
        ];
      });

      const summaryRows: ExcelMetadataRow[] = [
        { label: t('export.summary.totalEntries'), value: targetRows.length },
        {
          label: t('export.summary.totalRevenue', { currency: baseCurrency }),
          value: formatCurrencyAmount(totalRev, baseCurrency),
        },
        {
          label: t('export.summary.totalCollected', { currency: baseCurrency }),
          value: formatCurrencyAmount(totalPaid, baseCurrency),
        },
        {
          label: t('export.summary.totalDebt', { currency: baseCurrency }),
          value: formatCurrencyAmount(totalDebt, baseCurrency),
        },
      ];

      exportBrandedExcelReport({
        filename: `sales-transactions-${dateStamp}.xlsx`,
        sheetName: t('title'),
        title: t('export.reportTitle'),
        metadataRows,
        columns,
        rows,
        summaryTitle: t('export.summaryTitle'),
        summaryRows,
        footerLines: [t('export.footer', { business: businessName })],
      });

      toast.success(t('export.success', { count: targetRows.length }));
    },
    [baseCurrency, businessProfile, t, tenantDetails, toBase, user]
  );

  const columns = React.useMemo<ColumnDef<Sale>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && 'indeterminate')
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
            className="translate-y-[2px]"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
            className="translate-y-[2px]"
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        id: 'search_text',
        accessorFn: (row) =>
          `${row.reference || ''} ${row.customer_name || ''} ${row.cashier_name || ''}`.trim(),
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.reference')} />
        ),
        cell: ({ row }) => {
          const s = row.original;
          const dateStr = s.created_at ? new Date(s.created_at).toLocaleString() : '-';
          return (
            <div>
              <p className="font-medium text-xs text-foreground leading-none">
                {s.reference || `#${s.id.slice(0, 8)}`}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{dateStr}</p>
            </div>
          );
        },
      },
      {
        id: 'customer',
        accessorFn: (row) => row.customer_name || t('walkInCustomer'),
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.customer')} />
        ),
        cell: ({ row }) => (
          <span className="text-xs font-medium text-foreground">
            {row.original.customer_name || t('walkInCustomer')}
          </span>
        ),
      },
      {
        accessorKey: 'cashier_name',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.cashier')} />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">{row.original.cashier_name || '-'}</span>
        ),
      },
      {
        id: 'method',
        accessorFn: (row) => row.payment_method,
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.method')} />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {t(`methods.${row.original.payment_method}`)}
          </span>
        ),
      },
      {
        id: 'status',
        accessorFn: (row) => row.status,
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.status')} />
        ),
        cell: ({ row }) => (
          <Badge
            variant="secondary"
            className={`font-normal text-[11px] ${getStatusBadgeClass(row.original.status)}`}
          >
            {t(`statuses.${row.original.status}`)}
          </Badge>
        ),
      },
      {
        id: 'total',
        accessorFn: (row) => toBase(row.total_amount, row.currency),
        header: ({ column }) => <DataTableColumnHeader column={column} title={t('table.total')} />,
        cell: ({ row }) => {
          const s = row.original;
          const baseVal = toBase(s.total_amount, s.currency);
          return (
            <div className="whitespace-nowrap">
              <span className="text-xs font-semibold text-foreground block">
                {formatCurrencyAmount(baseVal, baseCurrency)}
              </span>
              {s.currency && s.currency !== baseCurrency && (
                <span className="text-[10px] text-muted-foreground block">
                  {formatCurrencyAmount(s.total_amount, s.currency)}
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: 'balance',
        accessorFn: (row) => Number(row.debt_amount || 0),
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.balance')} />
        ),
        cell: ({ row }) => {
          const s = row.original;
          const debt = Number(s.debt_amount || 0);
          return (
            <div className="whitespace-nowrap text-[11px]">
              <span className="text-emerald-600 dark:text-emerald-400 block">
                {t('table.paidLabel')}: {formatCurrencyAmount(s.paid_amount, s.currency)}
              </span>
              {debt > 0 && (
                <span className="text-destructive font-medium block">
                  {t('table.debtLabel')}: {formatCurrencyAmount(debt, s.currency)}
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: 'actions',
        header: () => <div className="text-right">{t('table.actions')}</div>,
        cell: ({ row }) => {
          const s = row.original;
          const canMarkPaid = s.status === 'PENDING_PAYMENT' || s.status === 'PARTIALLY_PAID';
          const canCancel = s.status === 'DRAFT' || s.status === 'PENDING_PAYMENT';

          return (
            <div className="flex items-center justify-end gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setSelectedSale(s)}
                className="h-7 px-2 text-xs font-medium text-muted-foreground hover:text-foreground gap-1 shadow-none"
              >
                <Eye className="size-3.5" />
                <span>{t('table.viewDetails')}</span>
              </Button>

              {(canMarkPaid || canCancel) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7 text-muted-foreground hover:text-foreground"
                    >
                      <MoreHorizontal className="size-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="text-xs">
                    {canMarkPaid && (
                      <DropdownMenuItem
                        onClick={() => markPaid.mutate(s.id)}
                        className="text-xs gap-2"
                      >
                        <CheckCircle2 className="size-3.5" />
                        <span>{t('table.markPaid')}</span>
                      </DropdownMenuItem>
                    )}
                    {canCancel && (
                      <DropdownMenuItem
                        onClick={() => cancelSale.mutate(s.id)}
                        className="text-xs gap-2 text-destructive"
                      >
                        <XCircle className="size-3.5" />
                        <span>{t('table.cancel')}</span>
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          );
        },
      },
    ],
    [baseCurrency, cancelSale, markPaid, t, toBase]
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{t('title')}</h1>
        <p className="text-muted-foreground text-xs mt-0.5">{t('description')}</p>
      </div>

      {/* 4 Actionable KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">{t('cards.total')}</span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.total}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.totalDesc')}</p>
        </div>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">{t('cards.revenue')}</span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {formatCurrencyAmount(metrics.revenueInBase, baseCurrency)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {t('cards.revenueDesc', { currency: baseCurrency })}
          </p>
        </div>

        <button
          type="button"
          onClick={() => toggleGroupCard('CREDIT')}
          className={`text-left rounded-lg border p-4 bg-card transition-colors ${
            quickGroup === 'CREDIT'
              ? 'border-amber-500/70 ring-1 ring-amber-500/30'
              : 'border-border/60 hover:border-border'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {t('cards.creditSales')}
            </span>
            <span className="size-2 rounded-full bg-amber-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.creditCount}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.creditSalesDesc')}</p>
        </button>

        <button
          type="button"
          onClick={() => toggleGroupCard('PAID')}
          className={`text-left rounded-lg border p-4 bg-card transition-colors ${
            quickGroup === 'PAID'
              ? 'border-emerald-500/70 ring-1 ring-emerald-500/30'
              : 'border-border/60 hover:border-border'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {t('cards.paidSales')}
            </span>
            <span className="size-2 rounded-full bg-emerald-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.paidCount}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.paidSalesDesc')}</p>
        </button>
      </div>

      {/* Sales Table */}
      <DataTable
        columns={columns}
        data={filteredSales}
        searchKey="search_text"
        searchPlaceholder={t('searchPlaceholder')}
        isLoading={isLoading}
        emptyMessage={t('empty')}
        toolbarActions={(table) => {
          const selectedRows = table.getFilteredSelectedRowModel().rows.map((r) => r.original);
          return (
            <>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-8 w-[140px] text-xs rounded-md border-border/60">
                  <SelectValue placeholder={t('allStatuses')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL" className="text-xs">
                    {t('allStatuses')}
                  </SelectItem>
                  {(['PAID', 'PARTIALLY_PAID', 'PENDING_PAYMENT', 'FULFILLED', 'DRAFT', 'CANCELLED'] as const).map(
                    (st) => (
                      <SelectItem key={st} value={st} className="text-xs">
                        {t(`statuses.${st}`)}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>

              <Select value={methodFilter} onValueChange={setMethodFilter}>
                <SelectTrigger className="h-8 w-[140px] text-xs rounded-md border-border/60">
                  <SelectValue placeholder={t('allMethods')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL" className="text-xs">
                    {t('allMethods')}
                  </SelectItem>
                  {(['CASH', 'M_PESA', 'AIRTEL', 'ORANGE', 'AFRIMONEY', 'BANK', 'DEBT', 'MIXED'] as const).map(
                    (m) => (
                      <SelectItem key={m} value={m} className="text-xs">
                        {t(`methods.${m}`)}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  handleExport(
                    selectedRows.length > 0 ? selectedRows : filteredSales,
                    selectedRows.length > 0
                  )
                }
                disabled={filteredSales.length === 0}
                className="h-8 rounded-md px-2.5 text-xs font-medium border-border/60 gap-1.5"
              >
                <Download className="size-3.5 text-muted-foreground" />
                <span>
                  {selectedRows.length > 0
                    ? t('export.buttonSelected', { count: selectedRows.length })
                    : t('export.button')}
                </span>
              </Button>
            </>
          );
        }}
      />

      <SaleDetailsDrawer
        open={Boolean(selectedSale)}
        onOpenChange={(open) => {
          if (!open) setSelectedSale(null);
        }}
        sale={selectedSale}
      />
    </div>
  );
}
