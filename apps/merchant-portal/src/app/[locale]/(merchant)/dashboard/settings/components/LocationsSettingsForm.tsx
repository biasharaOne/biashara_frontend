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
  const t = useTranslations('Settings');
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
      toast.success('Location created successfully');
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      setOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to save location');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateWarehousePayload }) => updateWarehouse(id, data),
    onSuccess: () => {
      toast.success('Location updated successfully');
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      setOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to save location');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteWarehouse,
    onSuccess: () => {
      toast.success('Location deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      setLocationToDelete(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete location');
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
            Locations & Points of Sale
          </CardTitle>
          <CardDescription className="text-sm font-normal text-muted-foreground">
            Manage your physical stores, warehouses, and inventory zones.
          </CardDescription>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <Button className="rounded-full shadow-sm" size="sm" onClick={openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Add Location
          </Button>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingLocation ? 'Edit Location' : 'Add New Location'}</DialogTitle>
              <DialogDescription>
                {editingLocation ? 'Update details for this location.' : 'Create a new warehouse or point of sale to track inventory and assign staff.'}
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Downtown Store" {...field} />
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
                      <FormLabel>Internal Code (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="WH-01" {...field} />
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
                      <FormLabel>Address (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="123 Main St..." {...field} />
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
                        <FormLabel className="text-base">Active Status</FormLabel>
                        <DialogDescription>
                          Can this location be used for operations?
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
                    {form.formState.isSubmitting ? 'Saving...' : (editingLocation ? 'Save Changes' : 'Create Location')}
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
              <TableHead className="pl-6">Location Name</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right pr-6">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                  Loading locations...
                </TableCell>
              </TableRow>
            ) : locations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                  No locations found. Add your first location above.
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
                      <Badge variant="secondary" className="bg-secondary text-secondary-foreground hover:bg-secondary/80">Active</Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground">Inactive</Badge>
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
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the location "{locationToDelete?.name}" and remove its data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
