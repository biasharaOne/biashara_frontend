'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Search, Filter, RotateCcw, Fingerprint, Store } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TenantFilters } from '@/hooks/useTenants';

interface TenantsFiltersProps {
  filters: TenantFilters;
  onFilterChange: (filters: TenantFilters) => void;
  onReset: () => void;
}

export function TenantsFilters({ filters, onFilterChange, onReset }: TenantsFiltersProps) {
  const t = useTranslations('Tenants.filters');

  return (
    <div className="flex flex-col gap-6 p-6 rounded-2xl border bg-card/50 shadow-sm backdrop-blur-sm">
      {/* Global Keyword Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input 
          placeholder="Global search (Name, Subdomain, Email...)" 
          className="pl-11 h-12 bg-background/50 border-muted-foreground/20 rounded-2xl text-base shadow-sm focus:ring-primary/20 transition-all"
          value={filters.search || ''}
          onChange={(e) => onFilterChange({ ...filters, search: e.target.value || undefined, page: 1 })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        {/* Name Search */}
        <div className="sm:col-span-2 lg:col-span-1 space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">
            Organization Name
          </label>
          <div className="relative">
            <Store className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input 
              placeholder="Acme Corp" 
              className="pl-9 h-10 bg-background/50 border-muted-foreground/20 rounded-xl text-[11px]"
              value={filters.name || ''}
              onChange={(e) => onFilterChange({ ...filters, name: e.target.value || undefined, page: 1 })}
            />
          </div>
        </div>

        {/* UUID Search */}
        <div className="sm:col-span-2 lg:col-span-1 space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">
            Organization UUID
          </label>
          <div className="relative">
            <Fingerprint className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input 
              placeholder="UUID" 
              className="pl-9 h-10 bg-background/50 border-muted-foreground/20 rounded-xl text-[11px]"
              value={filters.uuid || ''}
              onChange={(e) => onFilterChange({ ...filters, uuid: e.target.value || undefined, page: 1 })}
            />
          </div>
        </div>

        {/* Status */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">
            {(t('status') as string) || undefined}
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
              <SelectValue placeholder={(t('status') as string) || undefined} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="true">{(t('activeOnly') as string) || undefined}</SelectItem>
              <SelectItem value="false">{(t('suspendedOnly') as string) || undefined}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Plan */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">
            {(t('plan') as string) || undefined}
          </label>
          <Select 
            value={filters.plan || 'all'} 
            onValueChange={(val) => onFilterChange({ 
              ...filters, 
              plan: (!val || val === 'all') ? undefined : (val as string), 
              page: 1 
            })}
          >
            <SelectTrigger className="w-full h-10 bg-background/50 border-muted-foreground/20 rounded-xl">
              <SelectValue placeholder={(t('plan') as string) || undefined} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Plans</SelectItem>
              <SelectItem value="free">Free</SelectItem>
              <SelectItem value="pro">Pro</SelectItem>
              <SelectItem value="basic">Basic</SelectItem>
              <SelectItem value="premium">Premium</SelectItem>
              <SelectItem value="enterprise">Enterprise</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-muted/50">
        <p className="text-[10px] text-muted-foreground italic">
          Tip: You can search by organization name or subdomain.
        </p>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onReset}
          className="h-8 gap-2 text-muted-foreground hover:text-foreground rounded-full"
        >
          <RotateCcw className="size-3" />
          {(t('reset') as string) || undefined}
        </Button>
      </div>
    </div>
  );
}
