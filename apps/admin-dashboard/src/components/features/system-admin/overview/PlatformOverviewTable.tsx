'use client';

import * as React from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Columns,
  Plus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import type { PlatformTopTenant } from '@/hooks/usePlatformAnalytics';
import type { UpgradeRequest } from '@/hooks/useSubscriptions';

export interface OverviewTenantRow {
  id: string;
  name: string;
  subdomain?: string;
  is_active?: boolean;
  subscription?: {
    plan_name?: string;
    status?: string;
  } | null;
  storage_used_bytes?: number;
  created_at?: string;
}

interface PlatformOverviewTableProps {
  tenants: OverviewTenantRow[];
  topTenants: PlatformTopTenant[];
  upgradeRequests: UpgradeRequest[];
  currency: string;
}

type TabKey = 'merchants' | 'upgrades' | 'top';

export function PlatformOverviewTable({
  tenants,
  topTenants,
  upgradeRequests,
  currency,
}: PlatformOverviewTableProps) {
  const [tab, setTab] = React.useState<TabKey>('merchants');
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(5);
  const [cols, setCols] = React.useState({
    type: true,
    status: true,
    metric: true,
    secondary: true,
  });

  React.useEffect(() => {
    setPage(1);
  }, [tab, pageSize]);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      maximumFractionDigits: 0,
    }).format(val);

  const rows = React.useMemo(() => {
    if (tab === 'top') {
      return topTenants.map((t) => ({
        id: t.id,
        title: t.name,
        subtitle: t.subdomain,
        type: 'Top Merchant',
        status: 'Active',
        statusTone: 'success' as const,
        metricLabel: formatCurrency(t.revenue),
        secondaryLabel: `${t.orders_count} orders`,
        href: '/system-admin/tenants',
      }));
    }
    if (tab === 'upgrades') {
      return upgradeRequests.map((req) => ({
        id: req.id,
        title: req.tenant?.name || 'Merchant',
        subtitle: req.plan_detail?.name || 'Plan Upgrade',
        type: 'Plan Upgrade',
        status: req.status || 'PENDING',
        statusTone: req.status === 'APPROVED' ? ('success' as const) : ('pending' as const),
        metricLabel: req.plan_detail?.name || '—',
        secondaryLabel: req.created_at
          ? new Date(req.created_at).toLocaleDateString()
          : '—',
        href: '/system-admin/billing/subscriptions',
      }));
    }
    return tenants.map((t) => ({
      id: t.id,
      title: t.name,
      subtitle: t.subdomain || '',
      type: t.subscription?.plan_name || 'Standard',
      status: t.is_active === false ? 'Suspended' : 'Active',
      statusTone: t.is_active === false ? ('muted' as const) : ('success' as const),
      metricLabel: `${((t.storage_used_bytes || 0) / (1024 * 1024)).toFixed(1)} MB`,
      secondaryLabel: t.created_at
        ? new Date(t.created_at).toLocaleDateString()
        : '—',
      href: '/system-admin/tenants',
    }));
  }, [tab, tenants, topTenants, upgradeRequests]);

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize);

  const tabs: Array<{ key: TabKey; label: string; count?: number }> = [
    { key: 'merchants', label: 'Merchants', count: tenants.length },
    { key: 'upgrades', label: 'Upgrade Requests', count: upgradeRequests.length },
    { key: 'top', label: 'Top Performers', count: topTenants.length },
  ];

  return (
    <section className="space-y-4">
      {/* Toolbar matching Reference Image 2 */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex w-fit items-center gap-1 rounded-lg border border-border/70 bg-muted/40 p-1">
          {tabs.map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                  active
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <span>{item.label}</span>
                {typeof item.count === 'number' && (
                  <span className="rounded-full bg-muted px-1.5 py-0.2 text-[10px] font-medium tabular-nums text-muted-foreground">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                <Columns className="size-3.5" />
                Customize Columns
                <ChevronDown className="size-3 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuCheckboxItem
                checked={cols.type}
                onCheckedChange={(v) => setCols((c) => ({ ...c, type: Boolean(v) }))}
              >
                Plan / Type
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={cols.status}
                onCheckedChange={(v) => setCols((c) => ({ ...c, status: Boolean(v) }))}
              >
                Status
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={cols.metric}
                onCheckedChange={(v) => setCols((c) => ({ ...c, metric: Boolean(v) }))}
              >
                Primary Metric
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={cols.secondary}
                onCheckedChange={(v) => setCols((c) => ({ ...c, secondary: Boolean(v) }))}
              >
                Activity / Date
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link href="/system-admin/tenants">
            <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
              <Plus className="size-3.5" />
              Manage Merchants
            </Button>
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border/80 bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border/70 bg-muted/40 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Organization</th>
                {cols.type && <th className="px-4 py-3 font-medium">Plan / Type</th>}
                {cols.status && <th className="px-4 py-3 font-medium">Status</th>}
                {cols.metric && (
                  <th className="px-4 py-3 text-right font-medium">
                    {tab === 'top' ? 'Revenue' : tab === 'upgrades' ? 'Target Plan' : 'Storage'}
                  </th>
                )}
                {cols.secondary && (
                  <th className="px-4 py-3 text-right font-medium">
                    {tab === 'top' ? 'Orders' : 'Created'}
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {pagedRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                    No records found in this view.
                  </td>
                </tr>
              ) : (
                pagedRows.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={row.href}
                        className="font-medium text-foreground hover:underline"
                      >
                        {row.title}
                      </Link>
                      {row.subtitle ? (
                        <p className="text-[11px] text-muted-foreground">{row.subtitle}</p>
                      ) : null}
                    </td>
                    {cols.type && (
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center rounded-md border border-border/70 bg-background/60 px-2 py-0.5 text-[11px] text-muted-foreground">
                          {row.type}
                        </span>
                      </td>
                    )}
                    {cols.status && (
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-2 py-0.5 text-[11px] text-foreground">
                          <span
                            className={cn(
                              'size-1.5 rounded-full',
                              row.statusTone === 'success'
                                ? 'bg-emerald-500'
                                : row.statusTone === 'pending'
                                  ? 'bg-amber-500'
                                  : 'bg-muted-foreground',
                            )}
                          />
                          {row.status}
                        </span>
                      </td>
                    )}
                    {cols.metric && (
                      <td className="px-4 py-3 text-right font-mono font-medium tabular-nums text-foreground">
                        {row.metricLabel}
                      </td>
                    )}
                    {cols.secondary && (
                      <td className="px-4 py-3 text-right text-muted-foreground tabular-nums">
                        {row.secondaryLabel}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col items-center justify-between gap-3 text-xs text-muted-foreground sm:flex-row">
        <div>
          Showing {pagedRows.length} of {rows.length} record(s)
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span>Rows per page</span>
            <Select
              value={String(pageSize)}
              onValueChange={(v) => setPageSize(Number(v))}
            >
              <SelectTrigger className="h-7 w-16 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <span className="tabular-nums">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="size-7"
              onClick={() => setPage(1)}
              disabled={safePage <= 1}
              aria-label="First page"
            >
              <ChevronsLeft className="size-3.5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-7"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              aria-label="Previous page"
            >
              <ChevronLeft className="size-3.5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-7"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              aria-label="Next page"
            >
              <ChevronRight className="size-3.5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-7"
              onClick={() => setPage(totalPages)}
              disabled={safePage >= totalPages}
              aria-label="Last page"
            >
              <ChevronsRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
