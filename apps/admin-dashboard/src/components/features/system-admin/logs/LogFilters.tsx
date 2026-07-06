'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Search, RotateCcw, Filter, Calendar as CalendarIcon, User, Fingerprint, Store } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { AuditLogFilters } from '@/hooks/useAuditLogs';
import { cn } from '@/lib/utils';

interface LogFiltersProps {
  filters: AuditLogFilters;
  onFilterChange: (filters: AuditLogFilters) => void;
  onReset: () => void;
}

export function LogFilters({ filters, onFilterChange, onReset }: LogFiltersProps) {
  const t = useTranslations('AuditLogs.filters');

  return (
    <div className="space-y-6">
      {/* Global Keyword Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input 
          placeholder="Global search (Emails, Tenants, Changes...)" 
          className="pl-11 h-12 bg-background/50 border-muted-foreground/20 rounded-2xl text-base shadow-sm focus:ring-primary/20 transition-all"
          value={filters.search || ''}
          onChange={(e) => onFilterChange({ ...filters, search: e.target.value || undefined, page: 1 } as AuditLogFilters)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
        {/* Severity */}
        <div className="lg:col-span-2 space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">
            {t('severity')}
          </label>
          <Select 
            value={filters.severity || 'all'} 
            onValueChange={(val) => onFilterChange({ ...filters, severity: val === 'all' ? undefined : val, page: 1 } as AuditLogFilters)}
          >
            <SelectTrigger className="w-full h-10 bg-background/50 border-muted-foreground/20 rounded-xl">
              <SelectValue placeholder={t('severity')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severities</SelectItem>
              <SelectItem value="INFO">Info</SelectItem>
              <SelectItem value="WARNING">Warning</SelectItem>
              <SelectItem value="CRITICAL">Critical</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Category */}
        <div className="lg:col-span-2 space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">
            {t('category')}
          </label>
          <Select 
            value={filters.category || 'all'} 
            onValueChange={(val) => onFilterChange({ ...filters, category: val === 'all' ? undefined : val, page: 1 } as AuditLogFilters)}
          >
            <SelectTrigger className="w-full h-10 bg-background/50 border-muted-foreground/20 rounded-xl">
              <SelectValue placeholder={t('category')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="security">Security</SelectItem>
              <SelectItem value="finance">Finance</SelectItem>
              <SelectItem value="inventory">Inventory</SelectItem>
              <SelectItem value="tenants">Tenants</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Action */}
        <div className="lg:col-span-2 space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">
            {t('action')}
          </label>
          <Select 
            value={filters.action || 'all'} 
            onValueChange={(val) => onFilterChange({ ...filters, action: val === 'all' ? undefined : val, page: 1 } as AuditLogFilters)}
          >
            <SelectTrigger className="w-full h-10 bg-background/50 border-muted-foreground/20 rounded-xl">
              <SelectValue placeholder={t('action')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              <SelectItem value="CREATE">Create</SelectItem>
              <SelectItem value="UPDATE">Update</SelectItem>
              <SelectItem value="DELETE">Delete</SelectItem>
              <SelectItem value="LOGIN">Login</SelectItem>
              <SelectItem value="PERMISSIONS">Permissions</SelectItem>
              <SelectItem value="ACCOUNT_LOCKED">Lockout</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Operator Email */}
        <div className="lg:col-span-2 space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">
            Operator Email
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input 
              placeholder="admin@biashara.com" 
              className="pl-9 h-10 bg-background/50 border-muted-foreground/20 rounded-xl text-[11px]"
              value={filters.user_email || ''}
              onChange={(e) => onFilterChange({ ...filters, user_email: e.target.value || undefined, page: 1 } as AuditLogFilters)}
            />
          </div>
        </div>

        {/* Operator ID */}
        <div className="lg:col-span-2 space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">
            Operator UUID
          </label>
          <div className="relative">
            <Fingerprint className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input 
              placeholder="UUID" 
              className="pl-9 h-10 bg-background/50 border-muted-foreground/20 rounded-xl text-[11px]"
              value={filters.user_id || ''}
              onChange={(e) => onFilterChange({ ...filters, user_id: e.target.value || undefined, page: 1 } as AuditLogFilters)}
            />
          </div>
        </div>

        {/* Tenant ID */}
        <div className="lg:col-span-2 space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">
            Tenant UUID
          </label>
          <div className="relative">
            <Store className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input 
              placeholder="Tenant ID" 
              className="pl-9 h-10 bg-background/50 border-muted-foreground/20 rounded-xl text-[11px]"
              value={filters.tenant_id || ''}
              onChange={(e) => onFilterChange({ ...filters, tenant_id: e.target.value || undefined, page: 1 } as AuditLogFilters)}
            />
          </div>
        </div>

        {/* Date Range */}
        <div className="lg:col-span-2 space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">
            {t('dateRange')}
          </label>
          <div className="flex gap-2">
            <Popover>
              <PopoverTrigger 
                render={
                  <Button
                    variant="outline"
                    className={cn(
                      "flex-1 justify-start text-left font-normal h-10 rounded-xl bg-background/50 border-muted-foreground/20 text-[11px]",
                      !filters.date_from && "text-muted-foreground"
                    )}
                  >
                    {filters.date_from ? format(new Date(filters.date_from), "MMM dd") : "From"}
                  </Button>
                }
              />
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={filters.date_from ? new Date(filters.date_from) : undefined}
                  onSelect={(date) => onFilterChange({ ...filters, date_from: date ? format(date, 'yyyy-MM-dd') : undefined, page: 1 } as AuditLogFilters)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>

            <Popover>
              <PopoverTrigger 
                render={
                  <Button
                    variant="outline"
                    className={cn(
                      "flex-1 justify-start text-left font-normal h-10 rounded-xl bg-background/50 border-muted-foreground/20 text-[11px]",
                      !filters.date_to && "text-muted-foreground"
                    )}
                  >
                    {filters.date_to ? format(new Date(filters.date_to), "MMM dd") : "To"}
                  </Button>
                }
              />
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={filters.date_to ? new Date(filters.date_to) : undefined}
                  onSelect={(date) => onFilterChange({ ...filters, date_to: date ? format(date, 'yyyy-MM-dd') : undefined, page: 1 } as AuditLogFilters)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-muted/50">
        <p className="text-[10px] text-muted-foreground italic">
          Tip: Use advanced filters to narrow down security forensics.
        </p>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onReset}
          className="h-8 gap-2 text-muted-foreground hover:text-foreground rounded-full"
        >
          <RotateCcw className="size-3" />
          {t('reset')}
        </Button>
      </div>
    </div>
  );
}
