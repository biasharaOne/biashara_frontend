'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { useLocale, useTranslations } from 'next-intl';
import { routing, usePathname, useRouter } from '@/i18n/routing';
import { useTransition } from 'react';
import { Monitor, Moon, Sun, Languages, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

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
    <div className="space-y-6 max-w-4xl">
      {/* Theme Card */}
      <Card className="rounded-lg border border-border/60 bg-card overflow-hidden">
        <CardHeader className="p-4 sm:p-5 border-b border-border/40">
          <CardTitle className="text-sm font-semibold">{t('appearance')}</CardTitle>
          <CardDescription className="text-xs text-muted-foreground mt-0.5">
            {t('appearanceDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-5">
          <div className="inline-flex items-center bg-muted/40 p-0.5 rounded-lg border border-border/60 gap-1">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                theme === 'light'
                  ? 'bg-background shadow-xs text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Sun className="size-3.5" />
              <span>{t('light')}</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                theme === 'dark'
                  ? 'bg-background shadow-xs text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Moon className="size-3.5" />
              <span>{t('dark')}</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('system')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                theme === 'system'
                  ? 'bg-background shadow-xs text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Monitor className="size-3.5" />
              <span>{t('system')}</span>
            </button>
          </div>
        </CardContent>
        <CardFooter className="px-4 py-3 sm:px-5 bg-muted/15 border-t border-border/40">
          <p className="text-[11px] text-muted-foreground">
            {t('themeNote')}
          </p>
        </CardFooter>
      </Card>

      {/* Language Card */}
      <Card className="rounded-lg border border-border/60 bg-card overflow-hidden">
        <CardHeader className="p-4 sm:p-5 border-b border-border/40">
          <CardTitle className="text-sm font-semibold">{t('language')}</CardTitle>
          <CardDescription className="text-xs text-muted-foreground mt-0.5">
            {t('languageDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-5">
          <div className="flex flex-wrap gap-2.5">
            {supportedLocales.map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => handleLanguageChange(cur)}
                disabled={isPending}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md border text-xs font-medium transition-all ${
                  locale === cur
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border/60 bg-transparent text-muted-foreground hover:border-border hover:text-foreground'
                } ${isPending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                {isPending && locale !== cur ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Languages className="size-3.5" />
                )}
                <span>{cur === 'en' ? t('english') : cur === 'fr' ? t('french') : cur.toUpperCase()}</span>
              </button>
            ))}
          </div>
        </CardContent>
        <CardFooter className="px-4 py-3 sm:px-5 bg-muted/15 border-t border-border/40">
          <p className="text-[11px] text-muted-foreground">
            {t('langNote')}
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
