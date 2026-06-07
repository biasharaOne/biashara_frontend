'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { 
  MoreVertical, 
  Eye, 
  Edit2, 
  Archive, 
  RotateCcw, 
  ExternalLink,
  CreditCard
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SubscriptionPlan } from '@/api/plans';
import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import { PlanStatus } from './PlansControls';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';

interface PlansTableProps {
  plans: SubscriptionPlan[];
  statusFilter: PlanStatus;
  onArchive: (plan: SubscriptionPlan) => void;
  onRestore: (plan: SubscriptionPlan) => void;
}

export function PlansTable({ 
  plans, 
  statusFilter, 
  onArchive, 
  onRestore 
}: PlansTableProps) {
  const t = useTranslations('Billing.plans');

  return (
    <div className="border rounded-xl bg-card overflow-hidden shadow-sm">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('form.name')}</TableHead>
            <TableHead>{t('form.priceMonthly')}</TableHead>
            <TableHead>{t('maxUsers')}</TableHead>
            <TableHead>{t('products')}</TableHead>
            <TableHead>{t('activeSubscribers')}</TableHead>
            <TableHead>{t('status')}</TableHead>
            <TableHead className="text-right">{t('actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {plans.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="p-0">
                <EmptyState
                  icon={CreditCard}
                  title="No plans found"
                  description="Try adjusting your filters or create a new plan."
                />
              </TableCell>
            </TableRow>
          ) : (
            plans.map((plan: SubscriptionPlan) => (
              <TableRow key={plan.id}>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-semibold">{plan.name}</span>
                    <span className="text-[10px] text-muted-foreground font-mono">{plan.slug}</span>
                  </div>
                </TableCell>
                <TableCell>
                  {plan.price_monthly} {plan.currency}
                </TableCell>
                <TableCell>{plan.quotas.max_users}</TableCell>
                <TableCell>{plan.quotas.max_products}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className="rounded-full">
                    {plan.active_subscriptions_count}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <StatusBadge 
                      status={plan.is_active ? 'ACTIVE' : 'INACTIVE'} 
                      label={plan.is_active ? t('active') : t('inactive')} 
                    />
                    {plan.is_deleted && (
                      <StatusBadge status="ARCHIVED" label={t('archived')} />
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger render={
                      <Button variant="ghost" size="sm" className="size-8 p-0">
                        <MoreVertical className="size-4" />
                      </Button>
                    } />
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>{t('actions')}</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem render={<Link href={`/system-admin/billing/plans/${plan.id}`} className="flex items-center gap-2 w-full" />}>
                        <Eye className="size-4" />
                        {t('viewPlan')}
                      </DropdownMenuItem>
                      <DropdownMenuItem render={<Link href={`/system-admin/billing/plans/${plan.id}/edit`} className="flex items-center gap-2 w-full" />}>
                        <Edit2 className="size-4" />
                        {t('editPlan')}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem render={
                        <Link href={`/system-admin/tenants?plan=${plan.slug}`} className="flex items-center gap-2">
                          <ExternalLink className="size-4" />
                          {t('viewTenants')}
                        </Link>
                      } />
                      <DropdownMenuItem render={
                        <Link href={`/system-admin/users?plan_id=${plan.id}`} className="flex items-center gap-2">
                          <ExternalLink className="size-4" />
                          {t('viewUsers')}
                        </Link>
                      } />
                      <DropdownMenuSeparator />
                      {(plan.is_deleted || statusFilter === 'archived') ? (
                        <DropdownMenuItem onClick={() => onRestore(plan)}>
                          <RotateCcw className="size-4 mr-2" />
                          {t('restorePlan')}
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem 
                          className={cn("text-destructive", plan.slug === 'free' && "opacity-50 cursor-not-allowed")} 
                          onClick={() => plan.slug !== 'free' && onArchive(plan)}
                          disabled={plan.slug === 'free'}
                        >
                          <Archive className="size-4 mr-2" />
                          {plan.slug === 'free' ? "Free Plan (Protected)" : t('archivePlan')}
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
