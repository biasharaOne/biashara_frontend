'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { RefreshCcw, CheckCircle2, MessageCircle, Copy, Key, User } from 'lucide-react';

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
  const [successData, setSuccessData] = useState<{name: string, username: string, password: string} | null>(null);

  const form = useForm<EditStaffPayload>({
    resolver: zodResolver(EditStaffSchema),
    defaultValues: {
      name: '',
      phone_number: '',
      email: '',
      username: '',
      role: 'staff_cashier',
      assigned_warehouses: [],
    },
  });

  const generatePassword = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let password = "";
    for (let i = 0; i < 10; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  };

  useEffect(() => {
    if (open) {
      setSuccessData(null);
      setIsLoadingWarehouses(true);
      fetchWarehouses()
        .then(setWarehouses)
        .catch(() => toast.error(t('error.loadWarehouses')))
        .finally(() => setIsLoadingWarehouses(false));
      
      if (user) {
        form.reset({
          name: user.name || '',
          phone_number: user.phone_number || '',
          email: user.email || '',
          username: user.username || '',
          password: '',
          role: user.role === 'STAFF_MANAGER' || user.role === 'staff_manager' ? 'staff_manager' : 'staff_cashier',
          assigned_warehouses: user.assigned_warehouses?.map((w: any) => w.id.toString()) || [],
        });
      }
    }
  }, [open, user, form, t]);

  const onSubmit = async (data: EditStaffPayload) => {
    try {
      const payload = { ...data };
      if (!payload.password) {
        delete payload.password;
      }

      await updateStaffMember(user.id, payload);
      toast.success(t('success.updated'));
      if (data.password) {
        setSuccessData({ 
          name: data.name || user.name, 
          username: data.username || user.username, 
          password: data.password 
        });
        onSuccess();
      } else {
        onOpenChange(false);
        onSuccess();
      }
    } catch (error: any) {
      let errorMessage = t('error.update');
      const responseData = error.response?.data;
      
      if (responseData) {
        if (responseData.details && typeof responseData.details === 'object') {
          const firstKey = Object.keys(responseData.details)[0];
          if (firstKey) {
            errorMessage = `${firstKey}: ${responseData.details[firstKey][0]}`;
          }
        } else if (responseData.message) {
          errorMessage = responseData.message;
        } else if (responseData.detail) {
          errorMessage = responseData.detail;
        }
      }
      
      toast.error(errorMessage);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] rounded-lg">
        {successData ? (
          <div className="flex flex-col items-center justify-center space-y-4 py-4 text-center">
            <DialogHeader className="flex flex-col items-center">
              <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-md bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                <CheckCircle2 className="size-5" />
              </div>
              <DialogTitle className="text-base font-semibold">{t('form.successScreenTitle')}</DialogTitle>
              <DialogDescription className="text-center pt-1 text-xs">
                {t('form.successScreenDesc')}
              </DialogDescription>
            </DialogHeader>
            
            <div className="bg-muted/40 w-full rounded-md p-3.5 space-y-2.5 text-left border border-border/60">
              <div className="flex items-center space-x-3">
                <div className="bg-background p-2 rounded-lg border">
                  <User className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{t('form.username')}</p>
                  <p className="font-semibold">{successData.username}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="bg-background p-2 rounded-lg border">
                  <Key className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{t('form.password')}</p>
                  <p className="font-mono font-semibold tracking-wide">{successData.password}</p>
                </div>
              </div>
            </div>
            
            <div className="flex w-full space-x-3 pt-4">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => onOpenChange(false)}
              >
                {t('form.done')}
              </Button>
              <Button 
                className="flex-1 bg-[#25D366] hover:bg-[#128C7E] text-white"
                onClick={() => {
                  const msg = t('form.whatsappMessage', { 
                    name: successData.name, 
                    username: successData.username, 
                    password: successData.password, 
                    url: window.location.origin 
                  });
                  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
                }}
              >
                <MessageCircle className="mr-2 h-4 w-4" />
                {t('form.shareWhatsApp')}
              </Button>
            </div>
          </div>
        ) : (
          <>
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
                  name="phone_number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('form.phoneNumber')}</FormLabel>
                      <FormControl>
                        <Input type="tel" placeholder={t('form.phoneNumberPlaceholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('form.email')}</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder={t('form.emailPlaceholder')} {...field} />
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
                      <FormLabel>{t('form.passwordReset')}</FormLabel>
                      <FormControl>
                        <div className="flex gap-2">
                          <Input type="text" placeholder={t('form.passwordResetPlaceholder')} {...field} />
                          <Button 
                            type="button" 
                            variant="outline" 
                            size="icon"
                            onClick={() => form.setValue('password', generatePassword())}
                            title={t('form.generatePassword')}
                          >
                            <RefreshCcw className="h-4 w-4" />
                          </Button>
                        </div>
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
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
