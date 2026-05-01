'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Database, Zap, Layers, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

import { useSystemHealth } from '@/hooks/useSystemHealth';
import { GlobalStatusBanner } from './GlobalStatusBanner';
import { ServiceStatusCard } from './ServiceStatusCard';
import { MetricsCharts } from './MetricsCharts';
import { Button } from '@/components/ui/button';

export function SystemHealthDashboard() {
  const t = useTranslations('SystemHealth');
  const { data, isLoading, isFetching, refetch } = useSystemHealth();

  // Simulated timestamp based on last fetch
  const [lastUpdated, setLastUpdated] = React.useState<Date | null>(null);

  React.useEffect(() => {
    if (data) {
      setLastUpdated(new Date());
    }
  }, [data]);

  const formattedTime = lastUpdated
    ? lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : '--:--:--';

  const services = [
    {
      id: 'database',
      title: t('database'),
      description: t('databaseDesc'),
      icon: Database,
      status: data?.checks.database || 'down',
    },
    {
      id: 'redis',
      title: t('redis'),
      description: t('redisDesc'),
      icon: Zap,
      status: data?.checks.redis || 'down',
    },
    {
      id: 'cache',
      title: t('cache'),
      description: t('cacheDesc'),
      icon: Layers,
      status: data?.checks.cache || 'down',
    },
  ];

  const overallStatus = data?.status || 'degraded';

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 p-6 sm:p-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {t('title')}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('description')}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs text-muted-foreground">
            {t('lastUpdated')}: <strong className="font-medium text-foreground">{formattedTime}</strong>
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="gap-2 rounded-full shadow-sm"
          >
            <RefreshCw className={`size-4 ${isFetching ? 'animate-spin' : ''}`} />
            {t('refresh')}
          </Button>
        </div>
      </div>

      <GlobalStatusBanner status={overallStatus} isLoading={isLoading && !data} />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service, index) => (
          <ServiceStatusCard
            key={service.id}
            index={index}
            id={service.id}
            title={service.title}
            description={service.description}
            icon={service.icon}
            status={service.status as 'up' | 'down'}
          />
        ))}
      </div>

      <MetricsCharts />
    </div>
  );
}
