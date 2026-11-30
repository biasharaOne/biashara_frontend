'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Database, Filter, Search } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useStocks } from '@/hooks/useStocks';
import { StockOverview } from '@/components/features/inventory/stock/StockOverview';

export default function StockPage() {
  const t = useTranslations('Inventory.Stock');
  
  const [searchQuery, setSearchQuery] = React.useState('');
  // const [debouncedSearch, setDebouncedSearch] = React.useState('');

  const { data: stocks = [], isLoading } = useStocks();

  // In a real app we'd pass debouncedSearch to useStocks if the backend supports text search on stocks.
  // For now, we'll just filter client side for demo purposes if it's small, or rely on variant IDs.
  const filteredStocks = React.useMemo(() => {
    if (!searchQuery) return stocks;
    const lowerQuery = searchQuery.toLowerCase();
    return stocks.filter(s => {
      const name = s.variant_details?.sku || s.variant || '';
      return name.toLowerCase().includes(lowerQuery);
    });
  }, [stocks, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">{t('title')}</h1>
          <p className="text-muted-foreground text-xs mt-0.5">{t('description')}</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-card p-1.5 rounded-lg border border-border/60 shadow-none">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search SKUs or variants..."
            className="pl-8 h-8 text-xs border-0 shadow-none bg-transparent focus-visible:ring-0"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button variant="outline" size="sm" className="w-full sm:w-auto h-7.5 rounded-md text-xs border-border/60">
            <Filter className="mr-1.5 size-3" />
            Filters
          </Button>
        </div>
      </div>

      <div className="min-h-[400px]">
        {isLoading ? (
          <div className="flex h-[400px] items-center justify-center rounded-lg border border-border/60 bg-card">
            <div className="size-6 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
          </div>
        ) : (
          <StockOverview stocks={filteredStocks} />
        )}
      </div>
    </div>
  );
}
