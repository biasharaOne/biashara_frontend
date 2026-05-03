'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { 
  Store, 
  Globe, 
  Mail, 
  Phone, 
  CreditCard, 
  Calendar, 
  Database, 
  ShieldCheck,
  ExternalLink,
  Activity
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
import { Button } from '@/components/ui/button';
import { Tenant } from '@/hooks/useTenants';
import { Link } from '@/i18n/routing';

interface TenantDetailSheetProps {
  tenant: Tenant | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TenantDetailSheet({ tenant, open, onOpenChange }: TenantDetailSheetProps) {
  const t = useTranslations('Tenants.details');
  const tp = useTranslations('Tenants.plans');

  if (!tenant) return null;

  const formatBytes = (bytes: number) => {
    const gb = bytes / (1024 * 1024 * 1024);
    if (gb >= 1) return `${gb.toFixed(2)} GB`;
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(0)} MB`;
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl w-full p-0 border-l-0 shadow-2xl">
        <ScrollArea className="h-full">
          <div className="p-8 space-y-8">
            <SheetHeader>
              <div className="flex items-center justify-between">
                <Badge variant={tenant.is_active ? 'secondary' : 'destructive'} className="uppercase tracking-widest text-[10px] px-3 py-1">
                  {tenant.is_active ? 'Active' : 'Suspended'}
                </Badge>
                <Badge variant="outline" className="uppercase tracking-widest text-[10px] px-3 py-1 bg-primary/5 text-primary border-primary/20">
                  {tp((tenant.subscription?.plan_name.split(' ')[0].toLowerCase() || 'free') as any)}
                </Badge>
              </div>
              
              <div className="flex items-center gap-6 mt-6">
                <Avatar className="size-20 rounded-2xl border-2 border-background shadow-lg">
                  <AvatarImage src={tenant.business_profile?.logo || ''} />
                  <AvatarFallback className="bg-primary/5 text-primary text-2xl font-bold rounded-2xl">
                    {tenant.name.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                  <SheetTitle className="text-3xl font-bold tracking-tight">{tenant.name}</SheetTitle>
                  <div className="flex items-center gap-1.5 text-muted-foreground font-medium">
                    <Globe className="size-4" />
                    <span className="text-sm">{tenant.subdomain}.boutika.com</span>
                  </div>
                </div>
              </div>
            </SheetHeader>

            <div className="grid grid-cols-2 gap-4">
              <Button 
                variant="outline" 
                className="rounded-xl gap-2 h-11" 
                nativeButton={false}
                render={<Link href={`/admin-dashboard/system/logs?tenant_id=${tenant.id}`} />}
              >
                <Activity className="size-4 text-emerald-500" />
                View Audit Logs
              </Button>
              <Button variant="outline" className="rounded-xl gap-2 h-11">
                <ExternalLink className="size-4 text-blue-500" />
                Visit Store
              </Button>
            </div>

            <Separator />

            {/* Business Profile */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Store className="size-3.5" />
                Business Contact
              </div>
              <div className="grid grid-cols-1 gap-3">
                <div className="flex items-center gap-3 p-4 rounded-xl border bg-muted/20">
                  <Mail className="size-4 text-primary/60" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Email Address</span>
                    <span className="text-sm font-medium">{tenant.business_profile?.email || 'N/A'}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 rounded-xl border bg-muted/20">
                  <Phone className="size-4 text-primary/60" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Phone Number</span>
                    <span className="text-sm font-medium">{tenant.business_profile?.phone || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </section>

            <Separator />

            {/* Subscription & Usage */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <CreditCard className="size-3.5" />
                Subscription & Usage
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase">
                    <Database className="size-3 text-purple-500" />
                    Storage Used
                  </div>
                  <div className="text-xl font-bold tabular-nums">
                    {formatBytes(tenant.storage_used_bytes)}
                  </div>
                  <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-purple-500 w-[45%]" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase">
                    <Calendar className="size-3 text-blue-500" />
                    Renewal Date
                  </div>
                  <div className="text-xl font-bold">
                    {tenant.subscription?.current_period_end ? new Date(tenant.subscription.current_period_end).toLocaleDateString() : 'N/A'}
                  </div>
                  <span className="text-[10px] text-muted-foreground font-medium uppercase italic">Auto-renew enabled</span>
                </div>
              </div>
            </section>

            <Separator />

            {/* System Info */}
            <section className="space-y-4 pb-8">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <ShieldCheck className="size-3.5" />
                System Identifiers
              </div>
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-muted/30 border border-muted-foreground/10 space-y-1">
                  <div className="text-[10px] font-bold text-muted-foreground uppercase">Organization UUID</div>
                  <div className="text-xs font-mono break-all">{tenant.id}</div>
                </div>
                <div className="p-3 rounded-xl bg-muted/30 border border-muted-foreground/10 space-y-1">
                  <div className="text-[10px] font-bold text-muted-foreground uppercase">Created At</div>
                  <div className="text-xs font-mono">{new Date(tenant.created_at).toLocaleString()}</div>
                </div>
              </div>
            </section>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
