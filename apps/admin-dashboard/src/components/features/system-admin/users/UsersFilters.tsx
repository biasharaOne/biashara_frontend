'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Search, RotateCcw, UserCircle, Store, Shield, CreditCard } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { UserFilters } from '@/hooks/useUsers';
import { useTenants } from '@/hooks/useTenants';
import { usePlans } from '@/hooks/usePlans';

interface UsersFiltersProps {
  filters: UserFilters;
  onFilterChange: (filters: UserFilters) => void;
  onReset: () => void;
}

export function UsersFilters({ filters, onFilterChange, onReset }: UsersFiltersProps) {
  const t = useTranslations('Users.filters');
  const tr = useTranslations('Users.roles');
  
  // Fetch tenants and plans for filters
  const { data: tenantsData } = useTenants({ page: 1 });
  const { plans: plansData } = usePlans({ is_deleted: false });

  return (
    <div className="flex flex-col gap-6 p-6 rounded-2xl border bg-card/50 shadow-sm backdrop-blur-sm">
      {/* Global Keyword Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input 
          placeholder={t('search')} 
          className="pl-11 h-12 bg-background/50 border-muted-foreground/20 rounded-2xl text-base shadow-sm focus:ring-primary/20 transition-all"
          value={filters.search || ''}
          onChange={(e) => onFilterChange({ ...filters, search: e.target.value || undefined, page: 1 })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
        {/* Role Filter */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">
            {t('role')}
          </label>
          <div className="relative">
            <Shield className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground z-10" />
            <Select 
              value={filters.role || 'all'} 
              onValueChange={(val) => onFilterChange({ 
                ...filters, 
                role: (!val || val === 'all') ? undefined : val, 
                page: 1 
              })}
            >
              <SelectTrigger className="w-full h-10 bg-background/50 border-muted-foreground/20 rounded-xl pl-9">
                <SelectValue placeholder={t('role')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="OWNER">{tr('OWNER')}</SelectItem>
                <SelectItem value="ADMIN">{tr('ADMIN')}</SelectItem>
                <SelectItem value="STAFF">{tr('STAFF')}</SelectItem>
                <SelectItem value="CUSTOMER">{tr('CUSTOMER')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Tenant Filter */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">
            {t('tenant')}
          </label>
          <div className="relative">
            <Store className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground z-10" />
            <Select 
              value={filters.tenant_id || 'all'} 
              onValueChange={(val) => onFilterChange({ 
                ...filters, 
                tenant_id: (!val || val === 'all') ? undefined : val, 
                page: 1 
              })}
            >
              <SelectTrigger className="w-full h-10 bg-background/50 border-muted-foreground/20 rounded-xl pl-9">
                <SelectValue placeholder={t('tenant')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Organizations</SelectItem>
                {tenantsData?.results?.map((tenant) => (
                  <SelectItem key={tenant.id} value={tenant.id}>
                    {tenant.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Plan Filter */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">
            {t('plan')}
          </label>
          <div className="relative">
            <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground z-10" />
            <Select 
              value={filters.plan_id || 'all'} 
              onValueChange={(val) => onFilterChange({ 
                ...filters, 
                plan_id: (!val || val === 'all') ? undefined : val, 
                page: 1 
              })}
            >
              <SelectTrigger className="w-full h-10 bg-background/50 border-muted-foreground/20 rounded-xl pl-9">
                <SelectValue placeholder={t('plan')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('allPlans')}</SelectItem>
                {plansData?.map((plan: any) => (
                  <SelectItem key={plan.id} value={plan.id}>
                    {plan.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Status Filter */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">
            {t('status')}
          </label>
          <Select 
            value={filters.is_active === undefined ? 'all' : filters.is_active.toString()} 
            onValueChange={(val) => onFilterChange({ 
              ...filters, 
              is_active: (!val || val === 'all') ? undefined : (val === 'true'), 
              page: 1 
            })}
          >
            <SelectTrigger className="w-full h-10 bg-background/50 border-muted-foreground/20 rounded-xl">
              <SelectValue placeholder={t('status')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="true">{t('activeOnly')}</SelectItem>
              <SelectItem value="false">{t('deactivatedOnly')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Reset Button */}
        <div className="flex justify-end lg:justify-start lg:mb-0.5">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onReset}
            className="h-9 gap-2 text-muted-foreground hover:text-foreground rounded-xl transition-all"
          >
            <RotateCcw className="size-3.5" />
            {t('reset')}
          </Button>
        </div>
      </div>
    </div>
  );
}
