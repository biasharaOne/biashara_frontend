'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Search, LayoutGrid, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

export type PlanStatus = 'all' | 'active' | 'archived'; // all show all of them archived and non archived. actives and inactives

interface PlansControlsProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: PlanStatus;
  onStatusFilterChange: (status: PlanStatus) => void;
  viewMode: 'grid' | 'table';
  onViewModeChange: (mode: 'grid' | 'table') => void;
}

export function PlansControls({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  viewMode,
  onViewModeChange
}: PlansControlsProps) {
  const t = useTranslations('Billing.plans');

  return (
    <div className="flex flex-col lg:flex-row gap-4 items-center justify-between bg-card/50 backdrop-blur-sm border rounded-xl p-2 pr-4 shadow-sm">
      <div className="flex flex-col sm:flex-row items-center w-full lg:w-auto flex-1 gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input 
            placeholder={t('searchPlaceholder')} 
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 border-none bg-transparent focus-visible:ring-0"
          />
        </div>
        <Separator orientation="vertical" className="h-6 hidden sm:block" />
        <div className="flex items-center gap-1 bg-muted/30 p-1 rounded-lg">
          {(['all', 'active', 'archived'] as const).map((s) => (
            <Button
              key={s}
              variant={statusFilter === s ? 'secondary' : 'ghost'}
              size="sm"
              className="h-7 text-xs px-3 capitalize"
              onClick={() => onStatusFilterChange(s)}
            >
              {t(s)}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center bg-muted/50 rounded-lg p-1">
          <Button 
            variant={viewMode === 'grid' ? 'secondary' : 'ghost'} 
            size="sm" 
            className="size-8 p-0"
            onClick={() => onViewModeChange('grid')}
          >
            <LayoutGrid className="size-4" />
          </Button>
          <Button 
            variant={viewMode === 'table' ? 'secondary' : 'ghost'} 
            size="sm" 
            className="size-8 p-0"
            onClick={() => onViewModeChange('table')}
          >
            <List className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
