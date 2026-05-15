'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useUserActions } from '@/hooks/useUsers';
import { Loader2, UserPlus } from 'lucide-react';

const formSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  role: z.enum(['staff', 'admin'], {
    errorMap: () => ({ message: "Please select a role." }),
  }),
});

type FormValues = z.infer<typeof formSchema>;

interface AddEmployeeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddEmployeeDialog({ open, onOpenChange }: AddEmployeeDialogProps) {
  const t = useTranslations('Users.addEmployee');
  const { createEmployee } = useUserActions();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "staff",
    },
  });

  const selectedRole = watch('role');

  async function onSubmit(values: FormValues) {
    try {
      await createEmployee.mutateAsync(values);
      reset();
      onOpenChange(false);
    } catch (error) {
      // Error is handled in the mutation
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] rounded-[2rem] border-none shadow-2xl bg-card/95 backdrop-blur-2xl">
        <DialogHeader>
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4">
            <UserPlus className="size-6" />
          </div>
          <DialogTitle className="text-2xl font-bold tracking-tight">{t('title')}</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {t('description')}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-4">
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground/60">{t('nameLabel')}</Label>
            <Input 
              {...register('name')}
              placeholder="Jean Dupont" 
              className="rounded-xl h-11 bg-background/50" 
            />
            {errors.name && <p className="text-[10px] font-bold text-destructive uppercase tracking-widest mt-1">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground/60">{t('emailLabel')}</Label>
            <Input 
              {...register('email')}
              placeholder="employee@boutika.io" 
              className="rounded-xl h-11 bg-background/50" 
            />
            {errors.email && <p className="text-[10px] font-bold text-destructive uppercase tracking-widest mt-1">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground/60">{t('roleLabel')}</Label>
            <Select 
              onValueChange={(val) => setValue('role', val as 'staff' | 'admin')} 
              defaultValue={selectedRole}
            >
              <SelectTrigger className="rounded-xl h-11 bg-background/50">
                <SelectValue placeholder={t('rolePlaceholder')} />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border/50">
                <SelectItem value="staff" className="rounded-lg">{t('roles.staff')}</SelectItem>
                <SelectItem value="admin" className="rounded-lg">{t('roles.admin')}</SelectItem>
              </SelectContent>
            </Select>
            {errors.role && <p className="text-[10px] font-bold text-destructive uppercase tracking-widest mt-1">{errors.role.message}</p>}
          </div>

          <DialogFooter className="pt-4">
            <Button 
              type="submit" 
              className="w-full rounded-xl h-11 bg-primary text-primary-foreground hover:opacity-90 font-bold transition-all shadow-lg shadow-primary/20"
              disabled={createEmployee.isPending}
            >
              {createEmployee.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t('submitButton')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
