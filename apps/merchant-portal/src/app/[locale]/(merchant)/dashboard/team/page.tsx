'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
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
import { useState } from 'react';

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
          <p className="text-muted-foreground text-sm">
            {t('description')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setUserForPin('SELF')}
            className="gap-2"
          >
            <KeyRound className="h-4 w-4" />
            <span>{t('actions.myPin')}</span>
          </Button>
          <AddStaffDialog onSuccess={() => queryClient.invalidateQueries({ queryKey: ['staff'] })} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('title')}</CardTitle>
          <CardDescription>
            {t('description')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('table.user')}</TableHead>
                  <TableHead>{t('table.contact')}</TableHead>
                  <TableHead>{t('table.role')}</TableHead>
                  <TableHead>{t('table.location')}</TableHead>
                  <TableHead>{t('table.pin')}</TableHead>
                  <TableHead>{t('table.status')}</TableHead>
                  <TableHead className="text-right pr-6">{t('table.actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                      {t('table.loading')}
                    </TableCell>
                  </TableRow>
                ) : staff.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                      {t('table.empty')}
                    </TableCell>
                  </TableRow>
                ) : (
                  staff.map((user: any) => (
                    <TableRow key={user.id}>
                      <TableCell className="flex items-center gap-3">
                        <UserCircle2 className="h-8 w-8 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{user.name || user.username}</p>
                          <p className="text-xs text-muted-foreground">@{user.username || 'unknown'}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1 text-xs">
                          {user.phone_number ? (
                            <div className="flex items-center gap-1.5 text-foreground font-medium">
                              <Phone className="h-3 w-3 text-muted-foreground" />
                              <span>{user.phone_number}</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground italic text-[11px]">-</span>
                          )}
                          {user.email ? (
                            <div className="flex items-center gap-1.5 text-muted-foreground text-[11px]">
                              <Mail className="h-3 w-3" />
                              <span>{user.email}</span>
                            </div>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={user.role === 'STAFF_MANAGER' || user.role === 'staff_manager' ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground'}>
                          {user.role === 'STAFF_MANAGER' || user.role === 'staff_manager' ? t('roles.manager') : t('roles.cashier')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {user.assigned_warehouses?.length > 0 ? (
                            user.assigned_warehouses.map((w: any) => (
                              <Badge key={w.id} variant="outline" className="text-xs font-normal">
                                {w.name}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-muted-foreground text-xs">-</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {user.has_pin ? (
                          <Badge variant="outline" className="border-emerald-500/40 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 text-xs font-medium">
                            {t('pin.set')}
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground text-xs font-normal">
                            {t('pin.notSet')}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {user.is_active ? (
                          <Badge variant="secondary" className="bg-secondary text-secondary-foreground hover:bg-secondary/80">{t('status.active')}</Badge>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground">{t('status.inactive')}</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setUserToEdit(user)} className="cursor-pointer">
                              <Edit className="mr-2 h-4 w-4" />
                              <span>{t('actions.edit')}</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setUserForPin(user)} className="cursor-pointer">
                              <KeyRound className="mr-2 h-4 w-4" />
                              <span>{user.has_pin ? t('actions.changePin') : t('actions.assignPin')}</span>
                            </DropdownMenuItem>
                            {user.is_active ? (
                              <DropdownMenuItem onClick={() => toggleStatus(user)} className="text-amber-600 focus:text-amber-600 focus:bg-amber-50 cursor-pointer">
                                <ShieldOff className="mr-2 h-4 w-4" />
                                <span>{t('actions.deactivate')}</span>
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem onClick={() => toggleStatus(user)} className="text-green-600 focus:text-green-600 focus:bg-green-50 cursor-pointer">
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                <span>{t('actions.activate')}</span>
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem onClick={() => setUserToDelete(user)} className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer">
                              <Trash2 className="mr-2 h-4 w-4" />
                              <span>{t('actions.delete')}</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      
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
