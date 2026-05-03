'use client';

import * as React from 'react';
import { 
  Store, 
  Users, 
  CreditCard, 
  SearchIcon 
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
  CommandItem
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
        className="relative h-9 w-full justify-start rounded-xl border-border/40 bg-background/50 px-4 text-sm text-muted-foreground shadow-none transition-all hover:bg-background/80 sm:w-64"
        onClick={() => setOpen(true)}
      >
        <SearchIcon className="mr-2 size-4 shrink-0 opacity-60" />
        <span className="inline-flex">{t('searchPlaceholder')}</span>
        <kbd className="pointer-events-none absolute right-1.5 top-1.5 hidden h-6 select-none items-center gap-1 rounded border border-border/40 bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command className="rounded-none border-none shadow-none">
          <CommandInput placeholder={t('searchPlaceholder')} />
          <CommandList className="no-scrollbar">
            <CommandEmpty>{t('noResults')}</CommandEmpty>
            <CommandGroup heading={t('jumpTo')}>
              <CommandItem
                onSelect={() => runCommand(() => router.push('/admin-dashboard/tenants'))}
                className="gap-3 p-3 rounded-lg cursor-pointer"
              >
                <Store className="size-4 text-muted-foreground" />
                <span>{t('tenants')}</span>
              </CommandItem>
              <CommandItem
                onSelect={() => runCommand(() => router.push('/admin-dashboard/users'))}
                className="gap-3 p-3 rounded-lg cursor-pointer"
              >
                <Users className="size-4 text-muted-foreground" />
                <span>{t('users')}</span>
              </CommandItem>
              <CommandItem
                onSelect={() => runCommand(() => router.push('/admin-dashboard/billing/plans'))}
                className="gap-3 p-3 rounded-lg cursor-pointer"
              >
                <CreditCard className="size-4 text-muted-foreground" />
                <span>{t('plans')}</span>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>

    </>
  );
}
