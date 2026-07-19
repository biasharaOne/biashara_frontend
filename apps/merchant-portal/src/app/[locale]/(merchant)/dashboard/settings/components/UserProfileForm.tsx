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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authService } from '@/api/auth';
import { useAuthStore } from '@/store/useAuthStore';
import { User, Phone } from 'lucide-react';

const userProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email(),
  phone_number: z.string().optional(),
});

type UserProfileFormValues = z.infer<typeof userProfileSchema>;

export function UserProfileForm() {
  const { user, setAuth } = useAuthStore();
  const [isLoading, setIsLoading] = React.useState(false);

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
      // Exclude email as it is read-only
      const updateData = {
        name: data.name,
        ...(data.phone_number ? { phone_number: data.phone_number } : {}),
      };

      const updatedUser = await authService.updateProfile(user.id, updateData);
      
      // Update global auth state
      setAuth({
        ...user,
        ...updatedUser,
      });

      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="border-none shadow-none bg-transparent">
      <CardHeader className="px-0 pt-0">
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <User className="h-5 w-5 text-primary" />
          Personal Profile
        </CardTitle>
        <CardDescription>
          Update your personal account information. Your email address is used for login and cannot be changed here.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input type="email" disabled {...field} className="bg-muted/50" />
                    </FormControl>
                    <FormDescription>
                      Your email cannot be changed.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Phone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="+1234567890" className="pl-10" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" disabled={isLoading} className="mt-4">
              {isLoading ? 'Saving Changes...' : 'Save Profile Changes'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
