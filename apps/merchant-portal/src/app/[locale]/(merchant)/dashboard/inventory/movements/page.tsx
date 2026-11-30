'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Activity, Download, Filter } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { useMovements } from '@/hooks/useMovements';
import { MovementsLedger } from '@/components/features/inventory/movements/MovementsLedger';

export default function MovementsPage() {
  const t = useTranslations('Inventory.Movements');
  
  const { data: movements = [], isLoading } = useMovements();

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 max-w-7xl mx-auto">
      <PageHeader
        title={t('title')}
        description={t('description')}
        icon={Activity}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-full shadow-sm">
              <Filter className="mr-2 h-4 w-4" />
              Filter
            </Button>
            <Button variant="secondary" size="sm" className="h-8 rounded-md text-xs font-medium border border-border/60">
              <Download className="mr-1.5 size-3.5" />
              Export
            </Button>
          </div>
        }
      />

      <div className="min-h-[400px] mt-6">
        {isLoading ? (
          <div className="flex h-[400px] items-center justify-center rounded-lg border border-border/60 bg-card">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/30 border-t-primary" />
          </div>
        ) : (
          <MovementsLedger movements={movements} />
        )}
      </div>
    </div>
  );
}
