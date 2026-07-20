'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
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

import { EditStaffSchema, EditStaffPayload, updateStaffMember } from '@/api/team';
import { fetchWarehouses, Warehouse } from '@/api/inventory/warehouses';

interface EditStaffDialogProps {
  user: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function EditStaffDialog({ user, open, onOpenChange, onSuccess }: EditStaffDialogProps) {
  const t = useTranslations('Team');
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [isLoadingWarehouses, setIsLoadingWarehouses] = useState(true);

  const form = useForm<EditStaffPayload>({
    resolver: zodResolver(EditStaffSchema),
    defaultValues: {
      name: '',
      username: '',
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
      
      if (user) {
        form.reset({
          name: user.name || '',
          username: user.username || '',
          role: user.role === 'STAFF_MANAGER' || user.role === 'staff_manager' ? 'staff_manager' : 'staff_cashier',
          assigned_warehouses: user.assigned_warehouses?.map((w: any) => w.id.toString()) || [],
        });
      }
    }
  }, [open, user, form, t]);

  const onSubmit = async (data: EditStaffPayload) => {
    try {
      await updateStaffMember(user.id, data);
      toast.success(t('success.updated'));
      onOpenChange(false);
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || t('error.update'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t('editStaff')}</DialogTitle>
          <DialogDescription>
            {t('editStaffDesc')}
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
                {form.formState.isSubmitting ? t('form.updating') : t('form.update')}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
