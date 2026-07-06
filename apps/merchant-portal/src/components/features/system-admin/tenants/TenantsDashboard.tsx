'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Store, RefreshCcw, Plus } from 'lucide-react';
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
import { PageHeader } from '@/components/shared/PageHeader';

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
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        icon={Store}
        title={t('title')}
        description={t('description')}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
              className="gap-2"
            >
              <RefreshCcw className={`size-4 ${isFetching ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Link
              href="/system-admin/tenants/new"
              className={cn(buttonVariants({ size: 'sm' }), 'gap-2')}
            >
              <Plus className="size-4" />
              New Organization
            </Link>
          </>
        }
      />

      {/* Stats */}
      <TenantStats {...stats} />

      {/* Filters */}
      <TenantsFilters 
        filters={filters} 
        onFilterChange={setFilters} 
        onReset={handleReset} 
      />

      {/* Table */}
      <TenantsTable 
        tenants={data?.results || []} 
        totalCount={data?.count || 0}
        page={filters.page || 1}
        isLoading={isLoading}
        onViewDetails={handleViewDetails}
        onPageChange={(page) => setFilters({ ...filters, page })}
      />

      <TenantDetailSheet 
        tenant={selectedTenant} 
        open={isDetailOpen} 
        onOpenChange={setIsDetailOpen} 
      />
    </div>
  );
}
