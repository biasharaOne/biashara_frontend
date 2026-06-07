'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Eye, Search } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AuditLogEntry } from '@/hooks/useAuditLogs';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/EmptyState';
import { DataTablePagination } from '@/components/shared/DataTablePagination';

interface LogTableProps {
  logs: AuditLogEntry[];
  isLoading: boolean;
  onViewDetails: (log: AuditLogEntry) => void;
  page: number;
  totalCount: number;
  onPageChange: (page: number) => void;
}

export function LogTable({ 
  logs, 
  isLoading, 
  onViewDetails, 
  page, 
  totalCount, 
  onPageChange 
}: LogTableProps) {
  const t = useTranslations('AuditLogs.table');
  const ts = useTranslations('AuditLogs.severities');

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case 'CRITICAL':
        return <Badge variant="destructive" className="font-bold text-[9px] uppercase">{ts('critical')}</Badge>;
      case 'WARNING':
        return <Badge variant="secondary" className="font-bold text-[9px] uppercase">{ts('warning')}</Badge>;
      default:
        return <Badge variant="outline" className="font-bold text-[9px] uppercase">{ts('info')}</Badge>;
    }
  };

  const getActionColor = (action: string) => {
    if (action.includes('DELETE')) return 'text-red-500';
    if (action.includes('CREATE')) return 'text-green-500';
    if (action.includes('UPDATE')) return 'text-blue-500';
    if (action.includes('LOCKED')) return 'text-orange-500 font-bold';
    return '';
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 w-full animate-pulse rounded-lg bg-muted/50" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-[180px] text-[10px] uppercase font-bold tracking-wider">{t('timestamp')}</TableHead>
              <TableHead className="w-[100px] text-[10px] uppercase font-bold tracking-wider">{t('severity')}</TableHead>
              <TableHead className="text-[10px] uppercase font-bold tracking-wider">{t('actor')}</TableHead>
              <TableHead className="text-[10px] uppercase font-bold tracking-wider">{t('action')}</TableHead>
              <TableHead className="text-[10px] uppercase font-bold tracking-wider">{t('target')}</TableHead>
              <TableHead className="w-[80px] text-right"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="p-0">
                  <EmptyState
                    icon={Search}
                    title="No logs found"
                    description="Try adjusting your filters or clearing the date range."
                  />
                </TableCell>
              </TableRow>
            ) : (
              logs.map((log) => (
                <TableRow key={log.id} className="group hover:bg-muted/30 transition-colors">
                  <TableCell className="text-xs font-medium py-4">
                    <div className="flex flex-col">
                      <span>{new Date(log.timestamp).toLocaleDateString()}</span>
                      <span className="text-muted-foreground/60">{new Date(log.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getSeverityBadge(log.severity)}
                  </TableCell>
                  <TableCell className="text-xs">
                    <div className="flex flex-col max-w-[150px] truncate">
                      <span className="font-semibold truncate">{log.actor?.email || 'System'}</span>
                      <span className="text-[10px] text-muted-foreground">{log.actor?.ip || 'Internal'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs">
                    <span className={cn("font-bold uppercase tracking-tight", getActionColor(log.action))}>
                      {log.action.replace('_', ' ')}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs">
                    <div className="flex flex-col max-w-[180px] truncate">
                      <span className="font-semibold truncate">{log.target?.display_name || 'Global System'}</span>
                      <span className="text-[10px] text-muted-foreground uppercase opacity-70 italic">{log.target?.type || 'General'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => onViewDetails(log)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity rounded-full h-8 w-8"
                    >
                      <Eye className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <DataTablePagination
        page={page}
        totalCount={totalCount}
        pageSize={20}
        visibleCount={logs.length}
        onPageChange={onPageChange}
      />
    </div>
  );
}
