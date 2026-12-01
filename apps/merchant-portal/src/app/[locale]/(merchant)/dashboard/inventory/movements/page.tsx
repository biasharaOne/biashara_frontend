'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { useMovements } from '@/hooks/useMovements';
import { fetchWarehouses } from '@/api/inventory/warehouses';
import {
  MovementsLedger,
  MovementFlowFilter,
  getMovementDirection,
} from '@/components/features/inventory/movements/MovementsLedger';

export default function MovementsPage() {
  const t = useTranslations('Inventory.Movements');
  const [flowFilter, setFlowFilter] = React.useState<MovementFlowFilter>('ALL');

  const { data: movements = [], isLoading } = useMovements();
  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: fetchWarehouses,
  });

  const metrics = React.useMemo(() => {
    let totalCount = 0;
    let totalInUnits = 0;
    let totalOutUnits = 0;
    let transferCount = 0;

    for (const m of movements) {
      totalCount += 1;
      const qty = Math.abs(Number(m.quantity || 0));
      const dir = getMovementDirection(m);
      if (dir === 'IN') totalInUnits += qty;
      else if (dir === 'OUT') totalOutUnits += qty;
      else transferCount += 1;
    }

    return {
      totalCount,
      totalInUnits,
      totalOutUnits,
      transferCount,
    };
  }, [movements]);

  const toggleFlowCard = (target: 'IN' | 'OUT' | 'TRANSFER') => {
    setFlowFilter((prev) => (prev === target ? 'ALL' : target));
  };

  return (
    <div className="space-y-5">
      {/* Minimalist Page Header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{t('title')}</h1>
        <p className="text-muted-foreground text-xs mt-0.5">{t('description')}</p>
      </div>

      {/* 4 Actionable KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">{t('cards.total')}</span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.totalCount}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.totalDesc')}</p>
        </div>

        <button
          type="button"
          onClick={() => toggleFlowCard('IN')}
          className={`text-left rounded-lg border p-4 bg-card transition-colors ${
            flowFilter === 'IN'
              ? 'border-emerald-500/70 ring-1 ring-emerald-500/30'
              : 'border-border/60 hover:border-border'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">{t('cards.stockIn')}</span>
            <span className="size-2 rounded-full bg-emerald-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            +{metrics.totalInUnits}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.stockInDesc')}</p>
        </button>

        <button
          type="button"
          onClick={() => toggleFlowCard('OUT')}
          className={`text-left rounded-lg border p-4 bg-card transition-colors ${
            flowFilter === 'OUT'
              ? 'border-destructive/70 ring-1 ring-destructive/30'
              : 'border-border/60 hover:border-border'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">{t('cards.stockOut')}</span>
            <span className="size-2 rounded-full bg-destructive" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            -{metrics.totalOutUnits}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.stockOutDesc')}</p>
        </button>

        <button
          type="button"
          onClick={() => toggleFlowCard('TRANSFER')}
          className={`text-left rounded-lg border p-4 bg-card transition-colors ${
            flowFilter === 'TRANSFER'
              ? 'border-blue-500/70 ring-1 ring-blue-500/30'
              : 'border-border/60 hover:border-border'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {t('cards.transfers')}
            </span>
            <span className="size-2 rounded-full bg-blue-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.transferCount}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.transfersDesc')}</p>
        </button>
      </div>

      {/* Unified Movements Ledger */}
      <MovementsLedger
        movements={movements}
        warehouses={warehouses}
        flowFilter={flowFilter}
        isLoading={isLoading}
      />
    </div>
  );
}
