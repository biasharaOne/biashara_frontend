import { Metadata } from 'next';
import { UsersDashboard } from '../../../../../components/features/system-admin/users/UsersDashboard';
import { getTranslations } from 'next-intl/server';
// Force refresh

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Users' });

  return {
    title: t('title'),
    description: t('description'),
  };
}

export default function UsersPage() {
  return <UsersDashboard />;
}
