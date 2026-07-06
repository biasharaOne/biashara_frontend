'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';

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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';

import { CreateStaffSchema, CreateStaffPayload, createStaffMember } from '@/api/team';
import { fetchWarehouses, Warehouse } from '@/api/inventory/warehouses';

export function AddStaffDialog({ onSuccess }: { onSuccess: () => void }) {
  const t = useTranslations('settings'); // or team translation namespace
  const [open, setOpen] = useState(false);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [isLoadingWarehouses, setIsLoadingWarehouses] = useState(true);

  const form = useForm<CreateStaffPayload>({
    resolver: zodResolver(CreateStaffSchema),
    defaultValues: {
      name: '',
      username: '',
      password: '',
      role: 'staff_cashier',
      assigned_warehouses: [],
    },
  });

  useEffect(() => {
    if (open) {
      setIsLoadingWarehouses(true);
      fetchWarehouses()
        .then(setWarehouses)
        .catch(() => toast.error('Failed to load warehouses'))
        .finally(() => setIsLoadingWarehouses(false));
      form.reset();
    }
  }, [open, form]);

  const onSubmit = async (data: CreateStaffPayload) => {
    try {
      await createStaffMember(data);
      toast.success('Staff member created successfully');
      setOpen(false);
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to create staff member');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button onClick={() => setOpen(true)}>
        <Plus className="mr-2 h-4 w-4" />
        Add Staff Member
      </Button>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Staff Member</DialogTitle>
          <DialogDescription>
            Create a new account for your staff. They will use this username and password to log in.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input placeholder="john.cashier" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Temporary Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="******" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a role">
                          {field.value === 'staff_manager' ? 'Manager (Admin Access)' : field.value === 'staff_cashier' ? 'Cashier (POS Only)' : 'Select a role'}
                        </SelectValue>
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="staff_manager">Manager (Admin Access)</SelectItem>
                      <SelectItem value="staff_cashier">Cashier (POS Only)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="assigned_warehouses"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Assign to Zone (Warehouse)</FormLabel>
                  <Select 
                    onValueChange={(val) => field.onChange([val])} 
                    defaultValue={field.value?.[0]}
                    value={field.value?.[0]}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full" disabled={isLoadingWarehouses}>
                        <SelectValue placeholder={isLoadingWarehouses ? "Loading..." : "Select a warehouse"}>
                          {field.value?.[0] ? warehouses.find(wh => wh.id.toString() === field.value?.[0])?.name || "Select a warehouse" : isLoadingWarehouses ? "Loading..." : "Select a warehouse"}
                        </SelectValue>
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {warehouses.map(wh => (
                        <SelectItem key={wh.id} value={wh.id.toString()}>
                          {wh.name} {wh.code ? `(${wh.code})` : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Creating...' : 'Create Staff Member'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
