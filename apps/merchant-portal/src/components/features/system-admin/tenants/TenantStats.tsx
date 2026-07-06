'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Store, CheckCircle2, AlertCircle, Database } from 'lucide-react';
import { MetricCard } from '@/components/shared/MetricCard';

interface TenantStatsProps {
  total: number;
  active: number;
  suspended: number;
  storage: number; // in bytes
}

export function TenantStats({ total, active, suspended, storage }: TenantStatsProps) {
  const t = useTranslations('Tenants.stats');

  const formatStorage = (bytes: number) => {
    const gb = bytes / (1024 * 1024 * 1024);
    if (gb >= 1) return `${gb.toFixed(2)} GB`;
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(0)} MB`;
  };

  const stats = [
    {
      label: t('total'),
      value: total,
      icon: Store,
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-50 dark:bg-blue-950/30',
    },
    {
      label: t('active'),
      value: active,
      icon: CheckCircle2,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    },
    {
      label: t('suspended'),
      value: suspended,
      icon: AlertCircle,
      color: 'text-orange-600 dark:text-orange-400',
      bg: 'bg-orange-50 dark:bg-orange-950/30',
    },
    {
      label: t('storage'),
      value: formatStorage(storage),
      icon: Database,
      color: 'text-purple-600 dark:text-purple-400',
      bg: 'bg-purple-50 dark:bg-purple-950/30',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, i) => (
        <MetricCard
          key={stat.label}
          icon={stat.icon}
          label={stat.label}
          value={stat.value}
          color={stat.color}
          bg={stat.bg}
          index={i}
        />
      ))}
    </div>
  );
}
