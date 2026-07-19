import type { Metadata } from "next";
import { Inter } from 'next/font/google';
import "../globals.css";
import { routing } from "../../i18n/routing";
import { getTranslations } from 'next-intl/server';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}


const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> }
): Promise<Metadata> {
  const resolvedParams = await params;
  const locale = resolvedParams.locale;
  const t = await getTranslations({ locale, namespace: 'metadata.root' });

  return {
    title: {
      template: '%s | Biashara One',
      default: t('title'),
    },
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: 'https://biashara.one',
      siteName: 'Biashara One',
      images: [
        {
          url: '/logos/BIASHARA_ONE_ROUNDED.png',
          width: 800,
          height: 600,
        },
      ],
      locale: locale,
      type: 'website',
    },
    icons: {
      icon: "/logos/BIASHARA_ONE_ROUNDED.png",
    },
  };
}

import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body suppressHydrationWarning className={`${inter.variable} font-sans antialiased bg-background text-foreground`}>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
