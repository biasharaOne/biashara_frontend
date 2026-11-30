'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Plus, RefreshCcw, CheckCircle2, MessageCircle, Copy, Key, User, Phone, Mail, KeyRound } from 'lucide-react';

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
  FormDescription, 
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

interface SuccessCashierData {
  name: string;
  phone_number: string;
  email?: string;
  username: string;
  password: string;
  pin: string;
}

export function AddStaffDialog({ onSuccess }: { onSuccess: () => void }) {
  const t = useTranslations('Team');
  const [open, setOpen] = useState(false);
  const [successData, setSuccessData] = useState<SuccessCashierData | null>(null);

  const form = useForm<CreateStaffPayload>({
    resolver: zodResolver(CreateStaffSchema),
    defaultValues: {
      name: '',
      phone_number: '',
      email: '',
      password: '',
      pin: '',
      role: 'staff_cashier',
    },
  });

  const generatePassword = (length = 12) => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
    const randomValues = new Uint32Array(length);
    crypto.getRandomValues(randomValues);
    let password = "";
    for (let i = 0; i < length; i++) {
      password += chars.charAt(randomValues[i] % chars.length);
    }
    return password;
  };

  const generatePin = () => {
    const randomValues = new Uint32Array(4);
    crypto.getRandomValues(randomValues);
    let pin = "";
    for (let i = 0; i < 4; i++) {
      pin += (randomValues[i] % 10).toString();
    }
    return pin;
  };

  useEffect(() => {
    if (open) {
      setSuccessData(null);
      form.reset({
        name: '',
        phone_number: '',
        email: '',
        password: generatePassword(),
        pin: generatePin(),
        role: 'staff_cashier',
      });
    }
  }, [open, form]);

  const onSubmit = async (data: CreateStaffPayload) => {
    try {
      const result = await createStaffMember(data);
      toast.success(t('success.created'));
      setSuccessData({
        name: data.name,
        phone_number: data.phone_number,
        email: data.email || '',
        username: result.username || data.username || data.phone_number,
        password: data.password,
        pin: data.pin,
      });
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
      <Button onClick={() => setOpen(true)} size="sm" className="h-8 rounded-md px-3 text-xs font-medium shadow-none">
        <Plus className="mr-1.5 size-3.5" />
        {t('addStaff')}
      </Button>
      <DialogContent className="sm:max-w-[460px] rounded-lg">
        {successData ? (
          <div className="flex flex-col items-center justify-center space-y-5 py-4 text-center">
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
                  <User className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">{t('form.fullName')}</p>
                  <p className="text-sm font-semibold">{successData.name} <span className="text-xs text-muted-foreground font-normal">(@{successData.username})</span></p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="bg-background p-2 rounded-lg border">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">{t('form.phoneNumber')}</p>
                  <p className="text-sm font-semibold">{successData.phone_number}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="bg-background p-2 rounded-lg border">
                  <Key className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">{t('form.password')}</p>
                  <p className="font-mono text-sm font-bold tracking-wide">{successData.password}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="bg-background p-2 rounded-lg border">
                  <KeyRound className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">{t('form.pin')}</p>
                  <p className="font-mono text-base font-black text-primary tracking-widest">{successData.pin}</p>
                </div>
              </div>
            </div>
            
            <div className="flex w-full space-x-3 pt-2">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setOpen(false)}
              >
                {t('form.done')}
              </Button>
              <Button 
                className="flex-1 bg-[#25D366] hover:bg-[#128C7E] text-white gap-2 font-semibold"
                onClick={() => {
                  const terminalUrl = window.location.origin.replace(':3001', ':3003');
                  const msg = `Hello ${successData.name}, your cashier account on Biashara POS is ready:\n- Phone: ${successData.phone_number}\n- Username: ${successData.username}\n- Password: ${successData.password}\n- 4-Digit Security PIN: ${successData.pin}\n\nAccess terminal at: ${terminalUrl}`;
                  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
                }}
              >
                <MessageCircle className="h-4 w-4" />
                {t('form.shareWhatsApp')}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">{t('addStaff')}</DialogTitle>
              <DialogDescription className="text-xs">
                {t('addStaffDesc')}
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5 pt-1">
                {/* Full Name */}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold">{t('form.fullName')} *</FormLabel>
                      <FormControl>
                        <Input placeholder={t('form.fullNamePlaceholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Phone Number */}
                <FormField
                  control={form.control}
                  name="phone_number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold">{t('form.phoneNumber')} *</FormLabel>
                      <FormControl>
                        <Input type="tel" placeholder={t('form.phoneNumberPlaceholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Email Address (Optional) */}
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold">{t('form.email')}</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder={t('form.emailPlaceholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Password with generator */}
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold">{t('form.password')} *</FormLabel>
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

                {/* 4-Digit Security PIN */}
                <FormField
                  control={form.control}
                  name="pin"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <FormLabel className="text-xs font-semibold">{t('form.pin')} *</FormLabel>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-6 text-[10px] text-muted-foreground hover:text-primary px-1.5"
                          onClick={() => form.setValue('pin', generatePin())}
                        >
                          Auto-generate PIN
                        </Button>
                      </div>
                      <FormControl>
                        <Input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          placeholder={t('form.pinPlaceholder')}
                          className="font-mono text-center tracking-widest text-base font-bold"
                          {...field}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                            field.onChange(val);
                          }}
                        />
                      </FormControl>
                      <FormDescription className="text-[10px]">
                        {t('form.pinHelp')}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Role (Staff Cashier by default) */}
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold">{t('form.role')}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder={t('form.rolePlaceholder')}>
                              {field.value === 'staff_manager' ? t('roles.managerDesc') : t('roles.cashierDesc')}
                            </SelectValue>
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="staff_cashier">{t('roles.cashierDesc')}</SelectItem>
                          <SelectItem value="staff_manager">{t('roles.managerDesc')}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="flex justify-end pt-3">
                  <Button type="submit" className="w-full sm:w-auto" disabled={form.formState.isSubmitting}>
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
