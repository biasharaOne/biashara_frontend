import { ComingSoon } from '@/components/coming-soon';
import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> }
): Promise<Metadata> {
  const resolvedParams = await params;
  const locale = resolvedParams.locale;
  const t = await getTranslations({ locale, namespace: 'metadata.comingSoon' });

  return {
    title: t('title'),
    description: t('description'),
  };
}

export default function Page() {
  return <ComingSoon />;
}
