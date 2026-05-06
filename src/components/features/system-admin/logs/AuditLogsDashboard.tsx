'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { ShieldAlert, RefreshCcw, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuditLogs, AuditLogFilters, AuditLogEntry } from '@/hooks/useAuditLogs';
import { LogTable } from './LogTable';
import { LogFilters } from './LogFilters';
import { LogDetailSheet } from './LogDetailSheet';
import { Button } from '@/components/ui/button';

import { useSearchParams } from 'next/navigation';

export function AuditLogsDashboard() {
  const t = useTranslations('AuditLogs');
  const searchParams = useSearchParams();
  const initialTenantId = searchParams.get('tenant_id');
  const initialUserId = searchParams.get('user_id');

  const [filters, setFilters] = React.useState<AuditLogFilters>({ 
    page: 1,
    tenant_id: initialTenantId || undefined,
    user_id: initialUserId || undefined
  });
  const [selectedLog, setSelectedLog] = React.useState<AuditLogEntry | null>(null);
  const [isDetailOpen, setIsDetailOpen] = React.useState(false);

  const { data, isLoading, isFetching, refetch } = useAuditLogs(filters);

  const handleViewDetails = (log: AuditLogEntry) => {
    setSelectedLog(log);
    setIsDetailOpen(true);
  };

  const handleReset = () => {
    setFilters({ page: 1 });
  };

  const handleExport = () => {
    if (!data?.results || data.results.length === 0) return;

    const headers = ['Timestamp', 'Severity', 'Actor Email', 'Actor IP', 'Action', 'Target Type', 'Target Name'];
    const rows = data.results.map(log => [
      new Date(log.timestamp).toISOString(),
      log.severity,
      log.actor?.email || 'System',
      log.actor?.ip || 'Internal',
      log.action,
      log.target?.type || 'N/A',
      log.target?.display_name || 'N/A'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `audit_logs_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 p-6 sm:p-10">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
            <ShieldAlert className="size-8" />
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
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={!data?.results || data.results.length === 0}
            className="gap-2 rounded-full shadow-sm"
          >
            <Download className="size-4" />
            Export CSV
          </Button>
        </div>
      </div>


      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <LogFilters 
          filters={filters} 
          onFilterChange={setFilters} 
          onReset={handleReset} 
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <LogTable 
          logs={data?.results || []} 
          totalCount={data?.count || 0}
          page={filters.page || 1}
          isLoading={isLoading}
          onViewDetails={handleViewDetails}
          onPageChange={(page) => setFilters({ ...filters, page })}
        />
      </motion.div>

      <LogDetailSheet 
        log={selectedLog} 
        open={isDetailOpen} 
        onOpenChange={setIsDetailOpen} 
      />
    </div>
  );
}
