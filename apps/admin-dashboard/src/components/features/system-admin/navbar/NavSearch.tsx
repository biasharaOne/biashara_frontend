'use client';

import * as React from 'react';
import { 
  Store, 
  Users, 
  CreditCard, 
  SearchIcon,
  Zap,
  Activity,
  History,
  LayoutDashboard,
  Plus
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from '@/components/ui/command';
import { Button } from '@/components/ui/button';

export function NavSearch() {
  const [open, setOpen] = React.useState(false);
  const t = useTranslations('SystemAdminNavbar');
  const router = useRouter();

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const runCommand = React.useCallback((command: () => void) => {
    setOpen(false);
    command();
  }, []);

  return (
    <>
      <Button
        variant="outline"
        className="relative h-9 w-full justify-start rounded-full border-border/40 bg-background/50 px-4 text-xs text-muted-foreground shadow-sm transition-all hover:bg-background sm:w-64"
        onClick={() => setOpen(true)}
      >
        <SearchIcon className="mr-2 size-4 shrink-0 opacity-60" />
        <span className="inline-flex">{t('searchPlaceholder')}</span>
        <kbd className="pointer-events-none absolute right-1.5 top-1.5 hidden h-6 select-none items-center gap-1 rounded-full border border-border/40 bg-muted px-2 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-[10px]">⌘</span>K
        </kbd>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command className="rounded-2xl border-none">
          <CommandInput placeholder={t('searchPlaceholder')} className="h-14 border-none focus:ring-0" />
          <CommandList className="no-scrollbar py-2">
            <CommandEmpty className="py-6 text-center text-xs text-muted-foreground">{t('noResults')}</CommandEmpty>
            
            <CommandGroup heading={t('jumpTo')}>
              <CommandItem
                onSelect={() => runCommand(() => router.push('/system-admin'))}
                className="gap-3 p-3 rounded-xl mx-2 cursor-pointer"
              >
                <LayoutDashboard className="size-4 text-muted-foreground" />
                <span className="font-medium text-sm">{t('systemConsole')}</span>
              </CommandItem>
              
              <CommandItem
                onSelect={() => runCommand(() => router.push('/system-admin/tenants'))}
                className="gap-3 p-3 rounded-xl mx-2 cursor-pointer"
              >
                <Store className="size-4 text-muted-foreground" />
                <span className="font-medium text-sm">{t('tenants')}</span>
              </CommandItem>

              <CommandItem
                onSelect={() => runCommand(() => router.push('/system-admin/users'))}
                className="gap-3 p-3 rounded-xl mx-2 cursor-pointer"
              >
                <Users className="size-4 text-muted-foreground" />
                <span className="font-medium text-sm">{t('users')}</span>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator className="my-2" />

            <CommandGroup heading={t('billingDesc')}>
              <CommandItem
                onSelect={() => runCommand(() => router.push('/system-admin/billing/plans'))}
                className="gap-3 p-3 rounded-xl mx-2 cursor-pointer"
              >
                <CreditCard className="size-4 text-muted-foreground" />
                <span className="font-medium text-sm">{t('plans')}</span>
              </CommandItem>
              <CommandItem
                onSelect={() => runCommand(() => router.push('/system-admin/billing/subscriptions'))}
                className="gap-3 p-3 rounded-xl mx-2 cursor-pointer"
              >
                <Zap className="size-4 text-muted-foreground" />
                <span className="font-medium text-sm">{t('subscriptionsDesc')}</span>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator className="my-2" />

            <CommandGroup heading={t('infraDesc')}>
              <CommandItem
                onSelect={() => runCommand(() => router.push('/system-admin/system/health'))}
                className="gap-3 p-3 rounded-xl mx-2 cursor-pointer"
              >
                <Activity className="size-4 text-muted-foreground" />
                <span className="font-medium text-sm">{t('healthDesc')}</span>
              </CommandItem>
              <CommandItem
                onSelect={() => runCommand(() => router.push('/system-admin/system/logs'))}
                className="gap-3 p-3 rounded-xl mx-2 cursor-pointer"
              >
                <History className="size-4 text-muted-foreground" />
                <span className="font-medium text-sm">{t('logsDesc')}</span>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
