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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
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
    required_error: "Please select a role.",
  }),
});

interface AddEmployeeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddEmployeeDialog({ open, onOpenChange }: AddEmployeeDialogProps) {
  const t = useTranslations('Users.addEmployee');
  const { createEmployee } = useUserActions();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "staff",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      await createEmployee.mutateAsync(values);
      form.reset();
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

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-black uppercase tracking-widest text-muted-foreground/60">{t('nameLabel')}</FormLabel>
                  <FormControl>
                    <Input placeholder="Jean Dupont" className="rounded-xl h-11 bg-background/50" {...field} />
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
                  <FormLabel className="text-xs font-black uppercase tracking-widest text-muted-foreground/60">{t('emailLabel')}</FormLabel>
                  <FormControl>
                    <Input placeholder="employee@boutika.io" className="rounded-xl h-11 bg-background/50" {...field} />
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
                  <FormLabel className="text-xs font-black uppercase tracking-widest text-muted-foreground/60">{t('roleLabel')}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="rounded-xl h-11 bg-background/50">
                        <SelectValue placeholder={t('rolePlaceholder')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="rounded-xl border-border/50">
                      <SelectItem value="staff" className="rounded-lg">{t('roles.staff')}</SelectItem>
                      <SelectItem value="admin" className="rounded-lg">{t('roles.admin')}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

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
        </Form>
      </DialogContent>
    </Dialog>
  );
}
