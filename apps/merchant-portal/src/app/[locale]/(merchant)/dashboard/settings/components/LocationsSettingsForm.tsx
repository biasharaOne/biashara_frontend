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
import { Switch } from '@/components/ui/switch';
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
    <Card className="rounded-lg border border-border/60 bg-card overflow-hidden">
      <CardHeader className="p-4 sm:p-5 flex flex-row items-center justify-between border-b border-border/40">
        <div className="space-y-0.5">
          <CardTitle className="text-sm font-semibold tracking-tight text-foreground">
            {t('title')}
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {t('description')}
          </CardDescription>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <Button size="sm" className="h-8 px-3 rounded-md text-xs font-medium" onClick={openCreateDialog}>
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            {t('addLocation')}
          </Button>
          <DialogContent className="sm:max-w-[425px] rounded-lg">
            <DialogHeader>
              <DialogTitle className="text-sm font-semibold">{editingLocation ? t('editLocation') : t('addNewLocation')}</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                {editingLocation ? t('editDescription') : t('addDescription')}
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5 pt-2">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="text-xs font-medium text-foreground">{t('name')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('namePlaceholder')} className="h-8 text-xs rounded-md border-border/60" {...field} />
                      </FormControl>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="text-xs font-medium text-foreground">{t('code')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('codePlaceholder')} className="h-8 text-xs rounded-md border-border/60" {...field} />
                      </FormControl>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="text-xs font-medium text-foreground">{t('address')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('addressPlaceholder')} className="h-8 text-xs rounded-md border-border/60" {...field} />
                      </FormControl>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="is_active"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-md border border-border/60 p-3">
                      <div className="space-y-0.5">
                        <FormLabel className="text-xs font-medium text-foreground">{t('activeStatus')}</FormLabel>
                        <DialogDescription className="text-[11px] text-muted-foreground">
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
                
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" size="sm" className="h-8 px-3 text-xs rounded-md" onClick={() => setOpen(false)}>
                    {t('delete.cancel')}
                  </Button>
                  <Button type="submit" size="sm" className="h-8 px-3 text-xs rounded-md" disabled={form.formState.isSubmitting}>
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
          <TableHeader className="bg-muted/30 border-b border-border/40">
            <TableRow className="hover:bg-transparent border-none">
              <TableHead className="pl-4 sm:pl-5 text-[11px] font-medium text-muted-foreground h-9">{t('table.name')}</TableHead>
              <TableHead className="text-[11px] font-medium text-muted-foreground h-9">{t('table.code')}</TableHead>
              <TableHead className="text-[11px] font-medium text-muted-foreground h-9">{t('table.address')}</TableHead>
              <TableHead className="text-[11px] font-medium text-muted-foreground h-9">{t('table.status')}</TableHead>
              <TableHead className="text-right pr-4 sm:pr-5 text-[11px] font-medium text-muted-foreground h-9">{t('table.actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center h-24 text-xs text-muted-foreground">
                  {t('table.loading')}
                </TableCell>
              </TableRow>
            ) : locations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center h-24 text-xs text-muted-foreground">
                  {t('table.empty')}
                </TableCell>
              </TableRow>
            ) : (
              locations.map((loc) => (
                <TableRow key={loc.id} className="border-b border-border/30 hover:bg-muted/20">
                  <TableCell className="pl-4 sm:pl-5 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="h-7 w-7 rounded-md bg-muted/50 border border-border/40 flex items-center justify-center text-muted-foreground shrink-0">
                        <MapPin className="h-3.5 w-3.5" />
                      </div>
                      <span className="font-medium text-xs text-foreground">{loc.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="py-2.5">
                    <span className="text-[11px] font-mono text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded border border-border/40">
                      {loc.code || '-'}
                    </span>
                  </TableCell>
                  <TableCell className="py-2.5 text-xs text-muted-foreground truncate max-w-[200px]">
                    {loc.address || '-'}
                  </TableCell>
                  <TableCell className="py-2.5">
                    {loc.is_active ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-foreground">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {t('badge.active')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />
                        {t('badge.inactive')}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right pr-4 sm:pr-5 py-2.5">
                    <div className="flex items-center justify-end gap-1">
                      <Button className="h-7 w-7 rounded-md hover:bg-muted/50 text-muted-foreground hover:text-foreground" variant="ghost" size="icon" onClick={() => openEditDialog(loc)}>
                        <PenLine className="h-3.5 w-3.5" />
                      </Button>
                      <Button className="h-7 w-7 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive" variant="ghost" size="icon" onClick={() => setLocationToDelete(loc)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>

      <AlertDialog open={!!locationToDelete} onOpenChange={(open) => !open && setLocationToDelete(null)}>
        <AlertDialogContent className="rounded-lg sm:max-w-[400px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-sm font-semibold">{t('delete.title')}</AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground">
              {t('delete.description', { name: locationToDelete?.name || '' })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-8 px-3 text-xs rounded-md">{t('delete.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="h-8 px-3 text-xs rounded-md bg-destructive hover:bg-destructive/90 text-destructive-foreground">{t('delete.confirm')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
