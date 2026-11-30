'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { authService } from '@/api/auth';
import { useAuthStore } from '@/store/useAuthStore';
import { Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';

const userProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email(),
  phone_number: z.string().optional(),
});

type UserProfileFormValues = z.infer<typeof userProfileSchema>;

export function UserProfileForm() {
  const { user, setAuth } = useAuthStore();
  const [isLoading, setIsLoading] = React.useState(false);
  const t = useTranslations('Settings.personal');

  const form = useForm<UserProfileFormValues>({
    resolver: zodResolver(userProfileSchema),
    values: {
      name: user?.name || '',
      email: user?.email || '',
      phone_number: user?.phone_number || '',
    },
  });

  async function onSubmit(data: UserProfileFormValues) {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const updateData = {
        name: data.name,
        ...(data.phone_number ? { phone_number: data.phone_number } : {}),
      };

      const updatedUser = await authService.updateProfile(user.id, updateData);
      
      setAuth({
        ...user,
        ...updatedUser,
      });

      toast.success(t('success'));
    } catch (error: any) {
      toast.error(error.response?.data?.detail || t('error'));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="rounded-lg border border-border/60 bg-card overflow-hidden">
      <CardHeader className="p-4 sm:p-5 border-b border-border/40">
        <CardTitle className="text-sm font-semibold">{t('title')}</CardTitle>
        <CardDescription className="text-xs text-muted-foreground mt-0.5">
          {t('description')}
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-medium">{t('fullName')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('fullNamePlaceholder')} {...field} className="h-8 text-xs rounded-md border-border/60" />
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-medium">{t('email')}</FormLabel>
                    <FormControl>
                      <Input type="email" disabled {...field} className="h-8 text-xs rounded-md border-border/60 bg-muted/30 text-muted-foreground" />
                    </FormControl>
                    <FormDescription className="text-[11px] text-muted-foreground/70">
                      {t('emailDesc')}
                    </FormDescription>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone_number"
                render={({ field }) => (
                  <FormItem className="space-y-1.5 sm:col-span-2">
                    <FormLabel className="text-xs font-medium">{t('phone')}</FormLabel>
                    <FormControl>
                      <div className="relative max-w-xs">
                        <Phone className="absolute left-2.5 top-2.5 size-3 text-muted-foreground" />
                        <Input placeholder={t('phonePlaceholder')} className="h-8 pl-8 text-xs rounded-md border-border/60" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
          <CardFooter className="px-4 py-3 sm:px-5 bg-muted/15 border-t border-border/40 flex items-center justify-between">
            <p className="text-[11px] text-muted-foreground">Your identity details are private to your workspace.</p>
            <Button type="submit" size="sm" disabled={isLoading} className="h-8 px-3 text-xs font-medium rounded-md">
              {isLoading ? t('saving') : t('save')}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
