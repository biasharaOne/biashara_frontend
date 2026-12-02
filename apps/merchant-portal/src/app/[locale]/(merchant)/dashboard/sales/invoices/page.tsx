'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, ShieldCheck, Download, Send, FileText } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { InvoiceRecord } from '@/api/sales/invoices';
import { useInvoices } from '@/hooks/useInvoices';
import { GenerateInvoiceDialog } from '@/components/features/sales/GenerateInvoiceDialog';
import { VerifyInvoiceDialog } from '@/components/features/sales/VerifyInvoiceDialog';
import { DeliverInvoiceDialog } from '@/components/features/sales/DeliverInvoiceDialog';

const API_ORIGIN = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'
).replace(/\/api\/v1\/?$/, '');

function resolveMediaUrl(url: string): string {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
}

export default function InvoicesPage() {
  const t = useTranslations('Sales.Invoices');
  const { data: invoices = [], isLoading } = useInvoices();

  const [formatFilter, setFormatFilter] = React.useState<string>('ALL');
  const [generateOpen, setGenerateOpen] = React.useState(false);
  const [verifyOpen, setVerifyOpen] = React.useState(false);
  const [deliverInvoice, setDeliverInvoice] = React.useState<InvoiceRecord | null>(null);

  const metrics = React.useMemo(() => {
    let total = 0;
    let pdf = 0;
    let excel = 0;
    let signed = 0;

    for (const inv of invoices) {
      total += 1;
      if (inv.document_type === 'PDF') pdf += 1;
      if (inv.document_type === 'EXCEL') excel += 1;
      if (inv.file_hash) signed += 1;
    }

    return { total, pdf, excel, signed };
  }, [invoices]);

  const filteredInvoices = React.useMemo(() => {
    if (formatFilter === 'ALL') return invoices;
    return invoices.filter((inv) => inv.document_type === formatFilter);
  }, [invoices, formatFilter]);

  const columns = React.useMemo<ColumnDef<InvoiceRecord>[]>(
    () => [
      {
        id: 'number',
        accessorFn: (row) => `${row.number} ${row.source_object_id}`.trim(),
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.number')} />
        ),
        cell: ({ row }) => {
          const inv = row.original;
          const dateStr = inv.created_at ? new Date(inv.created_at).toLocaleString() : '-';
          return (
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-md bg-muted/60 flex items-center justify-center shrink-0">
                <FileText className="size-4 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium text-xs text-foreground leading-none">{inv.number}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{dateStr}</p>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: 'source_model',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.source')} />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground capitalize">
            {row.original.source_model || 'sale'}
          </span>
        ),
      },
      {
        accessorKey: 'document_type',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.format')} />
        ),
        cell: ({ row }) => (
          <Badge variant="secondary" className="text-[11px] font-normal">
            {row.original.document_type}
          </Badge>
        ),
      },
      {
        accessorKey: 'language',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.language')} />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground uppercase">{row.original.language}</span>
        ),
      },
      {
        id: 'signature',
        header: () => <span>{t('table.signature')}</span>,
        cell: ({ row }) => (
          <span className="text-[11px] font-mono text-muted-foreground">
            {row.original.file_hash ? `${row.original.file_hash.slice(0, 12)}...` : '-'}
          </span>
        ),
      },
      {
        id: 'actions',
        header: () => <div className="text-right">{t('table.actions')}</div>,
        cell: ({ row }) => {
          const inv = row.original;
          return (
            <div className="flex items-center justify-end gap-1">
              {inv.file_url && (
                <a
                  href={resolveMediaUrl(inv.file_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 h-7 px-2 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50"
                >
                  <Download className="size-3.5" />
                  <span>{t('table.download')}</span>
                </a>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setDeliverInvoice(inv)}
                className="h-7 px-2 text-xs font-medium text-muted-foreground hover:text-foreground gap-1 shadow-none"
              >
                <Send className="size-3.5" />
                <span>{t('table.send')}</span>
              </Button>
            </div>
          );
        },
      },
    ],
    [t]
  );

  return (
    <div className="space-y-5">
      {/* Minimalist Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">{t('title')}</h1>
          <p className="text-muted-foreground text-xs mt-0.5">{t('description')}</p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setVerifyOpen(true)}
            className="h-8 px-3 rounded-md text-xs font-medium border-border/60 gap-1.5"
          >
            <ShieldCheck className="size-3.5 text-muted-foreground" />
            <span>{t('verify')}</span>
          </Button>
          <Button
            size="sm"
            onClick={() => setGenerateOpen(true)}
            className="h-8 px-3 rounded-md text-xs font-medium gap-1.5 shadow-none"
          >
            <Plus className="size-3.5" />
            <span>{t('generate')}</span>
          </Button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">{t('cards.total')}</span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.total}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.totalDesc')}</p>
        </div>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">{t('cards.pdf')}</span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.pdf}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.pdfDesc')}</p>
        </div>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">{t('cards.excel')}</span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.excel}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.excelDesc')}</p>
        </div>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">{t('cards.verified')}</span>
            <span className="size-2 rounded-full bg-emerald-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.signed}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.verifiedDesc')}</p>
        </div>
      </div>

      {/* Invoices Table */}
      <DataTable
        columns={columns}
        data={filteredInvoices}
        searchKey="number"
        searchPlaceholder={t('searchPlaceholder')}
        isLoading={isLoading}
        emptyMessage={t('empty')}
        toolbarActions={() => (
          <Select value={formatFilter} onValueChange={setFormatFilter}>
            <SelectTrigger className="h-8 w-[140px] text-xs rounded-md border-border/60">
              <SelectValue placeholder={t('allTypes')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL" className="text-xs">
                {t('allTypes')}
              </SelectItem>
              <SelectItem value="PDF" className="text-xs">
                PDF
              </SelectItem>
              <SelectItem value="EXCEL" className="text-xs">
                Excel
              </SelectItem>
            </SelectContent>
          </Select>
        )}
      />

      {/* Dialogs */}
      <GenerateInvoiceDialog open={generateOpen} onOpenChange={setGenerateOpen} />
      <VerifyInvoiceDialog open={verifyOpen} onOpenChange={setVerifyOpen} />
      <DeliverInvoiceDialog
        open={Boolean(deliverInvoice)}
        onOpenChange={(open) => {
          if (!open) setDeliverInvoice(null);
        }}
        invoice={deliverInvoice}
      />
    </div>
  );
}
