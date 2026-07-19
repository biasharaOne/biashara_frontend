'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Plus, MapPin, PenLine, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from '@/components/ui/form';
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

import { 
  fetchWarehouses, 
  createWarehouse, 
  updateWarehouse,
  deleteWarehouse,
  Warehouse, 
  CreateWarehouseSchema, 
  CreateWarehousePayload 
} from '@/api/inventory/warehouses';

export function LocationsSettingsForm() {
  const t = useTranslations('Settings.locations');
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Warehouse | null>(null);
  const [locationToDelete, setLocationToDelete] = useState<Warehouse | null>(null);

  const { data: locations = [], isLoading } = useQuery({
    queryKey: ['warehouses'],
    queryFn: fetchWarehouses,
  });

  const form = useForm<CreateWarehousePayload>({
    resolver: zodResolver(CreateWarehouseSchema),
    defaultValues: {
      name: '',
      code: '',
      address: '',
      is_active: true,
    },
  });


  const openCreateDialog = () => {
    setEditingLocation(null);
    form.reset({
      name: '',
      code: '',
      address: '',
      is_active: true,
    });
    setOpen(true);
  };

  const openEditDialog = (location: Warehouse) => {
    setEditingLocation(location);
    form.reset({
      name: location.name,
      code: location.code || '',
      address: location.address || '',
      is_active: location.is_active,
    });
    setOpen(true);
  };

  const createMutation = useMutation({
    mutationFn: createWarehouse,
    onSuccess: () => {
      toast.success(t('success.created'));
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      setOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || t('error.save'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateWarehousePayload }) => updateWarehouse(id, data),
    onSuccess: () => {
      toast.success(t('success.updated'));
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      setOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || t('error.save'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteWarehouse,
    onSuccess: () => {
      toast.success(t('success.deleted'));
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      setLocationToDelete(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || t('error.delete'));
      setLocationToDelete(null);
    },
  });

  const onSubmit = (data: CreateWarehousePayload) => {
    if (editingLocation) {
      updateMutation.mutate({ id: editingLocation.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDelete = () => {
    if (!locationToDelete) return;
    deleteMutation.mutate(locationToDelete.id);
  };

  return (
    <Card className="border-none shadow-none bg-transparent">
      <CardHeader className="px-0 pb-6 flex flex-row items-start justify-between">
        <div>
          <CardTitle className="text-xl font-bold">
            {t('title')}
          </CardTitle>
          <CardDescription className="text-sm font-normal text-muted-foreground">
            {t('description')}
          </CardDescription>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <Button className="rounded-full shadow-sm" size="sm" onClick={openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" />
            {t('addLocation')}
          </Button>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingLocation ? t('editLocation') : t('addNewLocation')}</DialogTitle>
              <DialogDescription>
                {editingLocation ? t('editDescription') : t('addDescription')}
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('name')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('namePlaceholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('code')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('codePlaceholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('address')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('addressPlaceholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="is_active"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">{t('activeStatus')}</FormLabel>
                        <DialogDescription>
                          {t('activeStatusDesc')}
                        </DialogDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? t('saving') : (editingLocation ? t('save') : t('create'))}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      
      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-muted/20">
            <TableRow>
              <TableHead className="pl-6">{t('table.name')}</TableHead>
              <TableHead>{t('table.code')}</TableHead>
              <TableHead>{t('table.address')}</TableHead>
              <TableHead>{t('table.status')}</TableHead>
              <TableHead className="text-right pr-6">{t('table.actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                  {t('table.loading')}
                </TableCell>
              </TableRow>
            ) : locations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                  {t('table.empty')}
                </TableCell>
              </TableRow>
            ) : (
              locations.map((loc) => (
                <TableRow key={loc.id} className="hover:bg-muted/20">
                  <TableCell className="pl-6 flex items-center gap-3">
                    <div className="bg-secondary text-muted-foreground p-2 rounded-lg">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <span className="font-medium text-foreground">{loc.name}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground font-medium bg-secondary px-2 py-1 rounded-md">
                      {loc.code || '-'}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground truncate max-w-[200px]">
                    {loc.address || '-'}
                  </TableCell>
                  <TableCell>
                    {loc.is_active ? (
                      <Badge variant="secondary" className="bg-secondary text-secondary-foreground hover:bg-secondary/80">{t('badge.active')}</Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground">{t('badge.inactive')}</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right pr-6 flex justify-end gap-2">
                    <Button className="hover:bg-muted/50" variant="ghost" size="icon" onClick={() => openEditDialog(loc)}>
                      <PenLine className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                    </Button>
                    <Button className="hover:bg-muted/50" variant="ghost" size="icon" onClick={() => setLocationToDelete(loc)}>
                      <Trash2 className="h-4 w-4 text-destructive hover:text-foreground" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>

      <AlertDialog open={!!locationToDelete} onOpenChange={(open) => !open && setLocationToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('delete.title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('delete.description', { name: locationToDelete?.name || '' })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('delete.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">{t('delete.confirm')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
