'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { ColumnDef } from '@tanstack/react-table';
import {
  Plus,
  User,
  Phone,
  Banknote,
  History,
  MoreHorizontal,
  Download,
  Pencil,
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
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

import { Customer } from '@/api/sales/customers';
import { useCustomers } from '@/hooks/useCustomers';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { useAuthStore } from '@/store/useAuthStore';
import { formatCurrencyAmount, getTenantBaseCurrency } from '@/lib/currency';
import {
  exportBrandedExcelReport,
  ExcelColumnSpec,
  ExcelMetadataRow,
  ExcelRowCell,
} from '@/lib/excel';
import { CustomerDialog } from '@/components/features/sales/CustomerDialog';
import { DebtPaymentDialog } from '@/components/features/sales/DebtPaymentDialog';
import { CustomerDebtDrawer } from '@/components/features/sales/CustomerDebtDrawer';

type DebtFilter = 'ALL' | 'WITH_DEBT' | 'OVER_LIMIT';

export default function CustomersPage() {
  const t = useTranslations('Sales.Customers');
  const { data: customers = [], isLoading } = useCustomers();
  const { tenantDetails, businessProfile } = useTenantSettings();
  const user = useAuthStore((state) => state.user);
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const [debtFilter, setDebtFilter] = React.useState<DebtFilter>('ALL');
  const [customerDialogOpen, setCustomerDialogOpen] = React.useState(false);
  const [editingCustomer, setEditingCustomer] = React.useState<Customer | null>(null);
  const [paymentCustomer, setPaymentCustomer] = React.useState<Customer | null>(null);
  const [historyCustomer, setHistoryCustomer] = React.useState<Customer | null>(null);

  const metrics = React.useMemo(() => {
    let total = 0;
    let withDebt = 0;
    let totalReceivables = 0;
    let overLimit = 0;

    for (const c of customers) {
      total += 1;
      const debt = Number(c.total_debt || 0);
      const limit = Number(c.credit_limit || 0);
      if (debt > 0) {
        withDebt += 1;
        totalReceivables += debt;
      }
      if (limit > 0 && debt > limit) {
        overLimit += 1;
      }
    }

    return { total, withDebt, totalReceivables, overLimit };
  }, [customers]);

  const filteredCustomers = React.useMemo(() => {
    return customers.filter((c) => {
      const debt = Number(c.total_debt || 0);
      const limit = Number(c.credit_limit || 0);
      if (debtFilter === 'WITH_DEBT') return debt > 0;
      if (debtFilter === 'OVER_LIMIT') return limit > 0 && debt > limit;
      return true;
    });
  }, [customers, debtFilter]);

  const toggleFilterCard = (target: 'WITH_DEBT' | 'OVER_LIMIT') => {
    setDebtFilter((prev) => (prev === target ? 'ALL' : target));
  };

  const handleExport = React.useCallback(
    (targetRows: Customer[], isSelection: boolean) => {
      if (targetRows.length === 0) return;

      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const dateStamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      const timeStamp = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      const formattedDateTime = `${dateStamp} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      const reportId = `EXP-CUS-${dateStamp.replace(/-/g, '')}-${timeStamp}`;

      const profile = businessProfile || tenantDetails?.business_profile;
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
      if (profile?.phone) metadataRows.splice(1, 0, { label: 'Phone', value: profile.phone });

      const columns: ExcelColumnSpec[] = [
        { header: t('export.columns.rowNumber'), minWidth: 6, maxWidth: 8, align: 'center' },
        { header: t('export.columns.name'), minWidth: 22, maxWidth: 34 },
        { header: t('export.columns.phone'), minWidth: 16, maxWidth: 22 },
        { header: t('export.columns.address'), minWidth: 20, maxWidth: 34 },
        { header: t('export.columns.creditLimit', { currency: baseCurrency }), minWidth: 16, maxWidth: 22 },
        { header: t('export.columns.totalDebt', { currency: baseCurrency }), minWidth: 16, maxWidth: 22 },
        { header: t('export.columns.status'), minWidth: 12, maxWidth: 16, align: 'center' },
      ];

      let debtorsCount = 0;
      let totalReceivables = 0;

      const rows: ExcelRowCell[][] = targetRows.map((c, idx) => {
        const debt = Number(c.total_debt || 0);
        if (debt > 0) {
          debtorsCount += 1;
          totalReceivables += debt;
        }
        return [
          { value: idx + 1, align: 'center' },
          c.name,
          c.phone,
          c.address || '-',
          formatCurrencyAmount(c.credit_limit, baseCurrency),
          {
            value: formatCurrencyAmount(debt, baseCurrency),
            tone: debt > 0 ? 'muted' : 'positive',
          },
          {
            value: c.is_active ? t('table.active') : t('table.inactive'),
            align: 'center',
          },
        ];
      });

      const summaryRows: ExcelMetadataRow[] = [
        { label: t('export.summary.totalCustomers'), value: targetRows.length },
        { label: t('export.summary.customersWithDebt'), value: debtorsCount },
        {
          label: t('export.summary.totalReceivables', { currency: baseCurrency }),
          value: formatCurrencyAmount(totalReceivables, baseCurrency),
        },
      ];

      exportBrandedExcelReport({
        filename: `customers-receivables-${dateStamp}.xlsx`,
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
    [baseCurrency, businessProfile, t, tenantDetails, user]
  );

  const columns = React.useMemo<ColumnDef<Customer>[]>(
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
        id: 'customer',
        accessorFn: (row) => `${row.name} ${row.phone} ${row.address || ''}`.trim(),
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.customer')} />
        ),
        cell: ({ row }) => {
          const c = row.original;
          return (
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-md bg-muted/60 flex items-center justify-center shrink-0">
                <User className="size-4 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <span className="block truncate max-w-[200px] font-medium text-xs text-foreground">
                  {c.name}
                </span>
                <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <Phone className="size-2.5 shrink-0" />
                  <span>{c.phone}</span>
                </span>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: 'address',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.contact')} />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground truncate max-w-[200px] block">
            {row.original.address || '-'}
          </span>
        ),
      },
      {
        id: 'credit_limit',
        accessorFn: (row) => Number(row.credit_limit || 0),
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.creditLimit')} />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {formatCurrencyAmount(row.original.credit_limit, baseCurrency)}
          </span>
        ),
      },
      {
        id: 'total_debt',
        accessorFn: (row) => Number(row.total_debt || 0),
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.totalDebt')} />
        ),
        cell: ({ row }) => {
          const debt = Number(row.original.total_debt || 0);
          const limit = Number(row.original.credit_limit || 0);
          const isOver = limit > 0 && debt > limit;

          return (
            <span
              className={`text-xs font-semibold whitespace-nowrap ${
                isOver
                  ? 'text-destructive'
                  : debt > 0
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {formatCurrencyAmount(debt, baseCurrency)}
            </span>
          );
        },
      },
      {
        id: 'status',
        accessorFn: (row) => (row.is_active ? 'active' : 'inactive'),
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.status')} />
        ),
        cell: ({ row }) => {
          const active = row.original.is_active;
          return (
            <div className="flex items-center gap-1.5 text-xs whitespace-nowrap">
              <div
                className={`size-1.5 rounded-full ${
                  active ? 'bg-emerald-500' : 'bg-muted-foreground/40'
                }`}
              />
              <span className="text-muted-foreground text-xs">
                {active ? t('table.active') : t('table.inactive')}
              </span>
            </div>
          );
        },
      },
      {
        id: 'actions',
        header: () => <div className="text-right">{t('table.actions')}</div>,
        cell: ({ row }) => {
          const c = row.original;
          const hasDebt = Number(c.total_debt || 0) > 0;

          return (
            <div className="flex items-center justify-end gap-1">
              {hasDebt && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setPaymentCustomer(c)}
                  className="h-7 px-2 text-xs font-medium text-muted-foreground hover:text-foreground gap-1 shadow-none"
                >
                  <Banknote className="size-3.5" />
                  <span>{t('table.collect')}</span>
                </Button>
              )}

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
                  <DropdownMenuItem onClick={() => setHistoryCustomer(c)} className="text-xs gap-2">
                    <History className="size-3.5" />
                    <span>{t('table.history')}</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setEditingCustomer(c);
                      setCustomerDialogOpen(true);
                    }}
                    className="text-xs gap-2"
                  >
                    <Pencil className="size-3.5" />
                    <span>{t('table.edit')}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    [baseCurrency, t]
  );

  return (
    <div className="space-y-5">
      {/* Minimalist Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">{t('title')}</h1>
          <p className="text-muted-foreground text-xs mt-0.5">{t('description')}</p>
        </div>

        <Button
          size="sm"
          onClick={() => {
            setEditingCustomer(null);
            setCustomerDialogOpen(true);
          }}
          className="h-8 px-3 rounded-md text-xs font-medium gap-1.5 shadow-none"
        >
          <Plus className="size-3.5" />
          <span>{t('addCustomer')}</span>
        </Button>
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

        <button
          type="button"
          onClick={() => toggleFilterCard('WITH_DEBT')}
          className={`text-left rounded-lg border p-4 bg-card transition-colors ${
            debtFilter === 'WITH_DEBT'
              ? 'border-amber-500/70 ring-1 ring-amber-500/30'
              : 'border-border/60 hover:border-border'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">{t('cards.withDebt')}</span>
            <span className="size-2 rounded-full bg-amber-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.withDebt}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.withDebtDesc')}</p>
        </button>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">
            {t('cards.receivables')}
          </span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {formatCurrencyAmount(metrics.totalReceivables, baseCurrency)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {t('cards.receivablesDesc', { currency: baseCurrency })}
          </p>
        </div>

        <button
          type="button"
          onClick={() => toggleFilterCard('OVER_LIMIT')}
          className={`text-left rounded-lg border p-4 bg-card transition-colors ${
            debtFilter === 'OVER_LIMIT'
              ? 'border-destructive/70 ring-1 ring-destructive/30'
              : 'border-border/60 hover:border-border'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {t('cards.overLimit')}
            </span>
            <span className="size-2 rounded-full bg-destructive" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.overLimit}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.overLimitDesc')}</p>
        </button>
      </div>

      {/* Customers Table */}
      <DataTable
        columns={columns}
        data={filteredCustomers}
        searchKey="customer"
        searchPlaceholder={t('searchPlaceholder')}
        isLoading={isLoading}
        emptyMessage={t('empty')}
        toolbarActions={(table) => {
          const selectedRows = table.getFilteredSelectedRowModel().rows.map((r) => r.original);
          return (
            <>
              <Select
                value={debtFilter}
                onValueChange={(val) => setDebtFilter(val as DebtFilter)}
              >
                <SelectTrigger className="h-8 w-[160px] text-xs rounded-md border-border/60">
                  <SelectValue placeholder={t('allFilter')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL" className="text-xs">
                    {t('allFilter')}
                  </SelectItem>
                  <SelectItem value="WITH_DEBT" className="text-xs">
                    {t('withDebtFilter')}
                  </SelectItem>
                  <SelectItem value="OVER_LIMIT" className="text-xs">
                    {t('overLimitFilter')}
                  </SelectItem>
                </SelectContent>
              </Select>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  handleExport(
                    selectedRows.length > 0 ? selectedRows : filteredCustomers,
                    selectedRows.length > 0
                  )
                }
                disabled={filteredCustomers.length === 0}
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

      {/* Dialogs & Drawers */}
      <CustomerDialog
        open={customerDialogOpen}
        onOpenChange={setCustomerDialogOpen}
        customer={editingCustomer}
      />

      <DebtPaymentDialog
        open={Boolean(paymentCustomer)}
        onOpenChange={(open) => {
          if (!open) setPaymentCustomer(null);
        }}
        customer={paymentCustomer}
      />

      <CustomerDebtDrawer
        open={Boolean(historyCustomer)}
        onOpenChange={(open) => {
          if (!open) setHistoryCustomer(null);
        }}
        customer={historyCustomer}
      />
    </div>
  );
}
