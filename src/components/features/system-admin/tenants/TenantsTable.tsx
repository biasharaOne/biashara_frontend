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
  ChevronLeft,
  ChevronRight,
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
import { Badge } from '@/components/ui/badge';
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

  const getPlanBadge = (plan?: string) => {
    if (!plan) return <Badge variant="outline" className="text-[9px] font-bold uppercase text-muted-foreground">Free</Badge>;
    
    const p = plan.toLowerCase();
    
    if (p.includes('premium')) {
      return <Badge className="bg-purple-500 hover:bg-purple-600 text-[9px] font-bold uppercase shadow-sm shadow-purple-500/20">Premium</Badge>;
    }
    if (p.includes('enterprise')) {
      return <Badge className="bg-blue-600 hover:bg-blue-700 text-[9px] font-bold uppercase shadow-sm shadow-blue-600/20">Enterprise</Badge>;
    }
    if (p.includes('pro')) {
      return <Badge className="bg-indigo-500 hover:bg-indigo-600 text-[9px] font-bold uppercase shadow-sm shadow-indigo-500/20">Pro</Badge>;
    }
    if (p.includes('basic')) {
      return <Badge variant="secondary" className="text-[9px] font-bold uppercase">Basic</Badge>;
    }

    // Dynamic fallback for any other plan name
    return (
      <Badge variant="outline" className="text-[9px] font-bold uppercase border-primary/30 text-primary">
        {plan}
      </Badge>
    );
  };

  const getStatusBadge = (active: boolean, deleted?: boolean) => {
    if (deleted) return <Badge variant="destructive" className="text-[9px] font-bold uppercase">Deleted</Badge>;
    if (active) return <Badge className="bg-emerald-500 hover:bg-emerald-600 text-[9px] font-bold uppercase">Active</Badge>;
    return <Badge variant="secondary" className="bg-slate-500 text-white hover:bg-slate-600 text-[9px] font-bold uppercase">Suspended</Badge>;
  };

  const formatStorage = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    if (mb < 1) return '< 1 MB';
    return `${mb.toFixed(0)} MB`;
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-20 w-full animate-pulse rounded-2xl bg-muted/50" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-[300px] text-[10px] uppercase font-bold tracking-wider py-4 pl-6">{t('organization')}</TableHead>
              <TableHead className="text-[10px] uppercase font-bold tracking-wider">{t('plan')}</TableHead>
              <TableHead className="text-[10px] uppercase font-bold tracking-wider">{t('status')}</TableHead>
              <TableHead className="text-[10px] uppercase font-bold tracking-wider">{t('usage')}</TableHead>
              <TableHead className="text-[10px] uppercase font-bold tracking-wider">{t('created')}</TableHead>
              <TableHead className="w-[80px] text-right pr-6"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tenants.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-60 text-center">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="size-16 rounded-full bg-muted/30 flex items-center justify-center">
                      <Globe className="size-8 text-muted-foreground/30" />
                    </div>
                    <p className="text-sm font-medium text-muted-foreground">No organizations found</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              tenants.map((tenant) => (
                <TableRow key={tenant.id} className="group hover:bg-muted/30 transition-colors">
                  <TableCell className="py-4 pl-6">
                    <div className="flex items-center gap-4">
                      <Avatar className="size-10 rounded-xl border-2 border-background shadow-sm group-hover:scale-105 transition-transform">
                        <AvatarImage src={tenant.business_profile?.logo || ''} />
                        <AvatarFallback className="bg-primary/5 text-primary font-bold">
                          {tenant.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col min-w-0">
                        <span className="font-semibold text-sm truncate">{tenant.name}</span>
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
                          <Globe className="size-2.5" />
                          {tenant.subdomain}.boutika.com
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getPlanBadge(tenant.subscription?.plan_name)}
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(tenant.is_active, tenant.is_deleted)}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1.5 w-24">
                      <div className="flex items-center justify-between text-[9px] font-bold text-muted-foreground uppercase">
                        <span>{formatStorage(tenant.storage_used_bytes)}</span>
                        <span>/ 1 GB</span>
                      </div>
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div 
                          className={cn(
                            "h-full transition-all",
                            tenant.storage_used_bytes > 800000000 ? "bg-red-500" : "bg-primary"
                          )}
                          style={{ width: `${Math.min((tenant.storage_used_bytes / 1073741824) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(tenant.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <div className="flex items-center justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="rounded-full h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/5"
                        onClick={() => onViewDetails(tenant)}
                      >
                        <Eye className="size-4" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger render={
                          <Button variant="ghost" size="icon" className="rounded-full h-8 w-8">
                            <MoreVertical className="size-4" />
                          </Button>
                        } />
                        <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl">
                          <DropdownMenuGroup>
                            <DropdownMenuLabel className="text-[10px] uppercase font-bold text-muted-foreground px-3 py-2">
                              Management Actions
                            </DropdownMenuLabel>
                            <DropdownMenuItem 
                              className="gap-3 py-2.5 rounded-lg"
                              onClick={() => onViewDetails(tenant)}
                            >
                              <Eye className="size-4 text-muted-foreground" />
                              <div className="flex flex-col">
                                <span className="text-sm font-medium">View Details</span>
                                <span className="text-[10px] text-muted-foreground">Full organization profile</span>
                              </div>
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="gap-3 py-2.5 rounded-lg"
                              onClick={() => impersonate.mutate(tenant.id)}
                            >
                              <ShieldCheck className="size-4 text-blue-500" />
                              <div className="flex flex-col">
                                <span className="text-sm font-medium">{ta('impersonate')}</span>
                                <span className="text-[10px] text-muted-foreground">Login as tenant admin</span>
                              </div>
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="gap-3 py-2.5 rounded-lg" 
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
                              className="gap-3 py-2.5 rounded-lg"
                              onClick={() => toggleActivation.mutate(tenant.id)}
                            >
                              <Power className={cn("size-4", tenant.is_active ? "text-orange-500" : "text-emerald-500")} />
                              <div className="flex flex-col">
                                <span className="text-sm font-medium">
                                  {tenant.is_active ? ta('suspend') : ta('activate')}
                                </span>
                              </div>
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="gap-3 py-2.5 rounded-lg text-red-500 focus:text-red-500 focus:bg-red-50"
                              onClick={() => {
                                if (confirm(ta('confirmDelete'))) {
                                  softDelete.mutate(tenant.id);
                                }
                              }}
                            >
                              <Trash className="size-4" />
                              <div className="flex flex-col">
                                <span className="text-sm font-medium">{ta('delete')}</span>
                              </div>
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

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-2 pt-4">
        <p className="text-xs text-muted-foreground order-2 sm:order-1 text-center sm:text-left">
          Showing <strong>{tenants.length}</strong> of <strong>{totalCount}</strong> organizations
        </p>
        <div className="flex items-center gap-2 order-1 sm:order-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={page === 1}
            className="h-8 w-8 rounded-full shadow-sm"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <div className="bg-muted/50 px-4 py-1 rounded-full border">
            <span className="text-[10px] font-bold uppercase tracking-wider">Page {page}</span>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => onPageChange(page + 1)}
            disabled={tenants.length < 10}
            className="h-8 w-8 rounded-full shadow-sm"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
