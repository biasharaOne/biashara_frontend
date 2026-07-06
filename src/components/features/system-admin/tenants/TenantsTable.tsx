'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { 
  MoreVertical, 
  ShieldCheck, 
  Activity, 
  Power, 
  Trash, 
  Globe, 
  ExternalLink,
  Database,
  Eye
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tenant, useTenantActions } from '@/hooks/useTenants';
import { cn } from '@/lib/utils';
import { Link } from '@/i18n/routing';
import { StatusBadge, PlanBadge } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { DataTablePagination } from '@/components/shared/DataTablePagination';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';

interface TenantsTableProps {
  tenants: Tenant[];
  isLoading: boolean;
  page: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  onViewDetails: (tenant: Tenant) => void;
}

export function TenantsTable({ 
  tenants, 
  isLoading, 
  page, 
  totalCount, 
  onPageChange,
  onViewDetails 
}: TenantsTableProps) {
  const t = useTranslations('Tenants.table');
  const ta = useTranslations('Tenants.actions');
  const { toggleActivation, impersonate, softDelete } = useTenantActions();

  // Security: Framework-native confirm dialog replaces native window.confirm()
  const [confirmDelete, setConfirmDelete] = React.useState<{ open: boolean; tenantId: string | null }>({
    open: false,
    tenantId: null,
  });

  const formatStorage = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    if (mb < 1) return '< 1 MB';
    return `${mb.toFixed(0)} MB`;
  };

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 w-full animate-pulse rounded-lg bg-muted/50" />
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        <div className="rounded-xl border bg-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-b border-border">
                <TableHead className="w-[280px] text-xs uppercase font-semibold tracking-wide py-3 pl-5 text-muted-foreground">
                  {t('organization')}
                </TableHead>
                <TableHead className="text-xs uppercase font-semibold tracking-wide text-muted-foreground">
                  {t('plan')}
                </TableHead>
                <TableHead className="text-xs uppercase font-semibold tracking-wide text-muted-foreground">
                  {t('status')}
                </TableHead>
                <TableHead className="text-xs uppercase font-semibold tracking-wide text-muted-foreground">
                  {t('usage')}
                </TableHead>
                <TableHead className="text-xs uppercase font-semibold tracking-wide text-muted-foreground">
                  {t('created')}
                </TableHead>
                <TableHead className="w-[72px] text-right pr-5" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {tenants.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="p-0">
                    <EmptyState
                      icon={Globe}
                      title="No organizations found"
                      description="Try adjusting your filters or search query."
                    />
                  </TableCell>
                </TableRow>
              ) : (
                tenants.map((tenant) => (
                  <TableRow key={tenant.id} className="group hover:bg-muted/30 transition-colors">
                    <TableCell className="py-3 pl-5">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8 rounded-lg border border-border/50 shadow-xs">
                          <AvatarImage src={tenant.business_profile?.logo || ''} />
                          <AvatarFallback className="bg-muted text-muted-foreground text-xs font-semibold rounded-lg">
                            {tenant.name.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col min-w-0">
                          <span className="font-medium text-sm text-foreground truncate">{tenant.name}</span>
                          <div className="flex items-center gap-1 text-[11px] text-muted-foreground font-mono">
                            <Globe className="size-2.5 shrink-0" />
                            {tenant.subdomain}.biashara.com
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <PlanBadge plan={tenant.subscription?.plan_name} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        status={
                          tenant.is_deleted ? 'deleted' : tenant.is_active ? 'active' : 'suspended'
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1 w-24">
                        <div className="flex items-center justify-between text-[10px] font-medium text-muted-foreground">
                          <span>{formatStorage(tenant.storage_used_bytes)}</span>
                          <span>/ 1 GB</span>
                        </div>
                        <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
                          <div 
                            className={cn(
                              "h-full transition-all rounded-full",
                              tenant.storage_used_bytes > 800000000 ? "bg-red-500" : "bg-foreground/40"
                            )}
                            style={{ width: `${Math.min((tenant.storage_used_bytes / 1073741824) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(tenant.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </TableCell>
                    <TableCell className="text-right pr-5">
                      <div className="flex items-center justify-end gap-1">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="size-8 text-muted-foreground hover:text-foreground rounded-lg"
                          onClick={() => onViewDetails(tenant)}
                          aria-label={`View details for ${tenant.name}`}
                        >
                          <Eye className="size-4" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger render={
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="size-8 rounded-lg"
                              aria-label={`Actions for ${tenant.name}`}
                            >
                              <MoreVertical className="size-4" />
                            </Button>
                          } />
                          <DropdownMenuContent align="end" className="w-52 rounded-xl shadow-lg">
                            <DropdownMenuLabel className="text-[10px] uppercase font-semibold text-muted-foreground px-3 py-2">
                              Management Actions
                            </DropdownMenuLabel>
                            <DropdownMenuGroup>
                              <DropdownMenuItem 
                                className="gap-2.5 py-2 rounded-lg cursor-pointer"
                                onClick={() => onViewDetails(tenant)}
                              >
                                <Eye className="size-4 text-muted-foreground" />
                                <div className="flex flex-col">
                                  <span className="text-sm font-medium">View Details</span>
                                  <span className="text-[10px] text-muted-foreground">Full organization profile</span>
                                </div>
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="gap-2.5 py-2 rounded-lg cursor-pointer"
                                onClick={() => impersonate.mutate(tenant.id)}
                              >
                                <ShieldCheck className="size-4 text-blue-500" />
                                <div className="flex flex-col">
                                  <span className="text-sm font-medium">{ta('impersonate')}</span>
                                  <span className="text-[10px] text-muted-foreground">Login as tenant admin</span>
                                </div>
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="gap-2.5 py-2 rounded-lg cursor-pointer"
                                render={<Link href={`/system-admin/system/logs?tenant_id=${tenant.id}`} />}
                              >
                                <Activity className="size-4 text-emerald-500" />
                                <div className="flex flex-col">
                                  <span className="text-sm font-medium">{ta('viewAudit')}</span>
                                  <span className="text-[10px] text-muted-foreground">Audit trail for this org</span>
                                </div>
                              </DropdownMenuItem>
                            </DropdownMenuGroup>
                            
                            <DropdownMenuSeparator />
                            
                            <DropdownMenuGroup>
                              <DropdownMenuItem 
                                className="gap-2.5 py-2 rounded-lg cursor-pointer"
                                onClick={() => toggleActivation.mutate(tenant.id)}
                              >
                                <Power className={cn("size-4", tenant.is_active ? "text-orange-500" : "text-emerald-500")} />
                                <span className="text-sm font-medium">
                                  {tenant.is_active ? ta('suspend') : ta('activate')}
                                </span>
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="gap-2.5 py-2 rounded-lg text-destructive focus:text-destructive focus:bg-destructive/5 cursor-pointer"
                                onClick={() => setConfirmDelete({ open: true, tenantId: tenant.id })}
                              >
                                <Trash className="size-4" />
                                <span className="text-sm font-medium">{ta('delete')}</span>
                              </DropdownMenuItem>
                            </DropdownMenuGroup>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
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
          visibleCount={tenants.length}
          onPageChange={onPageChange}
        />
      </div>

      {/* Security: Framework-native confirmation dialog (replaces window.confirm()) */}
      <ConfirmDialog
        open={confirmDelete.open}
        onOpenChange={(open) => setConfirmDelete({ open, tenantId: open ? confirmDelete.tenantId : null })}
        title={ta('delete')}
        description={ta('confirmDelete')}
        confirmLabel={ta('delete')}
        destructive
        onConfirm={() => {
          if (confirmDelete.tenantId) {
            softDelete.mutate(confirmDelete.tenantId);
          }
          setConfirmDelete({ open: false, tenantId: null });
        }}
      />
    </>
  );
}
