'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Plus, RefreshCcw, CheckCircle2, MessageCircle, Copy, Key, User } from 'lucide-react';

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
  const [successData, setSuccessData] = useState<{name: string, username: string, password: string} | null>(null);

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

  const generatePassword = (length = 16) => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    
    // Create a typed array to hold random 32-bit unsigned integers
    const randomValues = new Uint32Array(length);
    
    // Populate the array with cryptographically secure random numbers
    crypto.getRandomValues(randomValues);
    
    let password = "";
    for (let i = 0; i < length; i++) {
      // Use the secure random number modulo the characters length
      password += chars.charAt(randomValues[i] % chars.length);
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
      form.reset({
        name: '',
        username: '',
        password: generatePassword(),
        role: 'staff_cashier',
        assigned_warehouses: [],
      });
    }
  }, [open, form, t]);

  const onSubmit = async (data: CreateStaffPayload) => {
    try {
      await createStaffMember(data);
      toast.success(t('success.created'));
      setSuccessData({ name: data.name, username: data.username, password: data.password });
      onSuccess();
    } catch (error: any) {
      let errorMessage = t('error.create');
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
    <Dialog open={open} onOpenChange={setOpen}>
      <Button onClick={() => setOpen(true)}>
        <Plus className="mr-2 h-4 w-4" />
        {t('addStaff')}
      </Button>
      <DialogContent className="sm:max-w-[425px]">
        {successData ? (
          <div className="flex flex-col items-center justify-center space-y-6 py-6 text-center">
            <DialogHeader className="flex flex-col items-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-500" />
              </div>
              <DialogTitle className="text-2xl font-bold">{t('form.successScreenTitle')}</DialogTitle>
              <DialogDescription className="text-center pt-2">
                {t('form.successScreenDesc')}
              </DialogDescription>
            </DialogHeader>
            
            <div className="bg-muted w-full rounded-xl p-5 space-y-4 text-left border shadow-inner">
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
                onClick={() => setOpen(false)}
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
                        <div className="flex gap-2">
                          <Input type="text" placeholder={t('form.passwordPlaceholder')} {...field} />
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
                    {form.formState.isSubmitting ? t('form.creating') : t('form.create')}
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
