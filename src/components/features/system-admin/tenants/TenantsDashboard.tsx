'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Store, RefreshCcw, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTenants, TenantFilters } from '@/hooks/useTenants';
import { TenantStats } from './TenantStats';
import { TenantsFilters } from './TenantsFilters';
import { TenantsTable } from './TenantsTable';
import { TenantDetailSheet } from './TenantDetailSheet';
import { Button, buttonVariants } from '@/components/ui/button';
import { Link } from '@/i18n/routing';
import { Tenant } from '@/hooks/useTenants';
import { cn } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';

export function TenantsDashboard() {
  const t = useTranslations('Tenants');
  const searchParams = useSearchParams();
  
  const [filters, setFilters] = React.useState<TenantFilters>({ 
    page: 1,
    search: searchParams.get('search') || undefined,
    uuid: searchParams.get('uuid') || searchParams.get('tenant_id') || undefined,
    plan: searchParams.get('plan') || searchParams.get('plan_id') || undefined
  });
  const [selectedTenant, setSelectedTenant] = React.useState<Tenant | null>(null);
  const [isDetailOpen, setIsDetailOpen] = React.useState(false);

  const { data, isLoading, isFetching, refetch } = useTenants(filters);

  // Derive stats
  const stats = React.useMemo(() => {
    if (!data?.results) return { total: 0, active: 0, suspended: 0, storage: 0 };
    return {
      total: data.count,
      active: data.results.filter(t => t.is_active).length,
      suspended: data.results.filter(t => !t.is_active).length,
      storage: data.results.reduce((acc, t) => acc + t.storage_used_bytes, 0)
    };
  }, [data]);

  const handleReset = () => {
    setFilters({ page: 1 });
  };

  const handleViewDetails = (tenant: Tenant) => {
    setSelectedTenant(tenant);
    setIsDetailOpen(true);
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 p-6 sm:p-10">
      {/* Header */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
            <Store className="size-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              {t('title')}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {t('description')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="gap-2 rounded-full shadow-sm bg-background/50 backdrop-blur-sm"
          >
            <RefreshCcw className={`size-4 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Link 
            href="/system-admin/tenants/new"
            className={cn(
              buttonVariants({ size: 'sm' }),
              "gap-2 rounded-full shadow-lg hover:shadow-primary/20 transition-all px-6"
            )}
          >
            <Plus className="size-4" />
            New Organization
          </Link>
        </div>
      </div>

      {/* Stats */}
      <TenantStats {...stats} />

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <TenantsFilters 
          filters={filters} 
          onFilterChange={setFilters} 
          onReset={handleReset} 
        />
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <TenantsTable 
          tenants={data?.results || []} 
          totalCount={data?.count || 0}
          page={filters.page || 1}
          isLoading={isLoading}
          onViewDetails={handleViewDetails}
          onPageChange={(page) => setFilters({ ...filters, page })}
        />
      </motion.div>

      <TenantDetailSheet 
        tenant={selectedTenant} 
        open={isDetailOpen} 
        onOpenChange={setIsDetailOpen} 
      />
    </div>
  );
}
