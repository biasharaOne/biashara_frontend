'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { 
  User as UserIcon, 
  Shield, 
  Mail, 
  Store, 
  Calendar, 
  Clock, 
  Activity,
  History,
  ShieldCheck,
  ShieldAlert,
  Fingerprint,
  LockKeyhole,
  ExternalLink
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { User, useUserActions } from '@/hooks/useUsers';
import { Link } from '@/i18n/routing';

interface UserDetailSheetProps {
  user: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserDetailSheet({ user, open, onOpenChange }: UserDetailSheetProps) {
  const t = useTranslations('Users');
  const tr = useTranslations('Users.roles');
  const { impersonateUser } = useUserActions();

  if (!user) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl w-full p-0 border-l-0 shadow-2xl">
        <ScrollArea className="h-full">
          <div className="p-8 space-y-8">
            <SheetHeader>
              <div className="flex items-center justify-between">
                <Badge variant={user.is_active ? 'secondary' : 'destructive'} className="uppercase tracking-widest text-[10px] px-3 py-1">
                  {user.is_active ? 'Active' : 'Deactivated'}
                </Badge>
                <div className="flex gap-2">
                  {user.must_change_password && (
                    <Badge className="bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border-amber-500/20 uppercase tracking-widest text-[10px] px-3 py-1 gap-1">
                      <LockKeyhole className="size-3" />
                      Must Reset
                    </Badge>
                  )}
                  <Badge variant="outline" className="uppercase tracking-widest text-[10px] px-3 py-1 bg-primary/5 text-primary border-primary/20">
                    {tr(user.role)}
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center gap-6 mt-6">
                <Avatar className="size-20 rounded-2xl border-2 border-background shadow-lg">
                  <AvatarFallback className="bg-primary/5 text-primary text-2xl font-bold rounded-2xl">
                    {user.name.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                  <SheetTitle className="text-3xl font-bold tracking-tight">{user.name}</SheetTitle>
                  <div className="flex items-center gap-1.5 text-muted-foreground font-medium">
                    <Mail className="size-4" />
                    <span className="text-sm">{user.email}</span>
                  </div>
                </div>
              </div>
            </SheetHeader>

            <div className="grid grid-cols-2 gap-4">
              <Button 
                variant="outline" 
                className="rounded-xl gap-2 h-11"
                nativeButton={false}
                render={<Link href={`/admin-dashboard/system/logs?user_id=${user.id}`} />}
              >
                <History className="size-4 text-emerald-500" />
                Forensic Trail
              </Button>
              <Button 
                variant="outline" 
                className="rounded-xl gap-2 h-11"
                onClick={() => impersonateUser.mutate(user.id)}
                disabled={impersonateUser.isPending}
              >
                <ShieldCheck className={cn("size-4 text-blue-500", impersonateUser.isPending && "animate-pulse")} />
                Quick Login
              </Button>
            </div>

            <Separator />

            {/* Status & Security */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Shield className="size-3.5" />
                Security & Status
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className={cn(
                  "flex items-center gap-3 p-4 rounded-xl border",
                  user.is_verified ? "bg-emerald-500/5 border-emerald-500/10" : "bg-orange-500/5 border-orange-500/10"
                )}>
                  {user.is_verified ? <ShieldCheck className="size-5 text-emerald-500" /> : <ShieldAlert className="size-5 text-orange-500" />}
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Email Status</span>
                    <span className="text-sm font-medium">{user.is_verified ? 'Verified' : 'Unverified'}</span>
                  </div>
                </div>
                <div className={cn(
                  "flex items-center gap-3 p-4 rounded-xl border",
                  user.is_active ? "bg-blue-500/5 border-blue-500/10" : "bg-red-500/5 border-red-500/10"
                )}>
                  {user.is_active ? <ShieldCheck className="size-5 text-blue-500" /> : <ShieldAlert className="size-5 text-red-500" />}
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Account</span>
                    <span className="text-sm font-medium">{user.is_active ? 'Active' : 'Disabled'}</span>
                  </div>
                </div>
              </div>
            </section>

            <Separator />

            {/* Organization Context */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Store className="size-3.5" />
                Organization Context
              </div>
              {user.tenant ? (
                <div className="p-4 rounded-xl border bg-muted/20 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="size-10 rounded-lg bg-primary/5 flex items-center justify-center text-primary font-bold">
                      {user.tenant.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold">{user.tenant.name}</span>
                      <span className="text-xs text-muted-foreground font-mono">{user.tenant.subdomain}.boutika.com</span>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="rounded-full h-8 w-8"
                    nativeButton={false}
                    render={<Link href={`/admin-dashboard/tenants?search=${user.tenant.subdomain}`} />}
                  >
                    <ExternalLink className="size-4 opacity-40 hover:opacity-100" />
                  </Button>
                </div>
              ) : (
                <div className="p-8 rounded-xl border border-dashed text-center space-y-2 bg-muted/5">
                  <UserIcon className="size-8 mx-auto text-muted-foreground/30" />
                  <p className="text-sm font-medium text-muted-foreground">No tenant association</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Platform Admin Level</p>
                </div>
              )}
            </section>

            <Separator />

            {/* Activity Metadata */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Clock className="size-3.5" />
                Session Metadata
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase">
                    <Clock className="size-3" />
                    Last Activity
                  </div>
                  <div className="text-sm font-medium">
                    {user.last_login ? new Date(user.last_login).toLocaleString() : 'Never logged in'}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase">
                    <Calendar className="size-3" />
                    Member Since
                  </div>
                  <div className="text-sm font-medium">
                    {new Date(user.date_joined).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </section>

            <Separator />

            {/* System Forensics */}
            <section className="space-y-4 pb-12">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Fingerprint className="size-3.5" />
                System Forensics
              </div>
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-muted/30 border border-muted-foreground/10 space-y-1">
                  <div className="text-[10px] font-bold text-muted-foreground uppercase">User Identity UUID</div>
                  <div className="text-xs font-mono break-all">{user.id}</div>
                </div>
              </div>
            </section>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
