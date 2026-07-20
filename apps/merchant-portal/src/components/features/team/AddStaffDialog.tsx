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
  const t = useTranslations('Team');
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
        .catch(() => toast.error(t('error.loadWarehouses')))
        .finally(() => setIsLoadingWarehouses(false));
      form.reset();
    }
  }, [open, form]);

  const onSubmit = async (data: CreateStaffPayload) => {
    try {
      await createStaffMember(data);
      toast.success(t('success.created'));
      setOpen(false);
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || t('error.create'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button onClick={() => setOpen(true)}>
        <Plus className="mr-2 h-4 w-4" />
        {t('addStaff')}
      </Button>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t('addStaff')}</DialogTitle>
          <DialogDescription>
            {t('addStaffDesc')}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('form.fullName')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('form.fullNamePlaceholder')} {...field} />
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
                  <FormLabel>{t('form.username')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('form.usernamePlaceholder')} {...field} />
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
                  <FormLabel>{t('form.password')}</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder={t('form.passwordPlaceholder')} {...field} />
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
                  <FormLabel>{t('form.role')}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder={t('form.rolePlaceholder')}>
                          {field.value === 'staff_manager' ? t('roles.managerDesc') : field.value === 'staff_cashier' ? t('roles.cashierDesc') : t('form.rolePlaceholder')}
                        </SelectValue>
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="staff_manager">{t('roles.managerDesc')}</SelectItem>
                      <SelectItem value="staff_cashier">{t('roles.cashierDesc')}</SelectItem>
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
                  <FormLabel>{t('form.location')}</FormLabel>
                  <Select 
                    onValueChange={(val) => field.onChange([val])} 
                    defaultValue={field.value?.[0]}
                    value={field.value?.[0]}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full" disabled={isLoadingWarehouses}>
                        <SelectValue placeholder={isLoadingWarehouses ? t('form.loadingWarehouses') : t('form.locationPlaceholder')}>
                          {field.value?.[0] ? warehouses.find(wh => wh.id.toString() === field.value?.[0])?.name || t('form.locationPlaceholder') : isLoadingWarehouses ? t('form.loadingWarehouses') : t('form.locationPlaceholder')}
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
                {form.formState.isSubmitting ? t('form.creating') : t('form.create')}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
