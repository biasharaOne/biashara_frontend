'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  Mail, 
  MailWarning, 
  Clock, 
  Calendar,
  ChevronLeft,
  ChevronRight,
  User as UserIcon,
  Store,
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User } from '@/hooks/useUsers';
import { cn } from '@/lib/utils';
import { UserActions } from './UserActions';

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
    switch (role) {
      case 'ADMIN':
        return <Badge className="bg-purple-500 hover:bg-purple-600 text-[9px] font-bold uppercase tracking-wider">{tr('ADMIN')}</Badge>;
      case 'OWNER':
        return <Badge className="bg-blue-600 hover:bg-blue-700 text-[9px] font-bold uppercase tracking-wider">{tr('OWNER')}</Badge>;
      case 'STAFF':
        return <Badge variant="secondary" className="text-[9px] font-bold uppercase tracking-wider">{tr('STAFF')}</Badge>;
      default:
        return <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">{tr('CUSTOMER')}</Badge>;
    }
  };

  const getStatusBadge = (active: boolean, verified: boolean) => {
    if (!active) return <Badge variant="destructive" className="text-[9px] font-bold uppercase tracking-wider">Deactivated</Badge>;
    if (!verified) return (
      <Badge variant="secondary" className="bg-orange-500/10 text-orange-500 hover:bg-orange-500/20 border-orange-500/20 text-[9px] font-bold uppercase tracking-wider gap-1">
        <MailWarning className="size-2.5" />
        Unverified
      </Badge>
    );
    return (
      <Badge className="bg-emerald-500 hover:bg-emerald-600 text-[9px] font-bold uppercase tracking-wider gap-1">
        <ShieldCheck className="size-2.5" />
        Verified
      </Badge>
    );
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
              <TableHead className="w-[300px] text-[10px] uppercase font-bold tracking-wider py-4 pl-6">{t('user')}</TableHead>
              <TableHead className="text-[10px] uppercase font-bold tracking-wider">{t('role')}</TableHead>
              <TableHead className="text-[10px] uppercase font-bold tracking-wider">{t('organization')}</TableHead>
              <TableHead className="text-[10px] uppercase font-bold tracking-wider">{t('status')}</TableHead>
              <TableHead className="text-[10px] uppercase font-bold tracking-wider">{t('lastLogin')}</TableHead>
              <TableHead className="text-[10px] uppercase font-bold tracking-wider">{t('joined')}</TableHead>
              <TableHead className="w-[80px] text-right pr-6"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-60 text-center">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="size-16 rounded-full bg-muted/30 flex items-center justify-center">
                      <UserIcon className="size-8 text-muted-foreground/30" />
                    </div>
                    <p className="text-sm font-medium text-muted-foreground">No users found</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.id} className="group hover:bg-muted/30 transition-colors">
                  <TableCell className="py-4 pl-6">
                    <div className="flex items-center gap-4">
                      <Avatar className="size-10 rounded-xl border-2 border-background shadow-sm group-hover:scale-105 transition-transform">
                        <AvatarFallback className="bg-primary/5 text-primary font-bold">
                          {user.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col min-w-0">
                        <span className="font-semibold text-sm truncate">{user.name}</span>
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                          <Mail className="size-2.5" />
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getRoleBadge(user.role)}
                  </TableCell>
                  <TableCell>
                    {user.tenant ? (
                      <div className="flex flex-col">
                        <span className="text-xs font-medium">{user.tenant.name}</span>
                        <span className="text-[9px] text-muted-foreground font-mono uppercase tracking-tighter">
                          {user.tenant.subdomain}
                        </span>
                      </div>
                    ) : (
                      <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 text-[9px] font-black uppercase tracking-widest gap-1.5 px-2 py-0.5 rounded-lg">
                        <Zap className="size-3 fill-primary animate-pulse" />
                        {t('boutikaTeam')}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(user.is_active, user.is_verified)}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground font-medium">
                    {user.last_login ? (
                      <div className="flex items-center gap-1.5">
                        <Clock className="size-3 opacity-50" />
                        {new Date(user.last_login).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </div>
                    ) : (
                      <span className="opacity-50">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5 font-medium">
                      <Calendar className="size-3 opacity-50" />
                      {new Date(user.date_joined).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <div className="flex items-center justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="rounded-full h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/5"
                        onClick={() => onViewDetails(user)}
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

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-2 pt-4">
        <p className="text-xs text-muted-foreground order-2 sm:order-1 text-center sm:text-left">
          Showing <strong>{users.length}</strong> of <strong>{totalCount}</strong> users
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
            disabled={users.length < 10}
            className="h-8 w-8 rounded-full shadow-sm"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
