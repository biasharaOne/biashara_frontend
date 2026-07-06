'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { 
  Mail, 
  Clock, 
  Calendar,
  User as UserIcon,
  ShieldCheck,
  MailWarning,
  Eye,
  Zap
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
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { User } from '@/hooks/useUsers';
import { UserActions } from './UserActions';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { DataTablePagination } from '@/components/shared/DataTablePagination';

interface UsersTableProps {
  users: User[];
  isLoading: boolean;
  page: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  onViewDetails: (user: User) => void;
  onMigrateRole: (user: User) => void;
}

export function UsersTable({ 
  users, 
  isLoading, 
  page, 
  totalCount, 
  onPageChange,
  onViewDetails,
  onMigrateRole
}: UsersTableProps) {
  const t = useTranslations('Users.table');
  const tr = useTranslations('Users.roles');

  const getRoleBadge = (role: string) => {
    const roleColors: Record<string, string> = {
      ADMIN: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/30 dark:text-purple-400 dark:border-purple-800',
      OWNER: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-800',
      STAFF: 'bg-muted text-muted-foreground border-border',
    };
    return (
      <Badge
        variant="outline"
        className={`text-[10px] font-semibold uppercase tracking-wide border ${
          roleColors[role] || 'bg-muted text-muted-foreground border-border'
        }`}
      >
        {tr(role as any) || role}
      </Badge>
    );
  };

  const getStatusBadge = (active: boolean, verified: boolean) => {
    if (!active) return <StatusBadge status="suspended" />;
    if (!verified) return (
      <Badge variant="outline" className="text-[10px] font-semibold uppercase tracking-wide bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-400 dark:border-orange-800 gap-1">
        <MailWarning className="size-2.5" />Unverified
      </Badge>
    );
    return (
      <Badge variant="outline" className="text-[10px] font-semibold uppercase tracking-wide bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800 gap-1">
        <ShieldCheck className="size-2.5" />Verified
      </Badge>
    );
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
    <div className="space-y-3">
      <div className="rounded-xl border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-b border-border">
              <TableHead className="w-[280px] text-xs uppercase font-semibold tracking-wide py-3 pl-5 text-muted-foreground">{t('user')}</TableHead>
              <TableHead className="text-xs uppercase font-semibold tracking-wide text-muted-foreground">{t('role')}</TableHead>
              <TableHead className="text-xs uppercase font-semibold tracking-wide text-muted-foreground">{t('organization')}</TableHead>
              <TableHead className="text-xs uppercase font-semibold tracking-wide text-muted-foreground">{t('status')}</TableHead>
              <TableHead className="text-xs uppercase font-semibold tracking-wide text-muted-foreground">{t('lastLogin')}</TableHead>
              <TableHead className="text-xs uppercase font-semibold tracking-wide text-muted-foreground">{t('joined')}</TableHead>
              <TableHead className="w-[72px] text-right pr-5" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="p-0">
                  <EmptyState
                    icon={UserIcon}
                    title="No users found"
                    description="Try adjusting your filters or search query."
                  />
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.id} className="group hover:bg-muted/30 transition-colors">
                  <TableCell className="py-3 pl-5">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8 rounded-lg border border-border/50">
                        <AvatarFallback className="bg-muted text-muted-foreground text-xs font-semibold rounded-lg">
                          {user.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col min-w-0">
                        <span className="font-medium text-sm text-foreground truncate">{user.name}</span>
                        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Mail className="size-2.5 shrink-0" />
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{getRoleBadge(user.role)}</TableCell>
                  <TableCell>
                    {user.tenant ? (
                      <div className="flex flex-col">
                        <span className="text-xs font-medium text-foreground">{user.tenant.name}</span>
                        <span className="text-[10px] text-muted-foreground font-mono">{user.tenant.subdomain}</span>
                      </div>
                    ) : (
                      <Badge variant="outline" className="text-[10px] font-semibold gap-1 bg-primary/5 text-primary border-primary/20">
                        <Zap className="size-2.5" />
                        {t('biasharaTeam')}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>{getStatusBadge(user.is_active, user.is_verified)}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {user.last_login ? (
                      <div className="flex items-center gap-1.5">
                        <Clock className="size-3 opacity-40" />
                        {new Date(user.last_login).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </div>
                    ) : (
                      <span className="opacity-40">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="size-3 opacity-40" />
                      {new Date(user.date_joined).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>
                  </TableCell>
                  <TableCell className="text-right pr-5">
                    <div className="flex items-center justify-end gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
                        onClick={() => onViewDetails(user)}
                        aria-label={`View details for ${user.name}`}
                      >
                        <Eye className="size-4" />
                      </Button>
                      <UserActions 
                        user={user} 
                        onViewDetails={onViewDetails} 
                        onMigrateRole={onMigrateRole}
                      />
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
        visibleCount={users.length}
        onPageChange={onPageChange}
      />
    </div>
  );
}
