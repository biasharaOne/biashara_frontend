'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';
import { fetchStaffMembers, updateStaffMember, deleteStaffMember } from '@/api/team';
import { AddStaffDialog } from '@/components/features/team/AddStaffDialog';
import { EditStaffDialog } from '@/components/features/team/EditStaffDialog';
import { SetStaffPinDialog } from '@/components/features/team/SetStaffPinDialog';
import { UserCircle2, MoreHorizontal, ShieldOff, Trash2, CheckCircle2, Edit, KeyRound, Phone, Mail } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useState, useMemo } from 'react';

export default function TeamPage() {
  const t = useTranslations('Team');
  const queryClient = useQueryClient();
  const [userToDelete, setUserToDelete] = useState<any>(null);
  const [userToEdit, setUserToEdit] = useState<any>(null);
  const [userForPin, setUserForPin] = useState<any | 'SELF' | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['staff'],
    queryFn: fetchStaffMembers,
  });

  const staff = data?.results || data || [];

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, is_active }: { id: string; is_active: boolean }) => updateStaffMember(id, { is_active }),
    onSuccess: (data, variables) => {
      toast.success(variables.is_active ? t('success.activated') : t('success.deactivated'));
      queryClient.invalidateQueries({ queryKey: ['staff'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || t('error.update'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteStaffMember,
    onSuccess: () => {
      toast.success(t('success.deleted'));
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      setUserToDelete(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || t('error.delete'));
      setUserToDelete(null);
    },
  });

  const toggleStatus = (user: any) => {
    updateStatusMutation.mutate({ id: user.id, is_active: !user.is_active });
  };

  const handleDelete = () => {
    if (!userToDelete) return;
    deleteMutation.mutate(userToDelete.id);
  };

  const columns = useMemo<ColumnDef<any>[]>(() => [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          onCheckedChange={(value: boolean) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="translate-y-[2px]"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value: boolean) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="translate-y-[2px]"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: 'user',
      accessorFn: (row) => row.name || row.username,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('table.user')} />
      ),
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex items-center gap-2.5">
            <UserCircle2 className="size-6 text-muted-foreground shrink-0" />
            <div>
              <p className="font-medium text-xs text-foreground leading-none">{user.name || user.username}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">@{user.username || 'unknown'}</p>
            </div>
          </div>
        );
      },
    },
    {
      id: 'contact',
      accessorFn: (row) => row.phone_number || row.email || '',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('table.contact')} />
      ),
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="space-y-0.5 text-xs">
            {user.phone_number ? (
              <div className="flex items-center gap-1.5 text-foreground font-medium">
                <Phone className="size-3 text-muted-foreground" />
                <span>{user.phone_number}</span>
              </div>
            ) : (
              <span className="text-muted-foreground italic text-[11px]">-</span>
            )}
            {user.email ? (
              <div className="flex items-center gap-1.5 text-muted-foreground text-[11px]">
                <Mail className="size-3" />
                <span>{user.email}</span>
              </div>
            ) : null}
          </div>
        );
      },
    },
    {
      accessorKey: 'role',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('table.role')} />
      ),
      cell: ({ row }) => {
        const role = row.getValue('role') as string;
        const isManager = role === 'STAFF_MANAGER' || role === 'staff_manager';
        return (
          <Badge
            variant="outline"
            className={isManager ? 'bg-secondary text-secondary-foreground text-xs font-normal' : 'text-muted-foreground text-xs font-normal'}
          >
            {isManager ? t('roles.manager') : t('roles.cashier')}
          </Badge>
        );
      },
    },
    {
      id: 'location',
      accessorFn: (row) => row.assigned_warehouses?.map((w: any) => w.name).join(', ') || '',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('table.location')} />
      ),
      cell: ({ row }) => {
        const warehouses = row.original.assigned_warehouses;
        return (
          <div className="flex flex-wrap gap-1">
            {warehouses?.length > 0 ? (
              warehouses.map((w: any) => (
                <Badge key={w.id} variant="outline" className="text-xs font-normal">
                  {w.name}
                </Badge>
              ))
            ) : (
              <span className="text-muted-foreground text-xs">-</span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: 'has_pin',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('table.pin')} />
      ),
      cell: ({ row }) => {
        const hasPin = row.getValue('has_pin') as boolean;
        return hasPin ? (
          <Badge variant="outline" className="border-emerald-500/40 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 text-xs font-medium">
            {t('pin.set')}
          </Badge>
        ) : (
          <Badge variant="outline" className="text-muted-foreground text-xs font-normal">
            {t('pin.notSet')}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'is_active',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('table.status')} />
      ),
      cell: ({ row }) => {
        const isActive = row.getValue('is_active') as boolean;
        return isActive ? (
          <Badge variant="secondary" className="bg-secondary text-secondary-foreground text-xs font-normal">
            {t('status.active')}
          </Badge>
        ) : (
          <Badge variant="outline" className="text-muted-foreground text-xs font-normal">
            {t('status.inactive')}
          </Badge>
        );
      },
    },
    {
      id: 'actions',
      enableSorting: false,
      enableHiding: false,
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="text-right">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setUserToEdit(user)} className="cursor-pointer">
                  <Edit className="mr-2 size-4" />
                  <span>{t('actions.edit')}</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setUserForPin(user)} className="cursor-pointer">
                  <KeyRound className="mr-2 size-4" />
                  <span>{user.has_pin ? t('actions.changePin') : t('actions.assignPin')}</span>
                </DropdownMenuItem>
                {user.is_active ? (
                  <DropdownMenuItem onClick={() => toggleStatus(user)} className="text-amber-600 focus:text-amber-600 focus:bg-amber-50 cursor-pointer">
                    <ShieldOff className="mr-2 size-4" />
                    <span>{t('actions.deactivate')}</span>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem onClick={() => toggleStatus(user)} className="text-green-600 focus:text-green-600 focus:bg-green-50 cursor-pointer">
                    <CheckCircle2 className="mr-2 size-4" />
                    <span>{t('actions.activate')}</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => setUserToDelete(user)} className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer">
                  <Trash2 className="mr-2 size-4" />
                  <span>{t('actions.delete')}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ], [t]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">{t('title')}</h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            {t('description')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setUserForPin('SELF')}
            className="h-8 rounded-md text-xs font-medium gap-1.5 border-border/60"
          >
            <KeyRound className="size-3.5" />
            <span>{t('actions.myPin')}</span>
          </Button>
          <AddStaffDialog onSuccess={() => queryClient.invalidateQueries({ queryKey: ['staff'] })} />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={staff}
        searchKey="user"
        searchPlaceholder="Filter team members..."
        isLoading={isLoading}
        emptyMessage={t('table.empty')}
      />
      
      <AlertDialog open={!!userToDelete} onOpenChange={(open) => !open && setUserToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the staff member "{userToDelete?.name || userToDelete?.username}" and remove their access to the platform.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <EditStaffDialog 
        user={userToEdit}
        open={!!userToEdit}
        onOpenChange={(open) => !open && setUserToEdit(null)}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['staff'] })}
      />

      <SetStaffPinDialog
        targetUser={userForPin}
        open={!!userForPin}
        onOpenChange={(open) => !open && setUserForPin(null)}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['staff'] })}
      />
    </div>
  );
}
