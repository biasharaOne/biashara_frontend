'use client';

import {useLocale} from 'next-intl';
import {routing, usePathname, useRouter} from '@/i18n/routing';
import {useTransition} from 'react';

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const pathname = usePathname();

  function onSelectChange(nextLocale: string) {
    startTransition(() => {
      router.replace(pathname, {locale: nextLocale});
    });
  }

  return (
    <div className="flex gap-2">
      {routing.locales.map((cur) => (
        <button
          key={cur}
          onClick={() => onSelectChange(cur)}
          disabled={isPending}
          className={`px-4 py-1.5 text-xs font-medium rounded-full transition-all duration-300 ${
            locale === cur 
              ? 'bg-primary text-primary-foreground shadow-sm' 
              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
          }`}
        >
          {cur.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
