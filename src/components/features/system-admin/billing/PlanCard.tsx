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
  EyeOff,
  Users,
  Package,
  Settings2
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
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { SubscriptionPlan } from '@/api/plans';
import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils';

interface PlanCardProps {
  plan: SubscriptionPlan;
  onArchive: (plan: SubscriptionPlan) => void;
  onRestore: (plan: SubscriptionPlan) => void;
  isArchived: boolean;
}

export function PlanCard({ 
  plan, 
  onArchive, 
  onRestore,
  isArchived
}: PlanCardProps) {
  const t = useTranslations('Billing.plans');

  return (
    <Card className="group relative overflow-hidden border-muted/50 bg-card/50 backdrop-blur-md hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5">
      {/* Visual Accent */}
      <div className={cn(
        "absolute top-0 left-0 w-full h-1.5 transition-all duration-300",
        plan.is_active ? "bg-primary" : "bg-muted"
      )} />

      <CardHeader className="pb-4">
        <div className="flex justify-between items-start">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-xl font-bold tracking-tight">{plan.name}</CardTitle>
              {!plan.is_public && <EyeOff className="size-3.5 text-muted-foreground" />}
            </div>
            <code className="text-[10px] font-mono bg-muted px-1.5 py-0.5 rounded w-fit text-muted-foreground">
              {plan.slug}
            </code>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger render={
              <Button variant="ghost" size="sm" className="size-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreVertical className="size-4" />
              </Button>
            } />
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel>{t('actions')}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="gap-2" render={<Link href={`/system-admin/billing/plans/${plan.id}`} className="flex items-center gap-2 w-full" />}>
                  <Eye className="size-4" />
                  {t('viewPlan')}
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2" render={<Link href={`/system-admin/billing/plans/${plan.id}/edit`} className="flex items-center gap-2 w-full" />}>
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
                {isArchived ? (
                  <DropdownMenuItem className="gap-2" onClick={() => onRestore(plan)}>
                    <RotateCcw className="size-4" />
                    {t('restorePlan')}
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem 
                    className={cn("gap-2 text-destructive focus:text-destructive", plan.slug === 'free' && "opacity-50 cursor-not-allowed")} 
                    onClick={() => plan.slug !== 'free' && onArchive(plan)}
                    disabled={plan.slug === 'free'}
                  >
                    <Archive className="size-4" />
                    {plan.slug === 'free' ? "Free Plan (Protected)" : t('archivePlan')}
                  </DropdownMenuItem>
                )}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <CardDescription className="line-clamp-2 mt-2 min-h-[2.5rem]">
          {plan.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold font-display">{plan.price_monthly}</span>
          <span className="text-muted-foreground text-sm font-medium">{plan.currency} / {t('month')}</span>
        </div>

        <Separator className="bg-muted/50" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-primary/5 flex items-center justify-center">
              <Users className="size-4 text-primary/70" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">{t('maxUsers')}</span>
              <span className="text-sm font-semibold">{plan.quotas.max_users}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-primary/5 flex items-center justify-center">
              <Package className="size-4 text-primary/70" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">{t('products')}</span>
              <span className="text-sm font-semibold">{plan.quotas.max_products}</span>
            </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="pt-2">
        <div className="w-full flex items-center justify-between bg-muted/30 rounded-lg px-3 py-2 border border-muted/50">
          <div className="flex items-center gap-2">
            <Settings2 className="size-3.5 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">
              {plan.active_subscriptions_count} {t('activeSubscribers')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={plan.is_active ? "outline" : "secondary"} className="text-[10px] font-bold h-5 px-1.5 border-primary/20 text-primary">
              {plan.is_active ? t('active') : t('inactive')}
            </Badge>
            {isArchived && (
              <Badge variant="destructive" className="text-[10px] font-bold h-5 px-1.5 border-destructive/20 text-destructive">
                {t('archived')}
              </Badge>
            )}
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
