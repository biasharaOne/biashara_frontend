'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { 
  MoreHorizontal, 
  CheckCircle2, 
  Ban, 
  ShieldCheck, 
  History, 
  ExternalLink,
  Unlock,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { format } from 'date-fns';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Subscription, useSubscriptionActions } from '@/hooks/useSubscriptions';
import { Skeleton } from '@/components/ui/skeleton';
import { ManualValidationDialog } from '@/components/features/system-admin/billing/subscriptions/ManualValidationDialog';
import { PaymentHistorySheet } from '@/components/features/system-admin/billing/subscriptions/PaymentHistorySheet';
import { SubscriptionDetailSheet } from '@/components/features/system-admin/billing/subscriptions/SubscriptionDetailSheet';

interface SubscriptionTableProps {
  subscriptions: Subscription[];
  isLoading: boolean;
  page: number;
  totalCount: number;
  onPageChange: (page: number) => void;
}

export function SubscriptionTable({ 
  subscriptions, 
  isLoading, 
  page, 
  totalCount, 
  onPageChange 
}: SubscriptionTableProps) {
  const t = useTranslations('Subscriptions');
  const { toggleBlock } = useSubscriptionActions();
  const [validatingSub, setValidatingSub] = React.useState<Subscription | null>(null);
  const [historySub, setHistorySub] = React.useState<Subscription | null>(null);
  const [detailSub, setDetailSub] = React.useState<Subscription | null>(null);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <Badge variant="outline" className="bg-emerald-500/5 text-emerald-500 border-emerald-500/20 gap-1"><CheckCircle2 className="size-3" /> {t(`status.${status}`)}</Badge>;
      case 'TRIALING':
        return <Badge variant="outline" className="bg-blue-500/5 text-blue-500 border-blue-500/20 gap-1">{t(`status.${status}`)}</Badge>;
      case 'PAST_DUE':
        return <Badge variant="outline" className="bg-orange-500/5 text-orange-500 border-orange-500/20 gap-1">{t(`status.${status}`)}</Badge>;
      case 'SUSPENDED':
        return <Badge variant="destructive" className="gap-1"><Ban className="size-3" /> {t(`status.${status}`)}</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden">
        <div className="p-8 space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const hasNextPage = page * 10 < totalCount;

  return (
    <div className="rounded-2xl border bg-card/50 backdrop-blur-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-muted/30">
          <TableRow className="hover:bg-transparent border-muted-foreground/10">
            <TableHead className="font-bold py-4">{t('table.tenant')}</TableHead>
            <TableHead className="font-bold">{t('table.plan')}</TableHead>
            <TableHead className="font-bold">{t('table.status')}</TableHead>
            <TableHead className="font-bold">{t('table.expiry')}</TableHead>
            <TableHead className="text-right font-bold pr-6">{t('table.actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {subscriptions.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                No active subscriptions found.
              </TableCell>
            </TableRow>
          ) : (
            subscriptions.map((sub) => (
              <TableRow key={sub.id} className="group hover:bg-muted/30 border-muted-foreground/10 transition-colors">
                <TableCell className="py-4">
                  <div className="flex flex-col">
                    <span className="font-semibold text-foreground">{sub.tenant?.name || 'Unknown Tenant'}</span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest">{sub.tenant?.subdomain || '---'}.boutika.com</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{sub.plan?.name || '--'}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {sub.is_blocked ? (
                      <Badge variant="destructive" className="gap-1">
                        <Ban className="size-3" />
                        {t('status.SUSPENDED')}
                      </Badge>
                    ) : (
                      getStatusBadge(sub.status)
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">
                      {sub.current_period_end ? format(new Date(sub.current_period_end), 'MMM dd, yyyy') : '--'}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {sub.current_period_end ? format(new Date(sub.current_period_end), 'HH:mm') : ''}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right pr-6">
                  <DropdownMenu>
                    <DropdownMenuTrigger render={
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-background/80 rounded-full">
                        <MoreHorizontal className="size-4" />
                      </Button>
                    } />
                    <DropdownMenuContent align="end" className="w-48 rounded-xl p-2 bg-popover/90 backdrop-blur-md border-muted-foreground/10">
                      <DropdownMenuLabel className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest px-2 py-1.5">
                        Administration
                      </DropdownMenuLabel>
                      <DropdownMenuItem 
                        onClick={() => setDetailSub(sub)}
                        className="rounded-lg gap-2 cursor-pointer"
                      >
                        <ExternalLink className="size-4 text-blue-500" />
                        {t('actions.viewDetails')}
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => setValidatingSub(sub)}
                        disabled={sub.plan?.slug === 'free'}
                        className="rounded-lg gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ShieldCheck className="size-4 text-emerald-500" />
                        {t('actions.validate')}
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => toggleBlock(sub.id)}
                        className="rounded-lg gap-2 cursor-pointer"
                      >
                        {sub.is_blocked ? (
                          <>
                            <Unlock className="size-4 text-blue-500" />
                            {t('actions.unblock')}
                          </>
                        ) : (
                          <>
                            <Ban className="size-4 text-destructive" />
                            {t('actions.block')}
                          </>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-muted-foreground/10" />
                      <DropdownMenuItem 
                        onClick={() => setHistorySub(sub)}
                        className="rounded-lg gap-2 cursor-pointer"
                      >
                        <History className="size-4 text-muted-foreground" />
                        {t('actions.history')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <ManualValidationDialog 
        subscription={validatingSub} 
        open={!!validatingSub} 
        onOpenChange={(open) => !open && setValidatingSub(null)} 
      />

      <PaymentHistorySheet 
        subscription={historySub}
        open={!!historySub}
        onOpenChange={(open) => !open && setHistorySub(null)}
      />

      <SubscriptionDetailSheet 
        subscription={detailSub}
        open={!!detailSub}
        onOpenChange={(open) => !open && setDetailSub(null)}
        onValidate={(sub) => {
          setDetailSub(null);
          setValidatingSub(sub);
        }}
        onHistory={(sub) => {
          setDetailSub(null);
          setHistorySub(sub);
        }}
      />

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-muted-foreground/10 bg-muted/20">
        <p className="text-xs text-muted-foreground order-2 sm:order-1 text-center sm:text-left">
          Showing <strong>{subscriptions.length}</strong> of <strong>{totalCount}</strong> subscriptions
        </p>
        <div className="flex items-center gap-2 order-1 sm:order-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={page === 1}
            className="h-8 w-8 rounded-full shadow-sm bg-background/50"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <div className="bg-background/50 px-4 py-1 rounded-full border border-muted-foreground/10">
            <span className="text-[10px] font-bold uppercase tracking-wider">Page {page}</span>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => onPageChange(page + 1)}
            disabled={!hasNextPage}
            className="h-8 w-8 rounded-full shadow-sm bg-background/50"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
