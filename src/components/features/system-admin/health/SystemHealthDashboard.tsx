'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Database, Zap, Layers, RefreshCw } from 'lucide-react';
import { useSystemHealth } from '@/hooks/useSystemHealth';
import { GlobalStatusBanner } from './GlobalStatusBanner';
import { ServiceStatusCard } from './ServiceStatusCard';
import { MetricsCharts } from './MetricsCharts';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/shared/PageHeader';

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
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        icon={Database}
        title={t('title')}
        description={t('description')}
        actions={
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground hidden sm:inline">
              {t('lastUpdated')}: <strong className="font-medium text-foreground">{formattedTime}</strong>
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
              className="gap-2"
            >
              <RefreshCw className={`size-4 ${isFetching ? 'animate-spin' : ''}`} />
              {t('refresh')}
            </Button>
          </div>
        }
      />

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
