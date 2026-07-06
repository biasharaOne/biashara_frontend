'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Plus, MapPin } from 'lucide-react';
import { useTranslations } from 'next-intl';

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
  fetchWarehouses, 
  createWarehouse, 
  Warehouse, 
  CreateWarehouseSchema, 
  CreateWarehousePayload 
} from '@/api/inventory/warehouses';

export function LocationsSettingsForm() {
  const t = useTranslations('Settings');
  const [locations, setLocations] = useState<Warehouse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const form = useForm<CreateWarehousePayload>({
    resolver: zodResolver(CreateWarehouseSchema),
    defaultValues: {
      name: '',
      code: '',
      address: '',
      is_active: true,
    },
  });

  const loadLocations = async () => {
    setIsLoading(true);
    try {
      const data = await fetchWarehouses();
      setLocations(data);
    } catch (error) {
      toast.error('Failed to load locations');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLocations();
  }, []);

  const onSubmit = async (data: CreateWarehousePayload) => {
    try {
      await createWarehouse(data);
      toast.success('Location created successfully');
      setOpen(false);
      form.reset();
      loadLocations();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to create location');
    }
  };

  return (
    <Card className="border-0 shadow-lg shadow-slate-200/40 rounded-3xl overflow-hidden ring-1 ring-slate-200/50 bg-white/50 backdrop-blur-xl">
      <CardHeader className="border-b border-slate-100/50 bg-white/40 pb-6 flex flex-row items-start justify-between">
        <div>
          <CardTitle className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-500 bg-clip-text text-transparent">
            Locations & Points of Sale
          </CardTitle>
          <CardDescription className="text-sm font-medium text-slate-500">
            Manage your physical stores, warehouses, and inventory zones.
          </CardDescription>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <Button className="rounded-full shadow-sm" size="sm" onClick={() => setOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Location
          </Button>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Location</DialogTitle>
              <DialogDescription>
                Create a new warehouse or point of sale to track inventory and assign staff.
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
                    {form.formState.isSubmitting ? 'Creating...' : 'Create Location'}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      
      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow>
              <TableHead className="pl-6">Location Name</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                  Loading locations...
                </TableCell>
              </TableRow>
            ) : locations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                  No locations found. Add your first location above.
                </TableCell>
              </TableRow>
            ) : (
              locations.map((loc) => (
                <TableRow key={loc.id} className="hover:bg-slate-50/50">
                  <TableCell className="pl-6 flex items-center gap-3">
                    <div className="bg-indigo-50 text-indigo-600 p-2 rounded-lg">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <span className="font-medium text-slate-700">{loc.name}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-slate-500 font-medium bg-slate-100 px-2 py-1 rounded-md">
                      {loc.code || '-'}
                    </span>
                  </TableCell>
                  <TableCell className="text-slate-500 truncate max-w-[200px]">
                    {loc.address || '-'}
                  </TableCell>
                  <TableCell>
                    {loc.is_active ? (
                      <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50">Active</Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-slate-100 text-slate-700 hover:bg-slate-100">Inactive</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
