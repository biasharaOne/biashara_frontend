'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { ColumnDef } from '@tanstack/react-table';
import { Download } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { PaymentTransaction, PaymentStatus } from '@/api/sales/payments';
import { usePayments } from '@/hooks/usePayments';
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

type QuickChannelFilter = 'ALL' | 'CASH' | 'MOBILE';

function isMobileMethod(method: string): boolean {
  const m = (method || '').toUpperCase();
  return (
    m.includes('MPESA') ||
    m.includes('M_PESA') ||
    m.includes('M-PESA') ||
    m.includes('AIRTEL') ||
    m.includes('ORANGE') ||
    m.includes('AFRIMONEY') ||
    m.includes('MOMO') ||
    m.includes('MOBILE')
  );
}

export default function PaymentsCashbookPage() {
  const t = useTranslations('Sales.Payments');
  const { data: payments = [], isLoading } = usePayments();
  const { tenantDetails, businessProfile } = useTenantSettings();
  const user = useAuthStore((state) => state.user);
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const [channelFilter, setChannelFilter] = React.useState<QuickChannelFilter>('ALL');
  const [statusFilter, setStatusFilter] = React.useState<string>('ALL');

  const toBase = React.useCallback(
    (amount: string | number, currency?: string) => {
      const conv = convertToBaseCurrency(amount, currency || baseCurrency, tenantDetails);
      return conv.missingRate ? Number(amount || 0) : conv.amountInBase;
    },
    [baseCurrency, tenantDetails]
  );

  const metrics = React.useMemo(() => {
    let totalCollected = 0;
    let cashInflows = 0;
    let mobileMoney = 0;
    let count = 0;

    for (const p of payments) {
      count += 1;
      if (p.status !== 'SUCCESS') continue;
      const val = toBase(p.amount, p.currency);
      totalCollected += val;
      if ((p.payment_method || '').toUpperCase() === 'CASH') {
        cashInflows += val;
      } else if (isMobileMethod(p.payment_method)) {
        mobileMoney += val;
      }
    }

    return { totalCollected, cashInflows, mobileMoney, count };
  }, [payments, toBase]);

  const filteredPayments = React.useMemo(() => {
    return payments.filter((p) => {
      if (channelFilter === 'CASH' && (p.payment_method || '').toUpperCase() !== 'CASH') {
        return false;
      }
      if (channelFilter === 'MOBILE' && !isMobileMethod(p.payment_method)) {
        return false;
      }
      if (statusFilter !== 'ALL' && p.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [payments, channelFilter, statusFilter]);

  const toggleChannelCard = (target: 'CASH' | 'MOBILE') => {
    setChannelFilter((prev) => (prev === target ? 'ALL' : target));
  };

  const getStatusClass = (status: PaymentStatus) => {
    switch (status) {
      case 'SUCCESS':
        return 'bg-emerald-500/10 text-emerald-600';
      case 'PENDING':
        return 'bg-amber-500/10 text-amber-600';
      case 'FAILED':
      case 'REFUNDED':
        return 'bg-destructive/10 text-destructive';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const handleExport = React.useCallback(
    (targetRows: PaymentTransaction[], isSelection: boolean) => {
      if (targetRows.length === 0) return;

      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const dateStamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      const timeStamp = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      const formattedDateTime = `${dateStamp} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      const reportId = `EXP-PAY-${dateStamp.replace(/-/g, '')}-${timeStamp}`;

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
        { header: t('export.columns.method'), minWidth: 14, maxWidth: 18, align: 'center' },
        { header: t('export.columns.customer'), minWidth: 20, maxWidth: 30 },
        { header: t('export.columns.status'), minWidth: 12, maxWidth: 16, align: 'center' },
        { header: t('export.columns.amountBase', { currency: baseCurrency }), minWidth: 16, maxWidth: 22 },
        { header: t('export.columns.original'), minWidth: 16, maxWidth: 22 },
        { header: t('export.columns.recordedBy'), minWidth: 16, maxWidth: 24 },
      ];

      let totalCol = 0;
      let cashCol = 0;
      let mobileCol = 0;

      const rows: ExcelRowCell[][] = targetRows.map((p, idx) => {
        const baseAmt = toBase(p.amount, p.currency);
        if (p.status === 'SUCCESS') {
          totalCol += baseAmt;
          if ((p.payment_method || '').toUpperCase() === 'CASH') cashCol += baseAmt;
          else if (isMobileMethod(p.payment_method)) mobileCol += baseAmt;
        }
        const dateStr = p.created_at ? new Date(p.created_at).toISOString().split('T')[0] : '';
        const origStr =
          p.original_amount && p.original_currency
            ? formatCurrencyAmount(p.original_amount, p.original_currency)
            : formatCurrencyAmount(p.amount, p.currency);

        return [
          { value: idx + 1, align: 'center' },
          { value: dateStr, align: 'center' },
          p.reference || p.sale_reference || p.id.slice(0, 8),
          { value: p.payment_method, align: 'center' },
          p.customer_name || t('walkIn'),
          { value: t(`statuses.${p.status}`), align: 'center' },
          formatCurrencyAmount(baseAmt, baseCurrency),
          origStr,
          p.user_name || '-',
        ];
      });

      const summaryRows: ExcelMetadataRow[] = [
        { label: t('export.summary.totalEntries'), value: targetRows.length },
        {
          label: t('export.summary.totalCollected', { currency: baseCurrency }),
          value: formatCurrencyAmount(totalCol, baseCurrency),
        },
        {
          label: t('export.summary.cashTotal', { currency: baseCurrency }),
          value: formatCurrencyAmount(cashCol, baseCurrency),
        },
        {
          label: t('export.summary.mobileTotal', { currency: baseCurrency }),
          value: formatCurrencyAmount(mobileCol, baseCurrency),
        },
      ];

      exportBrandedExcelReport({
        filename: `payments-cashbook-${dateStamp}.xlsx`,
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

  const columns = React.useMemo<ColumnDef<PaymentTransaction>[]>(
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
          `${row.reference || ''} ${row.sale_reference || ''} ${row.customer_name || ''} ${row.payment_method || ''}`.trim(),
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.reference')} />
        ),
        cell: ({ row }) => {
          const p = row.original;
          const dateStr = p.created_at ? new Date(p.created_at).toLocaleString() : '-';
          return (
            <div>
              <p className="font-medium text-xs text-foreground leading-none">
                {p.reference || p.sale_reference || `#${p.id.slice(0, 8)}`}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{dateStr}</p>
            </div>
          );
        },
      },
      {
        accessorKey: 'payment_method',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.method')} />
        ),
        cell: ({ row }) => (
          <span className="text-xs font-medium text-foreground whitespace-nowrap">
            {row.original.payment_method}
          </span>
        ),
      },
      {
        id: 'customer',
        accessorFn: (row) => row.customer_name || t('walkIn'),
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.customer')} />
        ),
        cell: ({ row }) => {
          const p = row.original;
          return (
            <div className="min-w-0">
              <span className="block text-xs text-foreground truncate max-w-[180px]">
                {p.customer_name || t('walkIn')}
              </span>
              {p.sale_reference && (
                <span className="text-[10px] font-mono text-muted-foreground block">
                  {p.sale_reference}
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: 'amount',
        accessorFn: (row) => toBase(row.amount, row.currency),
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title={t('table.amount', { currency: baseCurrency })}
          />
        ),
        cell: ({ row }) => {
          const p = row.original;
          return (
            <span className="text-xs font-semibold text-foreground whitespace-nowrap">
              {formatCurrencyAmount(toBase(p.amount, p.currency), baseCurrency)}
            </span>
          );
        },
      },
      {
        id: 'original',
        header: () => <span>{t('table.original')}</span>,
        cell: ({ row }) => {
          const p = row.original;
          if (p.original_amount && p.original_currency) {
            return (
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {formatCurrencyAmount(p.original_amount, p.original_currency)}
              </span>
            );
          }
          return (
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {formatCurrencyAmount(p.amount, p.currency)}
            </span>
          );
        },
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
            className={`font-normal text-[11px] ${getStatusClass(row.original.status)}`}
          >
            {t(`statuses.${row.original.status}`)}
          </Badge>
        ),
      },
      {
        accessorKey: 'user_name',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.recordedBy')} />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">{row.original.user_name || '-'}</span>
        ),
      },
    ],
    [baseCurrency, t, toBase]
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
          <span className="text-xs font-medium text-muted-foreground">
            {t('cards.totalCollected')}
          </span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {formatCurrencyAmount(metrics.totalCollected, baseCurrency)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {t('cards.totalCollectedDesc', { currency: baseCurrency })}
          </p>
        </div>

        <button
          type="button"
          onClick={() => toggleChannelCard('CASH')}
          className={`text-left rounded-lg border p-4 bg-card transition-colors ${
            channelFilter === 'CASH'
              ? 'border-emerald-500/70 ring-1 ring-emerald-500/30'
              : 'border-border/60 hover:border-border'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {t('cards.cashInflows')}
            </span>
            <span className="size-2 rounded-full bg-emerald-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {formatCurrencyAmount(metrics.cashInflows, baseCurrency)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.cashInflowsDesc')}</p>
        </button>

        <button
          type="button"
          onClick={() => toggleChannelCard('MOBILE')}
          className={`text-left rounded-lg border p-4 bg-card transition-colors ${
            channelFilter === 'MOBILE'
              ? 'border-blue-500/70 ring-1 ring-blue-500/30'
              : 'border-border/60 hover:border-border'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {t('cards.mobileMoney')}
            </span>
            <span className="size-2 rounded-full bg-blue-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {formatCurrencyAmount(metrics.mobileMoney, baseCurrency)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.mobileMoneyDesc')}</p>
        </button>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">
            {t('cards.transactions')}
          </span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.count}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.transactionsDesc')}</p>
        </div>
      </div>

      {/* Payments Table */}
      <DataTable
        columns={columns}
        data={filteredPayments}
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
                  {(['SUCCESS', 'PENDING', 'FAILED', 'REFUNDED'] as const).map((st) => (
                    <SelectItem key={st} value={st} className="text-xs">
                      {t(`statuses.${st}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  handleExport(
                    selectedRows.length > 0 ? selectedRows : filteredPayments,
                    selectedRows.length > 0
                  )
                }
                disabled={filteredPayments.length === 0}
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
    </div>
  );
}
