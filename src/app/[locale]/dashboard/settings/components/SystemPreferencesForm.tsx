'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { useLocale, useTranslations } from 'next-intl';
import { routing, usePathname, useRouter } from '@/i18n/routing';
import { useTransition } from 'react';
import { Monitor, Moon, Sun, Languages, Loader2 } from 'lucide-react';

export function SystemPreferencesForm() {
  const { theme, setTheme } = useTheme();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const t = useTranslations('Settings.preferences');

  const supportedLocales = routing.locales.filter(l => ['en', 'fr'].includes(l));

  const handleLanguageChange = (nextLocale: string) => {
    if (nextLocale === locale) return;
    startTransition(() => {
      router.replace(pathname, { locale: nextLocale });
    });
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Theme Card */}
      <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm overflow-hidden">
        <div className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-1">
              <h3 className="font-semibold text-lg tracking-tight">{t('appearance')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('appearanceDesc')}
              </p>
            </div>

            <div className="flex bg-muted/50 p-1 rounded-lg border border-border/50">
              <button
                onClick={() => setTheme('light')}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  theme === 'light'
                    ? 'bg-background shadow-sm text-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                }`}
              >
                <Sun className="h-4 w-4" />
                {t('light')}
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  theme === 'dark'
                    ? 'bg-background shadow-sm text-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                }`}
              >
                <Moon className="h-4 w-4" />
                {t('dark')}
              </button>
              <button
                onClick={() => setTheme('system')}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  theme === 'system'
                    ? 'bg-background shadow-sm text-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                }`}
              >
                <Monitor className="h-4 w-4" />
                {t('system')}
              </button>
            </div>
          </div>
        </div>
        <div className="bg-muted/30 border-t border-border px-6 py-4">
          <p className="text-sm text-muted-foreground">
            {t('themeNote')}
          </p>
        </div>
      </div>

      {/* Language Card */}
      <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm overflow-hidden">
        <div className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-1">
              <h3 className="font-semibold text-lg tracking-tight">{t('language')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('languageDesc')}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {supportedLocales.map((cur) => (
                <button
                  key={cur}
                  onClick={() => handleLanguageChange(cur)}
                  disabled={isPending}
                  className={`flex items-center justify-center gap-2 px-6 py-3 rounded-lg border text-sm font-medium transition-all ${
                    locale === cur
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'border-border bg-transparent text-muted-foreground hover:border-border/80 hover:bg-accent/50 hover:text-foreground'
                  } ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isPending && locale !== cur ? <Loader2 className="h-4 w-4 animate-spin" /> : <Languages className="h-4 w-4" />}
                  {cur === 'en' ? t('english') : cur === 'fr' ? t('french') : cur.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="bg-muted/30 border-t border-border px-6 py-4">
          <p className="text-sm text-muted-foreground">
            {t('langNote')}
          </p>
        </div>
      </div>
    </div>
  );
}
