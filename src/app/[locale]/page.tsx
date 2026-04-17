import {getTranslations, setRequestLocale} from 'next-intl/server';

export default async function HomePage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  
  // Enable static rendering
  setRequestLocale(locale);

  const t = await getTranslations('Hero');

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 text-center">
      <h1 className="text-5xl font-extrabold tracking-tight">
        {t('title')}
      </h1>
      <p className="mt-6 text-xl text-muted-foreground max-w-2xl">
        {t('subtitle')}
      </p>
      <button className="mt-10 px-8 py-3 bg-primary text-primary-foreground rounded-full font-medium hover:opacity-90 transition-opacity">
        {t('cta')}
      </button>
    </main>
  );
}
